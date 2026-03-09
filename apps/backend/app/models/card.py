from sqlalchemy import Column, String, Text, Float, Integer, DateTime, ForeignKey, Date
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime, date
import uuid

from ..database import Base


class Card(Base):
    __tablename__ = "cards"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    deck_id = Column(String(36), ForeignKey("decks.id", ondelete="CASCADE"), nullable=False, index=True)
    front_content = Column(Text, nullable=False)
    back_content = Column(Text, nullable=False)

    # Spaced repetition fields (SM-2 algorithm)
    ease_factor = Column(Float, default=2.5, nullable=False)
    interval = Column(Integer, default=0, nullable=False)  # Days between reviews
    repetitions = Column(Integer, default=0, nullable=False)  # Number of successful reviews
    next_review_date = Column(Date, default=date.today, nullable=False, index=True)
    last_reviewed_at = Column(DateTime(timezone=True), nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)

    # Relationship to deck
    deck = relationship("Deck", back_populates="cards")
