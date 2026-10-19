from uuid import UUID

from pydantic import AliasChoices, BaseModel, Field, field_validator


class UserProfilePatch(BaseModel):
    display_name: str | None = Field(
        default=None,
        validation_alias=AliasChoices("display_name", "name"),
        min_length=2,
        max_length=120,
    )
    bio: str | None = Field(default=None, max_length=500)
    location: str | None = Field(default=None, max_length=100)

    @field_validator("display_name", "bio", "location")
    @classmethod
    def trim_values(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else None


class SellerProfilePatch(BaseModel):
    display_name: str | None = Field(
        default=None,
        validation_alias=AliasChoices("display_name", "store_name", "storeName"),
        min_length=2,
        max_length=160,
    )
    location: str | None = Field(default=None, max_length=100)
    bio: str | None = Field(default=None, max_length=1000)

    @field_validator("display_name", "location", "bio")
    @classmethod
    def trim_values(cls, value: str | None) -> str | None:
        return value.strip() if value is not None else None


class SellerProfileOut(BaseModel):
    id: UUID
    display_name: str
    slug: str
    status: str
    bio: str
    home_district_id: int | None
