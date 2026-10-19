from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class PendingSellerOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    display_name: str
    slug: str
    status: str
    created_at: datetime


class SellerDecision(BaseModel):
    reason: str | None = Field(default=None, max_length=500)


class SellerDecisionOut(BaseModel):
    id: UUID
    status: str
