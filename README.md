# TOURNEX - Tournament Management Platform

A modern, cloud-based tournament management system built with Next.js and Supabase. Manage brackets, players, and tournament history with real-time synchronization across all devices.

## 🎯 Project Overview

TOURNEX is a full-stack tournament management application that eliminates local storage dependencies by using Supabase as the single source of truth. It features:

- **Tournament Management**: Create and manage tournament brackets (8-256 players)
- **Player Rankings**: Track player statistics and historical achievements
- **Bracket Views**: Visual tournament bracket display with match results
- **Admin Dashboard**: Configure tournaments, manage players, and track results
- **Real-time Sync**: All data persists in the cloud and syncs across devices
- **Dark/Light Theme**: Customizable UI theme

## 🏗️ Architecture

### Technology Stack

- **Frontend**: Next.js 16+ with React 19
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth (basic key-based admin access)
- **Styling**: Tailwind CSS v4
- **UI Components**: shadcn/ui + Radix UI

### Data Flow

```
User Action → React Component → db.ts (business logic) → supabase.ts (API) → Supabase DB
   ↓
Real-time update synced across all devices
```

## 📂 Project Structure

```
v0-project/
├── app/
│   ├── layout.tsx              # Root layout with providers
│   ├── page.tsx                # Home page with background
│   ├── bracket/page.tsx        # Main bracket viewing page
│   ├── players/page.tsx        # Player rankings & editions
│   ├── contact/page.tsx        # Contact/WhatsApp link
│   ├── admin/page.tsx          # Admin dashboard (protected)
│   └── globals.css             # Global styles & design tokens
│
├── components/
│   ├── BracketView.tsx         # Bracket rendering component
│   ├── HistoricalTournaments.tsx
│   ├── ExportBracket.tsx       # PDF export functionality
│   ├── CountdownTimer.tsx      # Next tournament countdown
│   ├── BottomNav.tsx           # Navigation bar
│   ├── ThemeProvider.tsx       # Theme management
│   ├── SoundProvider.tsx       # Audio context
│   └── ui/                     # shadcn/ui components
│
├── lib/
│   ├── supabase.ts             # Supabase client & direct queries
│   ├── db.ts                   # High-level database operations
│   ├── storage.ts              # DEPRECATED - LocalStorage utility (will be removed)
│   ├── bracket.ts              # Bracket generation logic
│   └── utils.ts                # Utility functions
│
├── hooks/
│   ├── useClickSound.ts
│   └── use-toast.ts
│
├── package.json                # Dependencies & scripts
├── next.config.js              # Next.js configuration
├── tsconfig.json               # TypeScript configuration
└── postcss.config.js           # PostCSS configuration
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and pnpm (or npm/yarn)
- Supabase account with configured database
- Environment variables set up

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Nacer2003/project07.git
   cd project07
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables** (see Environment Variables section)

4. **Set up Supabase database schema**
   - Create tables: `tournaments`, `players`, `settings`, `historical_tournaments`
   - See Database Schema section below

5. **Run development server**
   ```bash
   pnpm dev
   ```

6. **Open browser**
   - Visit `http://localhost:3000`
   - Admin panel: `http://localhost:3000/admin?key=tournex2025`

## 🔐 Environment Variables

### Required for v0 (Local Development)

Set these in the `.env.local` file at the project root:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### Required for Vercel (Production)

Add these environment variables in Vercel Dashboard → Settings → Environment Variables:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

### How Environment Variables Work

**In v0 (Local Development):**
- The dev server automatically reads from `NEXT_PUBLIC_*` env vars
- These are exposed to the browser (only public keys, not secrets)
- Critical: Must start with `NEXT_PUBLIC_` prefix

**On Vercel (Production):**
- Environment variables are set in Vercel project dashboard
- Automatically injected at build time
- Same variables work locally and in production
- `NEXT_PUBLIC_` vars are exposed to frontend

## 🗄️ Database Schema

### Supabase Setup

#### 1. Create Tables

```sql
-- Tournaments Table
CREATE TABLE tournaments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  size INTEGER NOT NULL,
  format TEXT NOT NULL,
  bracket JSONB NOT NULL,
  winner TEXT,
  is_active BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Players Table
CREATE TABLE players (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  trophies INTEGER DEFAULT 0,
  second_place INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Settings Table
CREATE TABLE settings (
  id SERIAL PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  value JSONB,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Historical Tournaments
CREATE TABLE historical_tournaments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tournament_id UUID,
  name TEXT NOT NULL,
  date TEXT,
  size INTEGER,
  format TEXT,
  bracket JSONB,
  winner TEXT,
  created_at TIMESTAMP DEFAULT now()
);
```

#### 2. Add Indexes

```sql
CREATE INDEX idx_tournaments_is_active ON tournaments(is_active);
CREATE INDEX idx_players_name ON players(name);
CREATE INDEX idx_settings_key ON settings(key);
CREATE INDEX idx_historical_tournaments_tournament_id ON historical_tournaments(tournament_id);
```

#### 3. Set Row Level Security (RLS) Policies

For development, you can disable RLS. For production, implement proper policies.

## 💻 Running Locally vs Production

### Local Development (v0)

1. **Start dev server:**
   ```bash
   pnpm dev
   ```

2. **Access the app:**
   - Main app: `http://localhost:3000`
   - Admin panel: `http://localhost:3000/admin?key=tournex2025`

3. **Hot Module Replacement (HMR):**
   - File changes automatically reload
   - No manual restart needed

4. **Data Persistence:**
   - All data persists in Supabase (cloud)
   - Works seamlessly across multiple devices
   - No dependency on browser storage

### Production (Vercel)

1. **Deploy:**
   ```bash
   git push origin main  # Triggers automatic Vercel deployment
   ```

2. **Or use Vercel CLI:**
   ```bash
   vercel --prod
   ```

3. **Environment Variables:**
   - Must be set in Vercel Dashboard
   - Never commit `.env.local` to git
   - Uses `NEXT_PUBLIC_*` prefixed variables

4. **Database:**
   - Same Supabase instance as local
   - Real-time sync across environments
   - All data persists in cloud

## 🔄 Data Flow & Architecture

### Single Source of Truth: Supabase

All data is stored ONLY in Supabase. There is NO local storage fallback.

```
┌─────────────────────┐
│  React Component    │
└──────────┬──────────┘
           │ (user interaction)
           ▼
┌─────────────────────┐
│  db.ts (business    │
│  logic layer)       │
└──────────┬──────────┘
           │ (await db.loadPlayers())
           ▼
┌─────────────────────┐
│  supabase.ts        │
│  (API client)       │
└──────────┬──────────┘
           │ (select * from players)
           ▼
┌─────────────────────┐
│  Supabase Cloud DB  │
│  (single truth)     │
└─────────────────────┘
```

### Key Functions

**Loading Data:**
```javascript
// From any component
import * as db from '@/lib/db';

// Load with error handling
const tournament = await db.loadActiveTournament();
const players = await db.loadPlayers();
```

**Saving Data:**
```javascript
// Create new tournament
await db.createNewTournament({
  name: 'Spring Championship',
  size: 16,
  format: 'Single Elimination',
  bracket: generateBracket(...),
  is_active: true
});

// Update player stats
await db.updatePlayerStats(playerId, {
  trophies: 5,
  second_place: 2
});
```

## 📱 Pages & Features

### Home Page (`/`)
- Background image display
- Navigation to other sections
- Responsive design

### Bracket Page (`/bracket`)
- View current active tournament
- View bracket structure
- Export bracket as PDF
- Access tournament history
- **Data Source**: Supabase (db.loadActiveTournament)

### Players Page (`/players`)
- Player rankings by trophies
- Tournament editions history
- Player statistics (trophies, finals)
- **Data Source**: Supabase (db.loadPlayers)

### Contact Page (`/contact`)
- WhatsApp group link
- Easy access to community
- **Data Source**: Supabase settings (db.loadWhatsappLink)

### Admin Panel (`/admin?key=tournex2025`)
- Create tournaments
- Manage tournament bracket
- Add/edit/delete players
- Record match results
- Finish tournaments
- View history
- **Protected**: Query parameter auth (basic)

## 🔧 Configuration & Customization

### Theme Customization

Edit `app/globals.css` to customize colors:

```css
:root {
  --bg-primary: #1a1a1a;
  --bg-card: #2d2d2d;
  --text-primary: #ffffff;
  --gold: #FFD700;
  /* ... more variables */
}
```

### Tournament Settings

Modify admin settings in `/admin`:
- Tournament name
- WhatsApp group link
- Next tournament date (for countdown)
- Background image URL

## 🚨 Critical Fixes Applied

### LocalStorage Removal
- ✅ Removed all `getStorage()` and `setStorage()` calls
- ✅ Replaced with Supabase direct queries
- ✅ Fixed bracket page data loading
- ✅ Fixed home page background loading
- ✅ Fixed players page data loading
- ✅ Fixed countdown timer

### Supabase Query Fixes
- ✅ Changed `.single()` to `.limit(1).maybeSingle()` for optional data
- ✅ Prevents PGRST116 errors and loading freezes
- ✅ Ensures safe null handling

### Loading States
- ✅ Added proper loading indicators
- ✅ Added error handling
- ✅ Prevents infinite spinners
- ✅ Shows empty states appropriately

## 📊 Best Practices

### When to Use db.ts vs supabase.ts

- **Use db.ts** for components:
  - High-level business logic
  - Error handling included
  - Type-safe operations
  - Most common use case

- **Use supabase.ts** only when:
  - db.ts doesn't have needed function
  - Direct Supabase features needed
  - Advanced filtering required

### Adding New Features

1. Add database operation to `supabase.ts`
2. Create wrapper function in `db.ts`
3. Use in components via `import * as db from '@/lib/db'`
4. Always handle loading/error states

## 🐛 Troubleshooting

### "Missing Supabase environment variables"
- **Solution**: Ensure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are set
- Add to `.env.local` for local development
- Add to Vercel dashboard for production

### Data not loading
- **Check**: Is Supabase database created with correct schema?
- **Check**: Are environment variables correct?
- **Check**: Is internet connection working?
- Look at browser console for error messages

### Admin panel showing empty
- **Default password**: `tournex2025` (change in `/admin/page.tsx`)
- Use URL: `http://localhost:3000/admin?key=tournex2025`
- Check browser console for errors

### Bracket not displaying
- **Ensure**: Active tournament exists in Supabase
- **Check**: `tournaments.is_active = true`
- **Verify**: Bracket data is valid JSON

## 📈 Performance Tips

- Use `db.loadActiveTournament()` for single queries
- Use `db.loadHistoricalTournaments()` with `.order('created_at', { ascending: false })`
- Implement pagination for large player lists
- Cache non-critical data in React state

## 🔒 Security Notes

- Admin panel uses basic query parameter auth (upgrade for production)
- Supabase anon key is public (use Row Level Security for sensitive data)
- Never commit `.env.local` to git
- Use HTTPS in production

## 📝 Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes following the architecture
3. Test locally with Supabase
4. Push to GitHub: `git push origin feature/your-feature`
5. Create Pull Request
6. Deploy to Vercel after approval

## 📄 License

This project is private and owned by TOURNEX team.

---

**Last Updated**: May 2026
**Version**: 1.0.0
**Maintenance**: Keep Supabase schema and environment variables in sync across environments
