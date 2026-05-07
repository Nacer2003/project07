# TOURNEX Quick Start Guide

**TL;DR** - Get TOURNEX running in 5 minutes locally, or deployed in 15 minutes.

## ⚡ Local Development (5 min)

### Prerequisites
- Node.js 18+
- pnpm (or npm)
- Supabase account with configured database

### Steps

1. **Set environment variables**
   ```bash
   # Create .env.local in project root
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

2. **Install & run**
   ```bash
   pnpm install
   pnpm dev
   ```

3. **Open browser**
   ```
   http://localhost:3000                          # Home
   http://localhost:3000/bracket                  # Bracket
   http://localhost:3000/players                  # Rankings
   http://localhost:3000/admin?key=tournex2025   # Admin Panel
   ```

Done! 🎉

---

## 🚀 Deploy to Vercel (15 min)

### Prerequisites
- GitHub account with repo pushed
- Supabase project configured
- Vercel account

### Steps

1. **Set up Supabase**
   - Create Supabase project
   - Run database schema (see README.md)
   - Get API keys

2. **Push to GitHub**
   ```bash
   git add .
   git commit -m "Ready for deployment"
   git push origin main
   ```

3. **Deploy to Vercel**
   - Go to vercel.com
   - Click "Add New" → "Project"
   - Select GitHub repo
   - Click "Import"

4. **Add Environment Variables**
   - In Vercel: Settings → Environment Variables
   - Add:
     ```
     NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
     ```
   - Click "Deploy"

5. **Done!**
   - Your app is live at `https://tournex.vercel.app`

---

## 🗄️ Database Setup

### Quick SQL
```sql
-- Run in Supabase SQL Editor

-- Tournaments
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

-- Players
CREATE TABLE players (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  trophies INTEGER DEFAULT 0,
  second_place INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Settings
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

Copy → Paste into Supabase SQL Editor → Run

---

## 📝 Environment Variables

### v0 (Local)
Create file: `.env.local`
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

### Vercel (Production)
Dashboard → Project → Settings → Environment Variables
```
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
```

---

## 🛠️ Common Commands

```bash
# Local development
pnpm dev              # Start dev server (http://localhost:3000)

# Production
pnpm build            # Build for production
pnpm start            # Run production server

# Quality
pnpm lint             # Check code
```

---

## 📱 Pages Guide

| Page | URL | Purpose |
|------|-----|---------|
| Home | `/` | Background & navigation |
| Bracket | `/bracket` | View tournament bracket |
| Players | `/players` | Player rankings |
| Contact | `/contact` | WhatsApp group link |
| Admin | `/admin?key=tournex2025` | Create/manage tournament |

---

## 🔑 Admin Panel

**URL**: `http://localhost:3000/admin?key=tournex2025`  
**Password**: `tournex2025`

**Features**:
- Settings (WhatsApp link)
- Configure tournament
- View results
- Manage players
- Finish tournament
- View history

⚠️ **Change password for production!** (Edit `/admin/page.tsx`)

---

## 🐛 Troubleshooting

### "Missing Supabase variables"
```bash
# Check .env.local exists
cat .env.local

# Should show:
# NEXT_PUBLIC_SUPABASE_URL=...
# NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

### "Can't access database"
1. ✅ Check Supabase tables exist (run SQL above)
2. ✅ Check API keys are correct
3. ✅ Check internet connection

### "App shows loading forever"
1. ✅ Check browser console (F12)
2. ✅ Reload page
3. ✅ Check Supabase project is running

### "Deployment failed"
1. ✅ Push to GitHub: `git push origin main`
2. ✅ Wait for Vercel build (watch deployment page)
3. ✅ Check build logs for errors
4. ✅ Set env vars in Vercel dashboard

---

## 📚 Full Documentation

| Document | For | Length |
|----------|-----|--------|
| README.md | Getting started & overview | 470 lines |
| DEPLOYMENT.md | Vercel deployment guide | 404 lines |
| ARCHITECTURE.md | Technical design | 531 lines |
| DOCS_INDEX.md | Navigation & index | 424 lines |

**Start with README.md for complete info**

---

## ✨ What You Can Do

- ✅ Create tournaments (8-256 players)
- ✅ View brackets in real-time
- ✅ Track player statistics
- ✅ Export brackets as PDF
- ✅ Dark/light theme
- ✅ Mobile responsive
- ✅ Share WhatsApp group link

---

## 🚀 Next Steps

1. **Local**: Set up `.env.local` → `pnpm dev`
2. **Test**: Visit all pages in browser
3. **Deploy**: Push to GitHub → Vercel auto-deploys
4. **Secure**: Change admin password
5. **Monitor**: Check Vercel logs

---

## 💬 Need Help?

- **Setup**: README.md → Troubleshooting
- **Deployment**: DEPLOYMENT.md → Troubleshooting
- **Code**: ARCHITECTURE.md
- **Fixes**: FIXES_APPLIED.md

---

**Version**: 1.0.0  
**Last Updated**: May 2026  
**Status**: ✅ Production Ready
