from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.api.dependencies import AuthContext, require_csrf
from app.db.session import get_db
from app.domains.catalog.schemas import (
    CategoryOut,
    DistrictOut,
    ProductCreate,
    ProductListOut,
    ProductOut,
)
from app.domains.catalog.service import (
    browse_products,
    create_product,
    get_product,
    list_categories,
    list_districts,
)

router = APIRouter(tags=["catalog"])


@router.get("/districts", response_model=list[DistrictOut])
def districts(db: Session = Depends(get_db)) -> list[DistrictOut]:
    return list_districts(db)


@router.get("/categories", response_model=list[CategoryOut])
def categories(db: Session = Depends(get_db)) -> list[CategoryOut]:
    return list_categories(db)


@router.get("/products", response_model=ProductListOut)
def products(
    limit: int = Query(default=24, ge=1, le=100),
    cursor: str | None = None,
    q: str | None = Query(default=None, max_length=100),
    category_code: str | None = Query(default=None, max_length=40),
    db: Session = Depends(get_db),
) -> ProductListOut:
    return browse_products(db, limit=limit, cursor=cursor, query=q, category_code=category_code)


@router.get("/products/{product_id}", response_model=ProductOut)
def product(product_id: UUID, db: Session = Depends(get_db)) -> ProductOut:
    return get_product(db, product_id)


@router.post("/seller/products", response_model=ProductOut, status_code=201)
def seller_product(
    payload: ProductCreate,
    auth: AuthContext = Depends(require_csrf),
    db: Session = Depends(get_db),
) -> ProductOut:
    if auth.user.email_verified_at is None:
        raise HTTPException(status_code=403, detail="Verify your email before publishing products.")
    return create_product(db, auth.user, payload)
