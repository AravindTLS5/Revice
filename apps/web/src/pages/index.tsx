import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { decksApi } from '@/lib/api/decks'
import { cardsApi } from '@/lib/api/cards'
import { reviewsApi } from '@/lib/api/reviews'
import type { Deck, DeckCreate, Card } from '@/lib/types'

export default function Home() {
  const queryClient = useQueryClient()
  const [selectedDeckId, setSelectedDeckId] = useState<string | null>(null)
  const [showCreateDeck, setShowCreateDeck] = useState(false)
  const [showCreateCard, setShowCreateCard] = useState(false)

  // Fetch decks
  const { data: decks = [], isLoading: decksLoading } = useQuery({
    queryKey: ['decks'],
    queryFn: () => decksApi.list(),
  })

  // Fetch cards for selected deck
  const { data: cards = [] } = useQuery({
    queryKey: ['cards', selectedDeckId],
    queryFn: () => selectedDeckId ? cardsApi.list(selectedDeckId) : Promise.resolve([]),
    enabled: !!selectedDeckId,
  })

  // Fetch due count
  const { data: dueCount = 0 } = useQuery({
    queryKey: ['due-count'],
    queryFn: async () => {
      const result = await reviewsApi.getDueCount()
      return result
    },
  })

  // Create deck mutation
  const createDeckMutation = useMutation({
    mutationFn: (data: DeckCreate) => decksApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decks'] })
      setShowCreateDeck(false)
    },
  })

  // Delete deck mutation
  const deleteDeckMutation = useMutation({
    mutationFn: (id: string) => decksApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['decks'] })
      if (selectedDeckId) {
        setSelectedDeckId(null)
      }
    },
  })

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-80 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <h1 className="text-2xl font-bold text-gray-900">Revise</h1>
          <p className="text-sm text-gray-500 mt-1">Distraction-free learning</p>
        </div>

        {/* Due Cards Banner */}
        {dueCount > 0 && (
          <div className="m-4 p-4 bg-primary-50 border border-primary-200 rounded-lg">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-primary-900">
                  {dueCount} card{dueCount !== 1 ? 's' : ''} due
                </p>
                <p className="text-xs text-primary-600 mt-1">Ready to review</p>
              </div>
              <button
                onClick={() => (window.location.href = '/review')}
                className="px-4 py-2 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                Review Now
              </button>
            </div>
          </div>
        )}

        {/* Decks List */}
        <div className="flex-1 overflow-y-auto p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
              Decks
            </h2>
            <button
              onClick={() => setShowCreateDeck(true)}
              className="p-1 text-primary-600 hover:bg-primary-50 rounded transition-colors"
              title="Create Deck"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>

          {decksLoading ? (
            <div className="text-center py-8 text-gray-500">Loading decks...</div>
          ) : decks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm mb-4">No decks yet</p>
              <button
                onClick={() => setShowCreateDeck(true)}
                className="text-primary-600 text-sm font-medium hover:underline"
              >
                Create your first deck
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {decks.map((deck) => (
                <button
                  key={deck.id}
                  onClick={() => setSelectedDeckId(deck.id)}
                  className={`w-full text-left p-4 rounded-lg border transition-all ${
                    selectedDeckId === deck.id
                      ? 'bg-primary-50 border-primary-200'
                      : 'bg-white border-gray-200 hover:border-primary-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">{deck.title}</h3>
                      {deck.description && (
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">{deck.description}</p>
                      )}
                      <p className="text-xs text-gray-400 mt-2">
                        {deck.card_count} card{deck.card_count !== 1 ? 's' : ''}
                      </p>
                    </div>
                    {deck.color && (
                      <div
                        className="w-3 h-3 rounded-full ml-2 flex-shrink-0"
                        style={{ backgroundColor: deck.color }}
                      />
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {selectedDeckId ? (
          <DeckView
            deckId={selectedDeckId}
            deck={decks.find(d => d.id === selectedDeckId)}
            cards={cards}
            onAddCard={() => setShowCreateCard(true)}
            onDeleteDeck={() => {
              if (confirm('Are you sure you want to delete this deck?')) {
                deleteDeckMutation.mutate(selectedDeckId)
              }
            }}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-6xl mb-4">📚</div>
              <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                Welcome to Revise
              </h2>
              <p className="text-gray-500 mb-6">
                Select a deck or create a new one to get started
              </p>
              <button
                onClick={() => setShowCreateDeck(true)}
                className="px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
              >
                Create Your First Deck
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Create Deck Modal */}
      {showCreateDeck && (
        <CreateDeckModal
          onClose={() => setShowCreateDeck(false)}
          onSubmit={(data) => createDeckMutation.mutate(data)}
        />
      )}

      {/* Create Card Modal */}
      {showCreateCard && selectedDeckId && (
        <CreateCardModal
          deckId={selectedDeckId}
          onClose={() => setShowCreateCard(false)}
          onSuccess={() => {
            queryClient.invalidateQueries({ queryKey: ['cards', selectedDeckId] })
            queryClient.invalidateQueries({ queryKey: ['decks'] })
            setShowCreateCard(false)
          }}
        />
      )}
    </div>
  )
}

function DeckView({
  deckId,
  deck,
  cards,
  onAddCard,
  onDeleteDeck,
}: {
  deckId: string
  deck?: Deck
  cards: Card[]
  onAddCard: () => void
  onDeleteDeck: () => void
}) {
  const queryClient = useQueryClient()

  const deleteCardMutation = useMutation({
    mutationFn: (cardId: string) => cardsApi.delete(cardId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cards', deckId] })
      queryClient.invalidateQueries({ queryKey: ['decks'] })
    },
  })

  if (!deck) return null

  return (
    <div className="p-8">
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">{deck.title}</h1>
            {deck.description && (
              <p className="text-gray-600">{deck.description}</p>
            )}
          </div>
          <button
            onClick={onDeleteDeck}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            title="Delete Deck"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={onAddCard}
            className="px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
          >
            + Add Card
          </button>
          <span className="text-sm text-gray-500">
            {cards.length} card{cards.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {cards.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-4">🃏</div>
          <p className="text-gray-500 mb-4">No cards in this deck yet</p>
          <button
            onClick={onAddCard}
            className="text-primary-600 font-medium hover:underline"
          >
            Add your first card
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {cards.map((card) => (
            <div
              key={card.id}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:border-primary-200 transition-colors"
            >
              <div className="flex justify-between items-start mb-3">
                <span className="text-xs font-medium text-gray-500 uppercase">Front</span>
                <button
                  onClick={() => {
                    if (confirm('Delete this card?')) {
                      deleteCardMutation.mutate(card.id)
                    }
                  }}
                  className="text-gray-400 hover:text-red-600 transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <p className="text-gray-900 mb-4 line-clamp-3">{card.front_content}</p>
              <div className="border-t border-gray-100 pt-3">
                <span className="text-xs font-medium text-gray-500 uppercase">Back</span>
                <p className="text-gray-600 text-sm mt-1 line-clamp-2">{card.back_content}</p>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                <span>Next: {new Date(card.next_review_date).toLocaleDateString()}</span>
                <span>Rep: {card.repetitions}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function CreateDeckModal({
  onClose,
  onSubmit,
}: {
  onClose: () => void
  onSubmit: (data: DeckCreate) => void
}) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState('#6366f1')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onSubmit({ title, description: description || undefined, color })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Create New Deck</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="e.g., Spanish Vocabulary"
              autoFocus
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              placeholder="What is this deck about?"
              rows={3}
            />
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Color
            </label>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-10 w-20 border border-gray-300 rounded cursor-pointer"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
            >
              Create Deck
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

function CreateCardModal({
  deckId,
  onClose,
  onSuccess,
}: {
  deckId: string
  onClose: () => void
  onSuccess: () => void
}) {
  const [frontContent, setFrontContent] = useState('')
  const [backContent, setBackContent] = useState('')

  const createCardMutation = useMutation({
    mutationFn: (data: { deck_id: string; front_content: string; back_content: string }) =>
      cardsApi.create(data),
    onSuccess,
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!frontContent.trim() || !backContent.trim()) return
    createCardMutation.mutate({
      deck_id: deckId,
      front_content: frontContent,
      back_content: backContent,
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Create New Card</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Front (Question) *
            </label>
            <textarea
              value={frontContent}
              onChange={(e) => setFrontContent(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
              placeholder="What do you want to remember?"
              rows={4}
              autoFocus
              required
            />
            <p className="text-xs text-gray-500 mt-1">Supports Markdown</p>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Back (Answer) *
            </label>
            <textarea
              value={backContent}
              onChange={(e) => setBackContent(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent font-mono text-sm"
              placeholder="The answer or explanation"
              rows={4}
              required
            />
            <p className="text-xs text-gray-500 mt-1">Supports Markdown</p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createCardMutation.isPending}
              className="flex-1 px-4 py-2 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors disabled:opacity-50"
            >
              {createCardMutation.isPending ? 'Creating...' : 'Create Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
