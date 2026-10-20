import base64
import json
from datetime import UTC, datetime
from uuid import UUID

from fastapi import HTTPException
from sqlalchemy import and_, or_, select
from sqlalchemy.orm import Session, joinedload, selectinload

from app.db.models import Category, District, Product, ProductVariant, Seller, SellerMember, User
from app.domains.catalog.schemas import (
    CategoryOut,
    CategorySummary,
    DistrictOut,
    ProductCreate,
    ProductListOut,
    ProductOut,
    SellerSummary,
    VariantSummary,
)

DEFAULT_CATEGORIES = (
    ("food", "Food & pantry"),
    ("textiles", "Wear & weave"),
    ("home", "Home & living"),
    ("fresh", "Fresh picks"),
    ("bike", "Bike & ride"),
    ("beauty", "Beauty & care"),
    ("wall-art", "Wall stickers"),
    ("fan-art", "Fan stickers"),
)


def list_districts(db: Session) -> list[DistrictOut]:
    rows = db.scalars(
        select(District).where(District.is_active.is_(True)).order_by(District.name_en)
    ).all()
    return [DistrictOut.model_validate(row) for row in rows]


def list_categories(db: Session) -> list[CategoryOut]:
    rows = db.scalars(
        select(Category)
        .where(Category.is_active.is_(True))
        .order_by(Category.sort_order, Category.name)
    ).all()
    return [CategoryOut.model_validate(row) for row in rows]


def _encode_cursor(created_at: datetime, product_id: UUID) -> str:
    value = json.dumps(
        {"created_at": created_at.isoformat(), "id": str(product_id)}, separators=(",", ":")
    )
    return base64.urlsafe_b64encode(value.encode()).decode().rstrip("=")


def _decode_cursor(cursor: str) -> tuple[datetime, UUID]:
    try:
        raw = base64.urlsafe_b64decode(cursor + "=" * (-len(cursor) % 4))
        value = json.loads(raw)
        timestamp = datetime.fromisoformat(value["created_at"])
        if timestamp.tzinfo is None:
            raise ValueError
        return timestamp.astimezone(UTC), UUID(value["id"])
    except (ValueError, KeyError, TypeError, json.JSONDecodeError) as exc:
        raise HTTPException(status_code=400, detail="Pagination cursor is invalid.") from exc


def _product_out(product: Product, variant: ProductVariant) -> ProductOut:
    return ProductOut(
        id=product.id,
        seller=SellerSummary(
            id=product.seller.id,
            display_name=product.seller.display_name,
            slug=product.seller.slug,
            status=product.seller.status,
        ),
        name=product.name,
        description=product.description,
        status=product.status,
        category=CategorySummary(
            id=product.category.id,
            code=product.category.code,
            name=product.category.name,
        ),
        variant=VariantSummary(
            id=variant.id,
            price_paise=variant.price_paise,
            compare_at_price_paise=variant.compare_at_price_paise,
            currency=variant.currency,
            unit_label=variant.unit_label,
            available_quantity=variant.available_quantity,
        ),
        media_url=product.media_url,
        media_type=product.media_type,
        created_at=product.created_at,
    )


def browse_products(
    db: Session, *, limit: int, cursor: str | None, query: str | None, category_code: str | None
) -> ProductListOut:
    statement = (
        select(Product)
        .join(Product.seller)
        .join(Product.category)
        .where(Product.status == "active", Seller.status == "active", Category.is_active.is_(True))
        .options(
            joinedload(Product.seller), joinedload(Product.category), selectinload(Product.variants)
        )
    )
    if query:
        term = f"%{query.strip()[:100]}%"
        statement = statement.where(or_(Product.name.ilike(term), Product.description.ilike(term)))
    if category_code:
        statement = statement.where(Category.code == category_code.casefold())
    if cursor:
        timestamp, product_id = _decode_cursor(cursor)
        statement = statement.where(
            or_(
                Product.created_at < timestamp,
                and_(Product.created_at == timestamp, Product.id < product_id),
            )
        )
    statement = statement.order_by(Product.created_at.desc(), Product.id.desc()).limit(limit + 1)
    products = list(db.scalars(statement).unique().all())
    has_more = len(products) > limit
    products = products[:limit]
    output = []
    for product in products:
        variants = [variant for variant in product.variants if variant.is_active]
        if variants:
            output.append(_product_out(product, variants[0]))
    next_cursor = (
        _encode_cursor(products[-1].created_at, products[-1].id) if has_more and products else None
    )
    return ProductListOut(items=output, next_cursor=next_cursor)


def get_product(db: Session, product_id: UUID) -> ProductOut:
    product = db.scalar(
        select(Product)
        .join(Product.seller)
        .where(Product.id == product_id, Product.status == "active", Seller.status == "active")
        .options(
            joinedload(Product.seller), joinedload(Product.category), selectinload(Product.variants)
        )
    )
    if not product:
        raise HTTPException(status_code=404, detail="Product was not found.")
    variant = next((item for item in product.variants if item.is_active), None)
    if variant is None:
        raise HTTPException(status_code=404, detail="Product was not found.")
    return _product_out(product, variant)


def create_product(db: Session, user: User, payload: ProductCreate) -> ProductOut:
    membership = db.scalar(
        select(SellerMember)
        .join(Seller, Seller.id == SellerMember.seller_id)
        .where(
            SellerMember.user_id == user.id,
            SellerMember.status == "active",
            SellerMember.role.in_(["owner", "manager", "catalog"]),
            Seller.status == "active",
        )
        .order_by(Seller.created_at)
    )
    if membership is None:
        raise HTTPException(
            status_code=403, detail="An approved seller account is required to publish products."
        )
    category = db.scalar(
        select(Category).where(
            Category.code == payload.category_code.casefold(), Category.is_active.is_(True)
        )
    )
    if category is None:
        raise HTTPException(status_code=422, detail="The selected product category is unavailable.")
    if (
        payload.compare_at_price_paise is not None
        and payload.compare_at_price_paise < payload.price_paise
    ):
        raise HTTPException(
            status_code=422, detail="Compare-at price must be at least the sale price."
        )
    product = Product(
        seller_id=membership.seller_id,
        category_id=category.id,
        name=payload.name.strip(),
        description=payload.description.strip(),
        media_url=str(payload.media_url) if payload.media_url else None,
        media_type=payload.media_type,
        status="active",
    )
    variant = ProductVariant(
        price_paise=payload.price_paise,
        compare_at_price_paise=payload.compare_at_price_paise,
        unit_label=payload.unit_label.strip(),
        available_quantity=payload.available_quantity,
    )
    product.variants.append(variant)
    db.add(product)
    db.flush()
    db.commit()
    product = db.scalar(
        select(Product)
        .where(Product.id == product.id)
        .options(
            joinedload(Product.seller), joinedload(Product.category), selectinload(Product.variants)
        )
    )
    if product is None:
        raise RuntimeError("Created product could not be reloaded")
    return _product_out(product, product.variants[0])
