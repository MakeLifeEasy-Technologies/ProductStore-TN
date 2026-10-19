from uuid import UUID

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from app.core.config import settings
from app.db.models import Category, District, Product, ProductVariant, Seller
from app.db.session import SessionLocal
from app.domains.catalog.service import DEFAULT_CATEGORIES

DISTRICTS = (
    ("ARIYALUR", "Ariyalur"),
    ("CHENGALPATTU", "Chengalpattu"),
    ("CHENNAI", "Chennai"),
    ("COIMBATORE", "Coimbatore"),
    ("CUDDALORE", "Cuddalore"),
    ("DHARMAPURI", "Dharmapuri"),
    ("DINDIGUL", "Dindigul"),
    ("ERODE", "Erode"),
    ("KALLAKURICHI", "Kallakurichi"),
    ("KANCHEEPURAM", "Kancheepuram"),
    ("KANNIYAKUMARI", "Kanniyakumari"),
    ("KARUR", "Karur"),
    ("KRISHNAGIRI", "Krishnagiri"),
    ("MADURAI", "Madurai"),
    ("MAYILADUTHURAI", "Mayiladuthurai"),
    ("NAGAPATTINAM", "Nagapattinam"),
    ("NAMAKKAL", "Namakkal"),
    ("NILGIRIS", "Nilgiris"),
    ("PERAMBALUR", "Perambalur"),
    ("PUDUKKOTTAI", "Pudukkottai"),
    ("RAMANATHAPURAM", "Ramanathapuram"),
    ("RANIPET", "Ranipet"),
    ("SALEM", "Salem"),
    ("SIVAGANGA", "Sivaganga"),
    ("TENKASI", "Tenkasi"),
    ("THANJAVUR", "Thanjavur"),
    ("THENI", "Theni"),
    ("THOOTHUKUDI", "Thoothukudi"),
    ("TIRUCHIRAPPALLI", "Tiruchirappalli"),
    ("TIRUNELVELI", "Tirunelveli"),
    ("TIRUPATHUR", "Tirupathur"),
    ("TIRUPPUR", "Tiruppur"),
    ("TIRUVALLUR", "Tiruvallur"),
    ("TIRUVANNAMALAI", "Tiruvannamalai"),
    ("TIRUVARUR", "Tiruvarur"),
    ("VELLORE", "Vellore"),
    ("VILUPPURAM", "Viluppuram"),
    ("VIRUDHUNAGAR", "Virudhunagar"),
)


def main() -> None:
    if settings.app_env.lower() not in {"local", "development"}:
        raise SystemExit("Development seed is disabled outside APP_ENV=local/development.")

    with SessionLocal.begin() as session:
        session.execute(
            insert(District)
            .values(
                [
                    {"code": code, "name_en": name, "state_code": "TN", "is_active": True}
                    for code, name in DISTRICTS
                ]
            )
            .on_conflict_do_update(
                index_elements=[District.code],
                set_={
                    "name_en": insert(District).excluded.name_en,
                    "state_code": "TN",
                    "is_active": True,
                },
            )
        )
        session.execute(
            insert(Category)
            .values(
                [
                    {"code": code, "name": name, "sort_order": index, "is_active": True}
                    for index, (code, name) in enumerate(DEFAULT_CATEGORIES)
                ]
            )
            .on_conflict_do_update(
                index_elements=[Category.code],
                set_={"name": insert(Category).excluded.name, "is_active": True},
            )
        )

        # Fake browse-only records make the local UI useful without creating a demo login.
        district = session.scalar(select(District).where(District.code == "MADURAI"))
        assert district is not None
        seller_id = UUID("1a5f4498-0bcb-4df5-92ac-000000000001")
        product_id = UUID("1a5f4498-0bcb-4df5-92ac-000000000002")
        variant_id = UUID("1a5f4498-0bcb-4df5-92ac-000000000003")
        seller = session.get(Seller, seller_id)
        if seller is None:
            seller = Seller(
                id=seller_id,
                slug="madurai-pantry-demo",
                display_name="Madurai Pantry (Demo)",
                home_district_id=district.id,
                status="active",
            )
            session.add(seller)
            session.flush()
        category = session.scalar(select(Category).where(Category.code == "food"))
        assert category is not None
        if session.get(Product, product_id) is None:
            product = Product(
                id=product_id,
                seller_id=seller.id,
                category_id=category.id,
                name="Local filter coffee (demo)",
                description="Sample catalog listing for local development.",
                media_url="https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=900&q=85",
                media_type="image",
                status="active",
            )
            product.variants.append(
                ProductVariant(
                    id=variant_id,
                    price_paise=32000,
                    compare_at_price_paise=38000,
                    unit_label="250 g",
                    available_quantity=12,
                )
            )
            session.add(product)


if __name__ == "__main__":
    main()
