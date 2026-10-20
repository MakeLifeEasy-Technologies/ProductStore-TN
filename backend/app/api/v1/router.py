from fastapi import APIRouter

from app.domains.admin.router import router as admin_router
from app.domains.auth.router import router as auth_router
from app.domains.catalog.router import router as catalog_router
from app.domains.users.router import router as users_router

router = APIRouter()
router.include_router(auth_router)
router.include_router(admin_router)
router.include_router(catalog_router)
router.include_router(users_router)
