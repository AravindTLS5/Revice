# Deployment Guide: Vercel + Railway

This guide will help you deploy your Revise app to production using Vercel (frontend) and Railway (backend + database).

## Prerequisites

- GitHub account
- Vercel account (sign up at https://vercel.com - free tier)
- Railway account (sign up at https://railway.app - $5/month credit free)
- Your code pushed to GitHub

---

## Step 1: Push Code to GitHub

1. **Initialize Git** (if not already done):
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Phase 1 MVP"
   ```

2. **Create GitHub repository**:
   - Go to https://github.com/new
   - Name: `revise-app` (or any name you prefer)
   - Keep it Private
   - Don't initialize with README
   - Click "Create repository"

3. **Push to GitHub**:
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/revise-app.git
   git branch -M main
   git push -u origin main
   ```

---

## Step 2: Deploy Backend to Railway

### 2.1 Create Railway Project

1. Go to https://railway.app
2. Click "Login" → Sign up with GitHub
3. Click "New Project"
4. Select "Deploy from GitHub repo"
5. Select your `revise-app` repository
6. Railway will detect it's a monorepo

### 2.2 Configure Backend Service

1. Click "Add Service" → "GitHub Repo"
2. Select your repository
3. Click "Add variables" and configure:
   - **Root Directory**: `apps/backend`
   - Click "Deploy"

### 2.3 Add PostgreSQL Database

1. In your Railway project, click "+ New"
2. Select "Database" → "PostgreSQL"
3. Railway will automatically create a database
4. The `DATABASE_URL` environment variable will be automatically set

### 2.4 Set Environment Variables

1. Click on your backend service
2. Go to "Variables" tab
3. Add these variables:
   ```
   DATABASE_URL=${DATABASE_URL}  (Auto-populated by Railway)
   SECRET_KEY=your-super-secret-key-here-min-32-chars
   FRONTEND_URL=https://your-app.vercel.app
   DEBUG=False
   ```

4. **Generate SECRET_KEY**:
   ```bash
   # In terminal, run:
   python -c "import secrets; print(secrets.token_urlsafe(32))"
   ```
   Copy the output and use it as SECRET_KEY

### 2.5 Get Your Backend URL

1. Go to your backend service in Railway
2. Click "Settings" → "Networking"
3. Click "Generate Domain"
4. Copy the URL (e.g., `https://revise-backend-production.up.railway.app`)
5. **Save this URL** - you'll need it for Vercel!

---

## Step 3: Deploy Frontend to Vercel

### 3.1 Create Vercel Project

1. Go to https://vercel.com
2. Click "Add New" → "Project"
3. Import your GitHub repository
4. Vercel will detect Next.js

### 3.2 Configure Build Settings

1. **Root Directory**: `apps/web`
2. **Framework Preset**: Next.js
3. **Build Command**: `npm run build`
4. **Output Directory**: `.next` (auto-detected)
5. **Install Command**: `npm install`

### 3.3 Set Environment Variables

1. In "Environment Variables" section, add:
   ```
   NEXT_PUBLIC_API_URL=https://your-railway-backend-url.railway.app/api/v1
   ```
   Replace with your actual Railway backend URL from Step 2.5

2. Click "Deploy"

### 3.4 Get Your Frontend URL

1. After deployment completes, you'll see your URL
2. Example: `https://revise-app.vercel.app`
3. Click it to open your app!

---

## Step 4: Update Backend CORS

1. Go back to Railway
2. Open your backend service
3. Go to "Variables"
4. Update `FRONTEND_URL` with your Vercel URL:
   ```
   FRONTEND_URL=https://your-app.vercel.app
   ```
5. Railway will automatically redeploy

---

## Step 5: Test Your Deployed App

1. Open your Vercel URL in a browser
2. Create a deck
3. Add some cards
4. Try the review interface
5. Verify everything works!

---

## Step 6: Run Database Migrations

Since we're using a real PostgreSQL database on Railway, we need to create the tables.

### Option 1: Using Railway CLI (Recommended)

1. **Install Railway CLI**:
   ```bash
   npm i -g @railway/cli
   ```

2. **Login to Railway**:
   ```bash
   railway login
   ```

3. **Link to your project**:
   ```bash
   cd apps/backend
   railway link
   ```
   Select your project from the list

4. **Run migrations**:
   ```bash
   railway run alembic upgrade head
   ```

### Option 2: Using Railway Shell

1. Go to Railway dashboard
2. Open your backend service
3. Click on "Shell" tab (if available)
4. Run:
   ```bash
   cd /app
   alembic upgrade head
   ```

### Option 3: Initialize Database via API

The database tables will be created automatically on first request if you add this to your FastAPI startup:

We'll add this in the next step.

---

## Troubleshooting

### Backend won't start
- Check Railway logs: Click service → "Deployments" → Latest deployment → "View Logs"
- Verify all environment variables are set
- Check `DATABASE_URL` is set correctly

### Frontend can't connect to backend
- Verify `NEXT_PUBLIC_API_URL` in Vercel matches your Railway URL
- Check Railway backend is running (green status)
- Test backend directly: `https://your-backend.railway.app/docs`

### Database connection errors
- Ensure PostgreSQL service is running in Railway
- Verify `DATABASE_URL` environment variable exists
- Check if tables exist (run migrations)

### CORS errors
- Update `FRONTEND_URL` in Railway to match your Vercel URL exactly
- Don't include trailing slash
- Redeploy backend after changing

---

## Costs

### Free Tier Limits

**Vercel (Free Hobby):**
- ✅ Unlimited bandwidth
- ✅ Unlimited deployments
- ✅ Custom domains (1 domain)
- ✅ Auto SSL
- ⚠️ Personal/non-commercial use only

**Railway (Free $5/month credit):**
- ✅ $5 usage credit per month
- ✅ ~500 hours of compute (enough for 24/7 with efficient app)
- ✅ PostgreSQL database included
- ✅ 1GB RAM, 1 vCPU per service
- 💡 Should cover MVP stage with low traffic

### When You'll Need to Upgrade

**Vercel Pro ($20/month):**
- When you need commercial use
- 100GB bandwidth included
- Better analytics
- Priority support

**Railway (~$20-50/month):**
- When you exceed $5/month credit
- Typically when you have:
  - 100+ daily active users
  - 1000+ API requests/day
  - Need more database storage (>1GB)
  - Need more compute power

---

## Monitoring

### Railway
- Dashboard shows real-time metrics
- Click service → "Metrics" to see:
  - CPU usage
  - Memory usage
  - Network traffic
  - Request count

### Vercel
- Dashboard → Your project → "Analytics"
- See:
  - Page views
  - Unique visitors
  - Top pages
  - Performance metrics

---

## Automatic Deployments

Both platforms support automatic deployments:

- **Push to `main` branch** → Deploys to production
- **Push to other branches** → Creates preview deployments (Vercel)
- **Pull requests** → Creates preview deployments (Vercel)

---

## Custom Domain (Optional)

### Vercel (Frontend)
1. Go to your project → "Settings" → "Domains"
2. Add your domain (e.g., `app.yourdomain.com`)
3. Follow DNS setup instructions
4. SSL certificate auto-issued

### Railway (Backend)
1. Go to your service → "Settings" → "Networking"
2. Click "Custom Domain"
3. Add domain (e.g., `api.yourdomain.com`)
4. Update DNS records as instructed

---

## Next Steps

After successful deployment:

1. ✅ Share your app URL with friends/customers
2. ✅ Monitor usage in Railway/Vercel dashboards
3. ✅ Set up error tracking (Sentry - optional)
4. ✅ Add analytics (Google Analytics - optional)
5. ✅ Proceed with Phase 2: Authentication & Google Login

---

## Support

- **Railway Docs**: https://docs.railway.app
- **Vercel Docs**: https://vercel.com/docs
- **Railway Discord**: https://discord.gg/railway
- **Vercel Discord**: https://vercel.com/discord

---

**Congratulations!** 🎉 Your MVP is now live and accessible worldwide!
