# Jarvis — Setup & Deployment Guide

## Step 1 — Create your Supabase project

1. Go to [supabase.com](https://supabase.com) and sign in (or create a free account).
2. Click **New project**, give it a name (e.g. `jarvis`), set a strong database password, and choose the region closest to you.
3. Wait ~2 minutes for the project to finish provisioning.

---

## Step 2 — Run the database schema

1. In your Supabase dashboard, click **SQL Editor** in the left sidebar.
2. Click **New query**.
3. Open [`supabase/schema.sql`](./supabase/schema.sql) from this project, copy all the contents, paste into the SQL editor, and click **Run**.
   - This creates all 5 tables: `profiles`, `health_logs`, `workouts`, `exercises`, `nutrition_logs`, `journal_entries`
   - All RLS (Row Level Security) policies are applied — data is private per user
   - A trigger auto-creates a profile when a user signs up

---

## Step 3 — (Optional) Seed with example data

1. First, sign up for an account in the app (or do step 6 first and sign up via the deployed URL).
2. In the Supabase SQL editor, run a new query:
   ```sql
   SELECT id FROM auth.users;
   ```
   Copy your user UUID.
3. Open [`supabase/seed.sql`](./supabase/seed.sql), paste into SQL editor, and run.
   - The seed script auto-detects the first user and populates 14 days of health data, workout history, nutrition logs, and journal entries.

---

## Step 4 — Get your Supabase API keys

1. In your Supabase dashboard, go to **Settings → API** (or **Project Settings → API**).
2. You need two values:
   - **Project URL** — looks like `https://xxxxxxxxxxxx.supabase.co`
   - **anon / public key** — a long JWT string

---

## Step 5 — Set up environment variables locally

1. In the project root, copy the example env file:
   ```bash
   cp .env.local.example .env.local
   ```
2. Open `.env.local` and fill in your values:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```
3. Run the app locally to verify:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000), sign up, and confirm everything works.

---

## Step 6 — Deploy to Vercel

### Option A — Via the Vercel CLI (fastest)

```bash
# Install Vercel CLI if you haven't already
npm i -g vercel

# From the project root
vercel

# Follow the prompts:
# - Link to existing project or create new
# - Set framework: Next.js (auto-detected)
# - Root directory: ./  (default)

# After first deploy, set environment variables:
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY

# Then redeploy for the env vars to take effect
vercel --prod
```

### Option B — Via the Vercel dashboard

1. Push this project to a GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Initial commit — Jarvis second brain"
   git remote add origin https://github.com/YOUR_USERNAME/my-jarvis.git
   git push -u origin main
   ```
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**.
3. Import your GitHub repository.
4. Vercel auto-detects Next.js — no build settings needed.
5. Before clicking **Deploy**, click **Environment Variables** and add:
   | Name | Value |
   |------|-------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase anon key |
6. Click **Deploy** — done in ~60 seconds.

---

## Step 7 — Configure Supabase auth redirect URLs

1. In Supabase dashboard, go to **Authentication → URL Configuration**.
2. Under **Site URL**, enter your Vercel deployment URL (e.g. `https://my-jarvis.vercel.app`).
3. Under **Redirect URLs**, add:
   - `https://my-jarvis.vercel.app/**`
   - `http://localhost:3000/**` (for local development)
4. Click **Save**.

---

## You're live! 🎉

Your Jarvis app is now deployed. Share the URL, sign in, and start tracking.

### Local development commands

```bash
npm run dev      # Start dev server at localhost:3000
npm run build    # Build for production
npm run lint     # Run ESLint
```

### Troubleshooting

| Problem | Fix |
|---------|-----|
| "Invalid API key" error | Double-check your `.env.local` values match Supabase Settings → API |
| Auth redirects not working | Ensure your Vercel URL is in Supabase's Redirect URLs list |
| Data not showing after seed | Make sure you signed up first, then run the seed SQL |
| RLS policy errors | Re-run `schema.sql` — it creates the policies idempotently |
