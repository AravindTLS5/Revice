from fastapi import APIRouter, HTTPException, status, Query
from typing import List, Optional
from uuid import UUID, uuid4

from app.schemas.card import CardCreate, CardUpdate, CardResponse
from app.storage import storage

router = APIRouter(prefix="/cards", tags=["cards"])


@router.post("/", response_model=CardResponse, status_code=status.HTTP_201_CREATED)
async def create_card(card: CardCreate):
    """Create a new card in a deck"""
    new_card = storage.create_card(
        card_id=uuid4(),
        deck_id=card.deck_id,
        front_content=card.front_content,
        back_content=card.back_content,
        tags=card.tags
    )
    if not new_card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Deck with ID {card.deck_id} not found"
        )
    return new_card


@router.get("/", response_model=List[CardResponse])
async def list_cards(
    deck_id: Optional[UUID] = Query(None, description="Filter by deck ID"),
    include_archived: bool = False
):
    """List all cards, optionally filtered by deck"""
    return storage.list_cards(deck_id=deck_id, include_archived=include_archived)


@router.get("/{card_id}", response_model=CardResponse)
async def get_card(card_id: UUID):
    """Get a specific card by ID"""
    card = storage.get_card(card_id)
    if not card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Card with ID {card_id} not found"
        )
    return card


@router.put("/{card_id}", response_model=CardResponse)
async def update_card(card_id: UUID, card_update: CardUpdate):
    """Update a card"""
    updated_card = storage.update_card(
        card_id=card_id,
        front_content=card_update.front_content,
        back_content=card_update.back_content,
        tags=card_update.tags,
        is_archived=card_update.is_archived
    )
    if not updated_card:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Card with ID {card_id} not found"
        )
    return updated_card


@router.delete("/{card_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_card(card_id: UUID):
    """Delete a card"""
    success = storage.delete_card(card_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Card with ID {card_id} not found"
        )
