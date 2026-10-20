from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.api.dependencies import AuthContext, get_auth_context, get_db, require_csrf
from app.db.models import AuditLog, Seller
from app.domains.admin.schemas import PendingSellerOut, SellerDecision, SellerDecisionOut

router = APIRouter(prefix="/admin", tags=["admin"])


def require_admin(auth: AuthContext = Depends(get_auth_context)) -> AuthContext:
    if auth.user.account_type != "admin":
        raise HTTPException(status_code=403, detail="Administrator access is required.")
    return auth


@router.get("/sellers", response_model=list[PendingSellerOut])
def pending_sellers(
    status: str = "pending",
    _: AuthContext = Depends(require_admin),
    db: Session = Depends(get_db),
) -> list[PendingSellerOut]:
    if status not in {"pending", "active", "suspended"}:
        raise HTTPException(status_code=422, detail="Seller status filter is invalid.")
    rows = db.scalars(
        select(Seller).where(Seller.status == status).order_by(Seller.created_at)
    ).all()
    return [PendingSellerOut.model_validate(row) for row in rows]


def _decide_seller(
    seller_id: UUID,
    new_status: str,
    action: str,
    body: SellerDecision,
    request: Request,
    auth: AuthContext,
    db: Session,
) -> SellerDecisionOut:
    seller = db.scalar(select(Seller).where(Seller.id == seller_id).with_for_update())
    if seller is None:
        raise HTTPException(status_code=404, detail="Seller application was not found.")
    if seller.status != "pending":
        raise HTTPException(
            status_code=409, detail="Only pending seller applications can be reviewed."
        )
    seller.status = new_status
    db.add(
        AuditLog(
            actor_user_id=auth.user.id,
            action=action,
            target_type="seller",
            target_id=str(seller.id),
            reason=body.reason,
            request_id=getattr(request.state, "request_id", None),
            details={"previous_status": "pending", "new_status": new_status},
        )
    )
    db.commit()
    return SellerDecisionOut(id=seller.id, status=seller.status)


@router.post("/sellers/{seller_id}/approve", response_model=SellerDecisionOut)
def approve_seller(
    seller_id: UUID,
    body: SellerDecision,
    request: Request,
    auth: AuthContext = Depends(require_csrf),
    _: AuthContext = Depends(require_admin),
    db: Session = Depends(get_db),
) -> SellerDecisionOut:
    if auth.user.account_type != "admin":
        raise HTTPException(status_code=403, detail="Administrator access is required.")
    return _decide_seller(seller_id, "active", "seller.approved", body, request, auth, db)


@router.post("/sellers/{seller_id}/reject", response_model=SellerDecisionOut)
def reject_seller(
    seller_id: UUID,
    body: SellerDecision,
    request: Request,
    auth: AuthContext = Depends(require_csrf),
    _: AuthContext = Depends(require_admin),
    db: Session = Depends(get_db),
) -> SellerDecisionOut:
    if auth.user.account_type != "admin":
        raise HTTPException(status_code=403, detail="Administrator access is required.")
    return _decide_seller(seller_id, "suspended", "seller.rejected", body, request, auth, db)
