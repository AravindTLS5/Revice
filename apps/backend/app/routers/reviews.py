from fastapi import APIRouter, HTTPException, status
from typing import List
from datetime import date

from app.schemas.card import CardResponse, ReviewSubmit, ReviewResponse
from app.storage import storage
from app.services.spaced_repetition import srs_service

router = APIRouter(prefix="/review", tags=["reviews"])


@router.get("/due", response_model=List[CardResponse])
async def get_due_cards():
    """
    Get all cards that are due for review today.

    Returns cards where next_review_date <= today, sorted by review date.
    """
    due_cards = storage.get_due_cards()
    return due_cards


@router.get("/due/count")
async def get_due_count():
    """Get the count of cards due for review"""
    due_cards = storage.get_due_cards()
    return {
        "count": len(due_cards),
        "message": f"{len(due_cards)} card(s) due for review"
    }


@router.post("/submit", response_model=ReviewResponse)
async def submit_review(review: ReviewSubmit):
    """
    Submit a review for a card.

    This endpoint applies the SM-2 spaced repetition algorithm to calculate
    the next review date based on the quality of recall.

    Quality ratings:
      - 0: Complete blackout
      - 1: Incorrect but familiar
      - 2: Incorrect but remembered
      - 3: Correct with difficulty
      - 4: Correct with hesitation
      - 5: Perfect recall
    """
    # Get the card
    card = storage.get_card(review.card_id)
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Card with ID {review.card_id} not found"
        )

    # Calculate next review using SM-2 algorithm
    srs_result = srs_service.calculate_next_review(
        quality=review.quality,
        ease_factor=card.ease_factor,
        interval=card.interval,
        repetitions=card.repetitions
    )

    # Update the card with new SRS values
    updated_card = storage.update_card(
        card_id=review.card_id,
        ease_factor=srs_result["ease_factor"],
        interval=srs_result["interval"],
        repetitions=srs_result["repetitions"],
        next_review_date=srs_result["next_review_date"],
        last_review_date=date.today()
    )

    # Return review response
    return ReviewResponse(
        card_id=review.card_id,
        quality=review.quality,
        ease_factor_before=srs_result["ease_factor_before"],
        ease_factor_after=srs_result["ease_factor"],
        interval_before=srs_result["interval_before"],
        interval_after=srs_result["interval"],
        next_review_date=srs_result["next_review_date"]
    )


@router.get("/stats")
async def get_review_stats():
    """Get statistics about cards and reviews"""
    all_cards = storage.list_cards()
    due_cards = storage.get_due_cards()

    total_cards = len(all_cards)
    cards_due = len(due_cards)
    cards_learning = len([c for c in all_cards if c.repetitions < 3])
    cards_mastered = len([c for c in all_cards if c.repetitions >= 3])

    return {
        "total_cards": total_cards,
        "cards_due": cards_due,
        "cards_learning": cards_learning,
        "cards_mastered": cards_mastered,
        "average_ease_factor": round(
            sum(c.ease_factor for c in all_cards) / total_cards, 2
        ) if total_cards > 0 else 2.5
    }
