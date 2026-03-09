import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { reviewsApi } from '@/lib/api/reviews'
import ReactMarkdown from 'react-markdown'
import type { Card, ReviewSubmit } from '@/lib/types'

export default function ReviewPage() {
  const queryClient = useQueryClient()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [focusMode, setFocusMode] = useState(false)

  // Fetch due cards
  const { data: dueCards = [], isLoading } = useQuery({
    queryKey: ['due-cards'],
    queryFn: () => reviewsApi.getDueCards(),
  })

  // Submit review mutation
  const submitReviewMutation = useMutation({
    mutationFn: (data: ReviewSubmit) => reviewsApi.submit(data),
    onSuccess: () => {
      // Move to next card
      if (currentIndex < dueCards.length - 1) {
        setCurrentIndex(currentIndex + 1)
        setIsFlipped(false)
      } else {
        // All cards reviewed
        queryClient.invalidateQueries({ queryKey: ['due-cards'] })
        queryClient.invalidateQueries({ queryKey: ['due-count'] })
      }
    },
  })

  const currentCard = dueCards[currentIndex]
  const remainingCards = dueCards.length - currentIndex
  const isComplete = currentIndex >= dueCards.length

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!currentCard || submitReviewMutation.isPending) return

      // Space to flip
      if (e.code === 'Space') {
        e.preventDefault()
        setIsFlipped(!isFlipped)
      }

      // Only allow quality ratings when card is flipped
      if (isFlipped) {
        // 1 = Again (0)
        if (e.code === 'Digit1' || e.code === 'Numpad1') {
          e.preventDefault()
          handleQualityRating(0)
        }
        // 2 = Hard (2)
        if (e.code === 'Digit2' || e.code === 'Numpad2') {
          e.preventDefault()
          handleQualityRating(2)
        }
        // 3 = Good (4)
        if (e.code === 'Digit3' || e.code === 'Numpad3') {
          e.preventDefault()
          handleQualityRating(4)
        }
        // 4 = Easy (5)
        if (e.code === 'Digit4' || e.code === 'Numpad4') {
          e.preventDefault()
          handleQualityRating(5)
        }
      }

      // F to toggle focus mode
      if (e.code === 'KeyF') {
        e.preventDefault()
        setFocusMode(!focusMode)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [currentCard, isFlipped, focusMode, submitReviewMutation.isPending])

  const handleQualityRating = (quality: number) => {
    if (!currentCard) return
    submitReviewMutation.mutate({
      card_id: currentCard.id,
      quality,
    })
  }

  const handleFlip = () => {
    setIsFlipped(!isFlipped)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading cards...</p>
        </div>
      </div>
    )
  }

  if (isComplete || dueCards.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-6">🎉</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-3">All Done!</h1>
          <p className="text-gray-600 mb-8">
            {dueCards.length === 0
              ? "You don't have any cards due for review right now."
              : 'Great work! You have reviewed all your due cards.'}
          </p>
          <a
            href="/"
            className="inline-block px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
          >
            Back to Decks
          </a>
        </div>
      </div>
    )
  }

  return (
    <div className={`review-container ${focusMode ? 'focus-mode' : ''}`}>
      {/* Header (hidden in focus mode) */}
      {!focusMode && (
        <header className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between max-w-6xl mx-auto">
            <a href="/" className="text-gray-600 hover:text-gray-900 transition-colors">
              ← Back to Decks
            </a>
            <div className="flex items-center gap-6">
              <div className="text-sm text-gray-600">
                {remainingCards} card{remainingCards !== 1 ? 's' : ''} remaining
              </div>
              <button
                onClick={() => setFocusMode(true)}
                className="px-3 py-1.5 text-sm text-primary-600 border border-primary-200 rounded-lg hover:bg-primary-50 transition-colors"
                title="Focus Mode (F)"
              >
                Focus Mode
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Progress Bar */}
      <div className="progress-bar">
        <div
          className="progress-bar-fill"
          style={{
            width: `${((currentIndex) / dueCards.length) * 100}%`,
          }}
        />
      </div>

      {/* Main Review Area */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-3xl">
          {/* Card */}
          <div
            className={`card-flip ${isFlipped ? 'flipped' : ''}`}
            onClick={handleFlip}
            style={{ cursor: 'pointer' }}
          >
            <div className="card-flip-inner">
              {/* Front */}
              <div className="card-face card-front">
                <div className="card-label">Question</div>
                <div className="card-content">
                  <ReactMarkdown>{currentCard.front_content}</ReactMarkdown>
                </div>
                <div className="card-hint">
                  <span className="shortcut-key">Space</span> to reveal answer
                </div>
              </div>

              {/* Back */}
              <div className="card-face card-back">
                <div className="card-label">Answer</div>
                <div className="card-content">
                  <ReactMarkdown>{currentCard.back_content}</ReactMarkdown>
                </div>
              </div>
            </div>
          </div>

          {/* Quality Rating Buttons (only show when flipped) */}
          {isFlipped && (
            <div className="mt-8">
              <p className="text-center text-sm text-gray-600 mb-4">
                How well did you remember this?
              </p>
              <div className="grid grid-cols-4 gap-3">
                <button
                  onClick={() => handleQualityRating(0)}
                  disabled={submitReviewMutation.isPending}
                  className="quality-btn quality-btn-again"
                  title="Completely forgot"
                >
                  <div className="quality-label">Again</div>
                  <div className="quality-interval">&lt;1 day</div>
                  <div className="quality-shortcut">Press 1</div>
                </button>

                <button
                  onClick={() => handleQualityRating(2)}
                  disabled={submitReviewMutation.isPending}
                  className="quality-btn quality-btn-hard"
                  title="Difficult to recall"
                >
                  <div className="quality-label">Hard</div>
                  <div className="quality-interval">~1 day</div>
                  <div className="quality-shortcut">Press 2</div>
                </button>

                <button
                  onClick={() => handleQualityRating(4)}
                  disabled={submitReviewMutation.isPending}
                  className="quality-btn quality-btn-good"
                  title="Recalled with some effort"
                >
                  <div className="quality-label">Good</div>
                  <div className="quality-interval">~3 days</div>
                  <div className="quality-shortcut">Press 3</div>
                </button>

                <button
                  onClick={() => handleQualityRating(5)}
                  disabled={submitReviewMutation.isPending}
                  className="quality-btn quality-btn-easy"
                  title="Perfect recall"
                >
                  <div className="quality-label">Easy</div>
                  <div className="quality-interval">~5 days</div>
                  <div className="quality-shortcut">Press 4</div>
                </button>
              </div>
            </div>
          )}

          {/* Keyboard Shortcuts Help */}
          {!focusMode && (
            <div className="mt-8 text-center text-sm text-gray-500">
              <span className="shortcut-key">Space</span> Flip card
              {isFlipped && (
                <>
                  <span className="mx-2">•</span>
                  <span className="shortcut-key">1-4</span> Rate quality
                </>
              )}
              <span className="mx-2">•</span>
              <span className="shortcut-key">F</span> Focus mode
            </div>
          )}
        </div>
      </div>

      {/* Focus Mode Exit Button */}
      {focusMode && (
        <button
          onClick={() => setFocusMode(false)}
          className="fixed top-4 right-4 p-2 bg-gray-900 bg-opacity-50 text-white rounded-lg hover:bg-opacity-70 transition-all z-50"
          title="Exit Focus Mode (F)"
        >
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}

      <style jsx>{`
        .review-container {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }

        .focus-mode {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: 9999;
        }

        .progress-bar {
          height: 4px;
          background: rgba(255, 255, 255, 0.2);
        }

        .progress-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #10b981, #06b6d4);
          transition: width 0.3s ease;
        }

        .card-flip {
          perspective: 1000px;
          height: 400px;
        }

        .card-flip-inner {
          position: relative;
          width: 100%;
          height: 100%;
          text-align: center;
          transition: transform 0.6s;
          transform-style: preserve-3d;
        }

        .card-flip.flipped .card-flip-inner {
          transform: rotateY(180deg);
        }

        .card-face {
          position: absolute;
          width: 100%;
          height: 100%;
          backface-visibility: hidden;
          background: white;
          border-radius: 16px;
          padding: 48px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .card-back {
          transform: rotateY(180deg);
        }

        .card-label {
          position: absolute;
          top: 24px;
          left: 24px;
          font-size: 12px;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: #6b7280;
        }

        .card-content {
          font-size: 24px;
          line-height: 1.6;
          color: #111827;
          overflow-y: auto;
          max-height: 100%;
        }

        .card-hint {
          position: absolute;
          bottom: 24px;
          left: 0;
          right: 0;
          text-align: center;
          font-size: 14px;
          color: #9ca3af;
        }

        .shortcut-key {
          display: inline-block;
          padding: 2px 8px;
          background: #f3f4f6;
          border: 1px solid #e5e7eb;
          border-radius: 4px;
          font-family: monospace;
          font-size: 12px;
          color: #374151;
        }

        .quality-btn {
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 16px;
          border-radius: 12px;
          border: 2px solid transparent;
          background: white;
          transition: all 0.2s;
          cursor: pointer;
        }

        .quality-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .quality-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .quality-btn-again {
          border-color: #ef4444;
        }

        .quality-btn-again:hover:not(:disabled) {
          background: #fef2f2;
        }

        .quality-btn-hard {
          border-color: #f59e0b;
        }

        .quality-btn-hard:hover:not(:disabled) {
          background: #fffbeb;
        }

        .quality-btn-good {
          border-color: #10b981;
        }

        .quality-btn-good:hover:not(:disabled) {
          background: #f0fdf4;
        }

        .quality-btn-easy {
          border-color: #3b82f6;
        }

        .quality-btn-easy:hover:not(:disabled) {
          background: #eff6ff;
        }

        .quality-label {
          font-weight: 600;
          font-size: 16px;
          margin-bottom: 4px;
          color: #111827;
        }

        .quality-interval {
          font-size: 13px;
          color: #6b7280;
          margin-bottom: 8px;
        }

        .quality-shortcut {
          font-size: 11px;
          color: #9ca3af;
          font-family: monospace;
        }
      `}</style>
    </div>
  )
}
