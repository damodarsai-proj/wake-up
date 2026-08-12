# Wake Up — Health Tracker

Daily habit tracker with a **50-point scoring system** across Exercise, Food, Sleep, and Water.

## Stack
- React 18 + Vite + Tailwind CSS
- Supabase (Postgres + Auth)
- Recharts for history charts

## Scoring
| Category | Max Points |
|---|---|
| Exercise | 20 pts |
| Food | ±15 pts (healthy = positive, junk = negative) |
| Sleep | 10 pts |
| Water | 5 pts |
| **Total** | **50 pts/day** |

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment
Copy `.env.example` to `.env` and fill in your Supabase credentials:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 3. Run Supabase schema
Go to your Supabase project → SQL Editor and run the contents of `supabase/schema.sql`.

### 4. Start dev server
```bash
npm run dev
```
###
## Deploy
```bash
npm run build
# then deploy the `dist/` folder to Vercel, Netlify, or any static host
```
