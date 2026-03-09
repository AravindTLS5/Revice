"""
In-memory storage for MVP development
This will be replaced with PostgreSQL database later
"""

from typing import Dict, List
from uuid import UUID
from datetime import datetime, date
from app.schemas.deck import DeckResponse
from app.schemas.card import CardResponse


class InMemoryStorage:
    """Simple in-memory storage for decks and cards"""

    def __init__(self):
        self.decks: Dict[UUID, Dict] = {}
        self.cards: Dict[UUID, Dict] = {}

    def create_deck(self, deck_id: UUID, title: str, description: str = None,
                    color: str = None, icon: str = None) -> DeckResponse:
        """Create a new deck"""
        now = datetime.utcnow()
        deck_data = {
            "id": deck_id,
            "title": title,
            "description": description,
            "color": color or "#6366f1",
            "icon": icon or "📚",
            "card_count": 0,
            "is_archived": False,
            "created_at": now,
            "updated_at": now,
        }
        self.decks[deck_id] = deck_data
        return DeckResponse(**deck_data)

    def get_deck(self, deck_id: UUID) -> DeckResponse | None:
        """Get a deck by ID"""
        deck_data = self.decks.get(deck_id)
        return DeckResponse(**deck_data) if deck_data else None

    def list_decks(self, include_archived: bool = False) -> List[DeckResponse]:
        """List all decks"""
        decks = []
        for deck_data in self.decks.values():
            if include_archived or not deck_data.get("is_archived", False):
                decks.append(DeckResponse(**deck_data))
        return sorted(decks, key=lambda d: d.created_at, reverse=True)

    def update_deck(self, deck_id: UUID, **kwargs) -> DeckResponse | None:
        """Update a deck"""
        if deck_id not in self.decks:
            return None

        deck_data = self.decks[deck_id]
        for key, value in kwargs.items():
            if value is not None:
                deck_data[key] = value
        deck_data["updated_at"] = datetime.utcnow()

        return DeckResponse(**deck_data)

    def delete_deck(self, deck_id: UUID) -> bool:
        """Delete a deck and all its cards"""
        if deck_id not in self.decks:
            return False

        # Delete all cards in this deck
        cards_to_delete = [
            card_id for card_id, card in self.cards.items()
            if card["deck_id"] == deck_id
        ]
        for card_id in cards_to_delete:
            del self.cards[card_id]

        del self.decks[deck_id]
        return True

    def create_card(self, card_id: UUID, deck_id: UUID, front_content: str,
                    back_content: str, tags: List[str] = None) -> CardResponse | None:
        """Create a new card"""
        if deck_id not in self.decks:
            return None

        now = datetime.utcnow()
        card_data = {
            "id": card_id,
            "deck_id": deck_id,
            "front_content": front_content,
            "back_content": back_content,
            "tags": tags or [],
            "is_archived": False,
            "ease_factor": 2.5,
            "interval": 0,
            "repetitions": 0,
            "next_review_date": date.today(),
            "last_review_date": None,
            "created_at": now,
            "updated_at": now,
        }
        self.cards[card_id] = card_data

        # Update deck card count
        self.decks[deck_id]["card_count"] += 1

        return CardResponse(**card_data)

    def get_card(self, card_id: UUID) -> CardResponse | None:
        """Get a card by ID"""
        card_data = self.cards.get(card_id)
        return CardResponse(**card_data) if card_data else None

    def list_cards(self, deck_id: UUID = None, include_archived: bool = False) -> List[CardResponse]:
        """List cards, optionally filtered by deck"""
        cards = []
        for card_data in self.cards.values():
            if deck_id and card_data["deck_id"] != deck_id:
                continue
            if include_archived or not card_data.get("is_archived", False):
                cards.append(CardResponse(**card_data))
        return sorted(cards, key=lambda c: c.created_at, reverse=True)

    def get_due_cards(self) -> List[CardResponse]:
        """Get all cards due for review today"""
        today = date.today()
        due_cards = []
        for card_data in self.cards.values():
            if not card_data.get("is_archived", False) and card_data["next_review_date"] <= today:
                due_cards.append(CardResponse(**card_data))
        return sorted(due_cards, key=lambda c: c.next_review_date)

    def update_card(self, card_id: UUID, **kwargs) -> CardResponse | None:
        """Update a card"""
        if card_id not in self.cards:
            return None

        card_data = self.cards[card_id]
        for key, value in kwargs.items():
            if value is not None:
                card_data[key] = value
        card_data["updated_at"] = datetime.utcnow()

        return CardResponse(**card_data)

    def delete_card(self, card_id: UUID) -> bool:
        """Delete a card"""
        if card_id not in self.cards:
            return False

        card_data = self.cards[card_id]
        deck_id = card_data["deck_id"]

        # Update deck card count
        if deck_id in self.decks:
            self.decks[deck_id]["card_count"] -= 1

        del self.cards[card_id]
        return True


# Global storage instance
storage = InMemoryStorage()
