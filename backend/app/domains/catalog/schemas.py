from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import AnyHttpUrl, BaseModel, ConfigDict, Field, field_validator


class DistrictOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    name_en: str
    name_ta: str | None
    state_code: str
    is_active: bool


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    code: str
    name: str
    is_active: bool
    sort_order: int


class ProductCreate(BaseModel):
    name: str = Field(min_length=2, max_length=160)
    description: str = Field(default="", max_length=5000)
    category_code: str = Field(min_length=2, max_length=40)
    price_paise: int = Field(gt=0, le=100_000_000)
    compare_at_price_paise: int | None = Field(default=None, gt=0, le=100_000_000)
    unit_label: str = Field(default="1 piece", min_length=1, max_length=80)
    available_quantity: int = Field(default=0, ge=0, le=10_000_000)
    media_url: AnyHttpUrl | None = None
    media_type: Literal["image", "video"] = "image"

    @field_validator("media_url")
    @classmethod
    def require_https_media(cls, value: AnyHttpUrl | None) -> AnyHttpUrl | None:
        if value is not None and value.scheme != "https":
            raise ValueError("Media URLs must use HTTPS.")
        return value


class SellerSummary(BaseModel):
    id: UUID
    display_name: str
    slug: str
    status: str


class CategorySummary(BaseModel):
    id: UUID
    code: str
    name: str


class VariantSummary(BaseModel):
    id: UUID
    price_paise: int
    compare_at_price_paise: int | None
    currency: str
    unit_label: str
    available_quantity: int


class ProductOut(BaseModel):
    id: UUID
    seller: SellerSummary
    name: str
    description: str
    status: str
    category: CategorySummary
    variant: VariantSummary
    media_url: str | None
    media_type: str
    created_at: datetime


class ProductListOut(BaseModel):
    items: list[ProductOut]
    next_cursor: str | None
