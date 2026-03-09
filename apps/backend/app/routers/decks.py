from fastapi import APIRouter, HTTPException, status
from typing import List
from uuid import UUID, uuid4

from app.schemas.deck import DeckCreate, DeckUpdate, DeckResponse
from app.storage import storage

router = APIRouter(prefix="/decks", tags=["decks"])


@router.post("/", response_model=DeckResponse, status_code=status.HTTP_201_CREATED)
async def create_deck(deck: DeckCreate):
    """Create a new deck"""
    deck_id = uuid4()
    new_deck = storage.create_deck(
        deck_id=deck_id,
        title=deck.title,
        description=deck.description,
        color=deck.color,
        icon=deck.icon
    )
    return new_deck


@router.get("/", response_model=List[DeckResponse])
async def list_decks(include_archived: bool = False):
    """List all decks"""
    return storage.list_decks(include_archived=include_archived)


@router.get("/{deck_id}", response_model=DeckResponse)
async def get_deck(deck_id: UUID):
    """Get a specific deck by ID"""
    deck = storage.get_deck(deck_id)
    if not deck:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Deck with ID {deck_id} not found"
        )
    return deck


@router.put("/{deck_id}", response_model=DeckResponse)
async def update_deck(deck_id: UUID, deck_update: DeckUpdate):
    """Update a deck"""
    updated_deck = storage.update_deck(
        deck_id=deck_id,
        title=deck_update.title,
        description=deck_update.description,
        color=deck_update.color,
        icon=deck_update.icon,
        is_archived=deck_update.is_archived
    )
    if not updated_deck:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Deck with ID {deck_id} not found"
        )
    return updated_deck


@router.delete("/{deck_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_deck(deck_id: UUID):
    """Delete a deck and all its cards"""
    success = storage.delete_deck(deck_id)
    if not success:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Deck with ID {deck_id} not found"
        )
