# Revise - Distraction-Free Spaced Repetition SaaS

A minimalist flashcard application focused on effective learning through spaced repetition (SM-2 algorithm).

## 🚀 Quick Start

### Prerequisites

- **Python 3.11+** ✅ (Already installed)
- **Node.js v16+** ⚠️ (Currently v14.16.0 - needs upgrade)

### Start the Application

#### Option 1: Use Startup Scripts (Easy)

**Start Everything:**
```bash
start-all.bat
```

**Or start individually:**
```bash
start-backend.bat   # Backend only (port 8001)
start-frontend.bat  # Frontend only (port 3000)
```

#### Option 2: Manual Start

**Backend:**
```bash
cd apps/backend
venv\Scripts\activate
python -m uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
```

**Frontend:**
```bash
cd apps/web
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8001
- **API Documentation**: http://localhost:8001/docs

---

## ⚠️ Important: Node.js Version

The frontend requires **Node.js v16 or higher**. You currently have v14.16.0.

### Upgrade Node.js

**Method 1: Direct Install (Recommended)**
1. Download Node.js v20 LTS from https://nodejs.org
2. Run the installer
3. Restart your terminal/IDE
4. Verify: `node --version` (should show v20.x.x)
5. Install frontend dependencies: `cd apps/web && npm install`
6. Start frontend: `npm run dev`

**Method 2: Use NVM (Node Version Manager)**
1. Download NVM for Windows: https://github.com/coreybutler/nvm-windows/releases
2. Install nvm-setup.exe
3. Run:
   ```bash
   nvm install 20
   nvm use 20
   cd apps/web
   npm install
   npm run dev
   ```

---

## 📚 Project Structure

```
Revise/
├── apps/
│   ├── backend/           # FastAPI backend (Python)
│   │   ├── app/
│   │   │   ├── main.py           # FastAPI app entry
│   │   │   ├── config.py         # Configuration
│   │   │   ├── storage.py        # In-memory storage
│   │   │   ├── models/           # SQLAlchemy models (future)
│   │   │   ├── schemas/          # Pydantic schemas
│   │   │   │   ├── deck.py
│   │   │   │   ├── card.py
│   │   │   │   └── review.py
│   │   │   ├── routers/          # API endpoints
│   │   │   │   ├── decks.py
│   │   │   │   ├── cards.py
│   │   │   │   └── reviews.py
│   │   │   └── services/
│   │   │       └── spaced_repetition.py  # SM-2 algorithm
│   │   ├── venv/             # Python virtual environment
│   │   └── .env              # Environment variables
│   │
│   └── web/               # Next.js frontend (TypeScript)
│       ├── src/
│       │   ├── pages/
│       │   │   ├── index.tsx      # Main dashboard
│       │   │   ├── review.tsx     # Review interface
│       │   │   ├── _app.tsx       # App wrapper
│       │   │   └── _document.tsx  # HTML document
│       │   ├── lib/
│       │   │   ├── api/           # API client
│       │   │   │   ├── client.ts
│       │   │   │   ├── decks.ts
│       │   │   │   ├── cards.ts
│       │   │   │   └── reviews.ts
│       │   │   └── types.ts       # TypeScript types
│       │   └── styles/
│       │       └── globals.css    # Global styles + animations
│       └── package.json
│
├── start-backend.bat      # Backend startup script
├── start-frontend.bat     # Frontend startup script
├── start-all.bat          # Start both servers
└── README.md              # This file
```

---

## 🎯 Phase 1 MVP Features (Current)

### Backend (✅ Complete & Running)
- ✅ REST API with FastAPI
- ✅ Deck CRUD operations
- ✅ Card CRUD operations
- ✅ SM-2 spaced repetition algorithm
- ✅ Review submission with quality ratings (0-5)
- ✅ Due cards filtering
- ✅ Learning statistics
- ✅ In-memory storage (ready for database migration)
- ✅ API documentation (Swagger/ReDoc)

### Frontend (✅ Code Complete, ⏳ Needs Node v16+)
- ✅ Main dashboard with deck list
- ✅ Deck creation with color picker
- ✅ Card creation with Markdown support
- ✅ Review interface with card flip animation
- ✅ Focus mode (distraction-free)
- ✅ Keyboard shortcuts:
  - `Space` - Flip card
  - `1-4` - Rate quality (Again, Hard, Good, Easy)
  - `F` - Toggle focus mode
- ✅ Progress tracking
- ✅ Due cards counter
- ✅ React Query for state management
- ✅ Responsive design (Tailwind CSS)

---

## 🧪 Testing the Backend (Works Now!)

The backend is fully functional. Test it with curl or use the API docs:

### Create a Deck
```bash
curl -X POST http://localhost:8001/api/v1/decks/ \
  -H "Content-Type: application/json" \
  -d "{\"title\":\"Spanish Vocabulary\",\"description\":\"Basic phrases\",\"color\":\"#6366f1\"}"
```

### List All Decks
```bash
curl http://localhost:8001/api/v1/decks/
```

### Add a Card
```bash
curl -X POST http://localhost:8001/api/v1/cards/ \
  -H "Content-Type: application/json" \
  -d "{\"deck_id\":\"DECK_ID_HERE\",\"front_content\":\"What is spaced repetition?\",\"back_content\":\"A learning technique that uses increasing intervals between reviews\"}"
```

### Get Due Cards
```bash
curl http://localhost:8001/api/v1/review/due
```

### Submit a Review (Quality: 4 = Good)
```bash
curl -X POST http://localhost:8001/api/v1/review/submit \
  -H "Content-Type: application/json" \
  -d "{\"card_id\":\"CARD_ID_HERE\",\"quality\":4}"
```

### Get Statistics
```bash
curl http://localhost:8001/api/v1/review/stats
```

### View Interactive API Docs
Open in browser: http://localhost:8001/docs

---

## 🔄 Spaced Repetition (SM-2 Algorithm)

The app uses the SuperMemo 2 algorithm for optimal learning:

**Quality Ratings:**
- **0 (Again)**: Complete blackout → Card resets to day 1
- **1-2 (Hard)**: Difficult recall → Short interval (~1 day)
- **3 (Good)**: Recalled with effort → ~3 days
- **4 (Good)**: Easy recall → ~5 days
- **5 (Easy)**: Perfect recall → Longer interval (exponential)

**Interval Progression:**
- First review: 1 day
- Second review: 6 days
- Subsequent reviews: Previous interval × ease factor
- Minimum ease factor: 1.3

---

## 📋 Next Steps

### Immediate (To Complete Phase 1)
1. ✅ Backend: Complete and running
2. ⏳ Frontend: Upgrade Node.js to v16+
3. ⏳ Test complete workflow:
   - Create deck
   - Add cards with Markdown
   - Review cards with keyboard shortcuts
   - Verify spaced repetition intervals

### Phase 2: Authentication (Next)
- Email/Password authentication
- Google OAuth integration
- JWT token management
- Protected routes
- User profiles

### Phase 3: Cross-Device Sync
- Real-time WebSocket sync
- Offline support (PWA)
- Daily email reminders

### Phase 4: Payments
- Stripe (international)
- PhonePe (India)
- Google Pay (India)
- Subscription tiers (Free, Pro Monthly, Pro Annual, Lifetime)

### Phase 5: AI & Mobile
- AI flashcard generation
- React Native mobile app
- Push notifications

---

## 🛠️ Tech Stack

**Backend:**
- FastAPI (Python async web framework)
- Pydantic (data validation)
- SM-2 Algorithm (spaced repetition)
- In-memory storage (PostgreSQL ready)

**Frontend:**
- Next.js 12 (React framework)
- TypeScript (type safety)
- Tailwind CSS (styling)
- React Query (server state)
- Axios (HTTP client)

---

## 🐛 Troubleshooting

### Backend won't start
```bash
cd apps/backend
venv\Scripts\activate
python -m pip install --upgrade pip
pip install -r requirements.txt
```

### Frontend won't start
1. Check Node.js version: `node --version` (must be v16+)
2. Delete node_modules: `rm -rf apps/web/node_modules`
3. Reinstall: `cd apps/web && npm install`
4. Try again: `npm run dev`

### Port already in use
- Backend (8001): Kill the process using port 8001
- Frontend (3000): Kill the process using port 3000
```bash
# Windows
netstat -ano | findstr :8001
taskkill /PID <PID> /F
```

---

## 📝 License

Private project - All rights reserved

## 👤 Author

Built with Claude Code
