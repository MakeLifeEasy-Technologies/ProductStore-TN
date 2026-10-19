from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.api.dependencies import AuthContext, require_csrf
from app.db.models import District, Seller, SellerMember
from app.db.session import get_db
from app.domains.auth.schemas import AuthResponse
from app.domains.auth.service import current_user_response
from app.domains.users.schemas import SellerProfileOut, SellerProfilePatch, UserProfilePatch

router = APIRouter(tags=["profiles"])


@router.patch("/users/me", response_model=AuthResponse)
def update_user_profile(
    payload: UserProfilePatch,
    auth: AuthContext = Depends(require_csrf),
    db: Session = Depends(get_db),
) -> AuthResponse:
    updates = payload.model_dump(exclude_unset=True)
    if "location" in updates:
        location = updates.pop("location")
        district = None
        if location:
            district = db.scalar(
                select(District).where(
                    District.is_active.is_(True),
                    func.lower(District.name_en) == location.casefold(),
                )
            )
            if district is None:
                raise HTTPException(status_code=422, detail="Select a valid Tamil Nadu district.")
        auth.user.shopping_district_id = district.id if district else None
    for field in ("display_name", "bio"):
        if field in updates:
            setattr(auth.user, field, updates[field] or "")
    db.commit()
    db.refresh(auth.user)
    return current_user_response(db, auth.user, auth.raw_secret)


@router.patch("/seller/me", response_model=SellerProfileOut)
def update_seller_profile(
    payload: SellerProfilePatch,
    auth: AuthContext = Depends(require_csrf),
    db: Session = Depends(get_db),
) -> SellerProfileOut:
    membership = db.scalar(
        select(SellerMember)
        .join(Seller, Seller.id == SellerMember.seller_id)
        .where(
            SellerMember.user_id == auth.user.id,
            SellerMember.status == "active",
            SellerMember.role.in_(["owner", "manager"]),
        )
        .order_by(Seller.created_at)
    )
    if membership is None:
        raise HTTPException(status_code=403, detail="Seller profile access is required.")
    seller = db.get(Seller, membership.seller_id)
    if seller is None:
        raise HTTPException(status_code=404, detail="Seller profile was not found.")
    updates = payload.model_dump(exclude_unset=True)
    if updates.get("display_name"):
        seller.display_name = updates["display_name"]
    if "bio" in updates:
        seller.bio = updates["bio"] or ""
    if "location" in updates:
        location = updates["location"]
        district = None
        if location:
            district = db.scalar(
                select(District).where(
                    District.is_active.is_(True),
                    func.lower(District.name_en) == location.casefold(),
                )
            )
            if district is None:
                raise HTTPException(status_code=422, detail="Select a valid Tamil Nadu district.")
        seller.home_district_id = district.id if district else None
    db.commit()
    db.refresh(seller)
    return SellerProfileOut(
        id=seller.id,
        display_name=seller.display_name,
        slug=seller.slug,
        status=seller.status,
        bio=seller.bio,
        home_district_id=seller.home_district_id,
    )
