from pydantic import BaseModel, Field
from datetime import datetime, date
from typing import Optional, List
from uuid import UUID


class CardBase(BaseModel):
    front_content: str = Field(..., min_length=1)
    back_content: str = Field(..., min_length=1)
    tags: List[str] = Field(default_factory=list)


class CardCreate(CardBase):
    deck_id: UUID


class CardUpdate(BaseModel):
    front_content: Optional[str] = Field(None, min_length=1)
    back_content: Optional[str] = Field(None, min_length=1)
    tags: Optional[List[str]] = None
    is_archived: Optional[bool] = None


class CardResponse(CardBase):
    id: UUID
    deck_id: UUID
    is_archived: bool = False

    # Spaced Repetition fields
    ease_factor: float = 2.5
    interval: int = 0
    repetitions: int = 0
    next_review_date: date
    last_review_date: Optional[date] = None

    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ReviewSubmit(BaseModel):
    """Schema for submitting a review of a card"""
    card_id: UUID
    quality: int = Field(..., ge=0, le=5, description="Quality rating: 0 (complete blackout) to 5 (perfect recall)")
    time_spent_seconds: Optional[int] = Field(None, ge=0)


class ReviewResponse(BaseModel):
    """Response after reviewing a card"""
    card_id: UUID
    quality: int
    ease_factor_before: float
    ease_factor_after: float
    interval_before: int
    interval_after: int
    next_review_date: date

    class Config:
        from_attributes = True
