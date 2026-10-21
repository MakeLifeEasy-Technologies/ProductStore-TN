from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import AliasChoices, BaseModel, EmailStr, Field, field_validator

AccountTypeValue = Literal["buyer", "seller", "rider"]


class SignupRequest(BaseModel):
    display_name: str = Field(
        validation_alias=AliasChoices("display_name", "name"), min_length=2, max_length=120
    )
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)
    account_type: AccountTypeValue = Field(validation_alias=AliasChoices("account_type", "role"))
    store_name: str | None = Field(
        default=None, validation_alias=AliasChoices("store_name", "storeName"), max_length=160
    )
    location: str | None = Field(default=None, max_length=100)

    @field_validator("display_name", "store_name", "location")
    @classmethod
    def trim_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        return value or None


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class GoogleLoginRequest(BaseModel):
    credential: str = Field(min_length=20, max_length=10000)
    account_type: AccountTypeValue = Field(
        default="buyer", validation_alias=AliasChoices("account_type", "role")
    )
    store_name: str | None = Field(
        default=None, validation_alias=AliasChoices("store_name", "storeName"), max_length=160
    )
    location: str | None = Field(default=None, max_length=100)

    @field_validator("store_name", "location")
    @classmethod
    def trim_text(cls, value: str | None) -> str | None:
        if value is None:
            return None
        value = value.strip()
        return value or None


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetConfirm(BaseModel):
    token: str = Field(min_length=20, max_length=200)
    new_password: str = Field(min_length=12, max_length=128)


class AccountTokenRequest(BaseModel):
    token: str = Field(min_length=20, max_length=200)


class AccountActionResponse(BaseModel):
    message: str


class EmailVerificationResponse(BaseModel):
    email_verified: bool


class SellerMembershipOut(BaseModel):
    seller_id: UUID
    seller_name: str
    seller_slug: str
    seller_status: str
    role: str
    location: str | None
    bio: str


class UserOut(BaseModel):
    id: UUID
    display_name: str
    email: str
    bio: str
    shopping_district_id: int | None
    shopping_district_name: str | None
    account_type: str
    status: str
    email_verified: bool
    seller_memberships: list[SellerMembershipOut] = Field(default_factory=list)
    created_at: datetime


class AuthResponse(BaseModel):
    user: UserOut
    csrf_token: str
