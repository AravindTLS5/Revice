"""
Spaced Repetition Service using SM-2 Algorithm

The SM-2 algorithm (SuperMemo 2) is a proven spaced repetition algorithm
that calculates optimal review intervals based on recall quality.

Quality ratings:
  0 - Complete blackout (no recall)
  1 - Incorrect response with correct answer seeming familiar
  2 - Incorrect response with correct answer remembered
  3 - Correct response but required significant difficulty
  4 - Correct response with some hesitation
  5 - Perfect response (immediate recall)
"""

from datetime import date, timedelta
from typing import Dict, Any


class SpacedRepetitionService:
    """Service for calculating spaced repetition intervals using SM-2 algorithm"""

    @staticmethod
    def calculate_next_review(
        quality: int,
        ease_factor: float,
        interval: int,
        repetitions: int
    ) -> Dict[str, Any]:
        """
        Calculate the next review parameters based on SM-2 algorithm.

        Args:
            quality: Quality of recall (0-5)
            ease_factor: Current ease factor
            interval: Current interval in days
            repetitions: Number of successful reviews

        Returns:
            Dictionary with updated values: ease_factor, interval, repetitions, next_review_date
        """
        # Store previous values for comparison
        ease_factor_before = ease_factor
        interval_before = interval

        # If quality < 3, reset the learning process
        if quality < 3:
            repetitions = 0
            interval = 0
        else:
            # Successful recall - increment repetitions
            repetitions += 1

            # Calculate interval based on repetitions
            if repetitions == 1:
                interval = 1  # Review tomorrow
            elif repetitions == 2:
                interval = 6  # Review in 6 days
            else:
                # Use ease factor for subsequent reviews
                interval = int(round(interval * ease_factor))

        # Update ease factor based on quality
        # EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
        ease_factor = ease_factor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))

        # Ease factor should not be less than 1.3
        if ease_factor < 1.3:
            ease_factor = 1.3

        # Calculate next review date
        next_review_date = date.today() + timedelta(days=interval)

        return {
            "ease_factor": round(ease_factor, 2),
            "interval": interval,
            "repetitions": repetitions,
            "next_review_date": next_review_date,
            "ease_factor_before": ease_factor_before,
            "interval_before": interval_before,
        }

    @staticmethod
    def get_quality_description(quality: int) -> str:
        """Get human-readable description of quality rating"""
        descriptions = {
            0: "Complete blackout",
            1: "Incorrect but familiar",
            2: "Incorrect but remembered",
            3: "Correct with difficulty",
            4: "Correct with hesitation",
            5: "Perfect recall"
        }
        return descriptions.get(quality, "Unknown")


# Create singleton instance
srs_service = SpacedRepetitionService()
