# TOURNEX Deployment Guide

Complete guide for deploying TOURNEX to Vercel and configuring the production environment.

## 📋 Pre-Deployment Checklist

- [ ] Supabase account created and configured
- [ ] Database schema initialized (see README.md)
- [ ] Environment variables documented
- [ ] GitHub repository connected
- [ ] Production domain ready (optional)

## 🚀 Step-by-Step Deployment

### Step 1: Prepare Supabase

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Region: Choose closest to your users
   - Database password: Save securely

2. **Initialize Database Schema**
   - In Supabase Dashboard → SQL Editor
   - Run the SQL from README.md Database Schema section
   - Verify all 4 tables are created:
     - `tournaments`
     - `players`
     - `settings`
     - `historical_tournaments`

3. **Get API Keys**
   - Go to Settings → API
   - Copy `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - Copy `Anon (Public)` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - Keep these safe, you'll need them for Vercel

### Step 2: Prepare GitHub (if using)

1. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/project07.git
   git branch -M main
   git push -u origin main
   ```

2. **Or: Clone existing repo**
   ```bash
   git clone https://github.com/Nacer2003/project07.git
   cd project07
   git remote set-url origin https://github.com/YOUR_USERNAME/project07.git
   git push -u origin main
   ```

### Step 3: Deploy to Vercel

#### Option A: Using Vercel Dashboard (Recommended)

1. **Go to [vercel.com](https://vercel.com) and sign in**

2. **Import Project**
   - Click "Add New" → "Project"
   - Connect GitHub account if needed
   - Select `Nacer2003/project07` repository
   - Click "Import"

3. **Configure Project**
   - **Project Name**: `tournex` (or your preference)
   - **Framework**: Next.js (auto-detected)
   - **Root Directory**: `.` (leave default)

4. **Add Environment Variables**
   - Click "Environment Variables"
   - Add each variable:
     ```
     NEXT_PUBLIC_SUPABASE_URL = https://your-project.supabase.co
     NEXT_PUBLIC_SUPABASE_ANON_KEY = your-anon-key-here
     ```
   - Click "Deploy"

5. **Wait for Build**
   - Build process will start automatically
   - Takes 2-5 minutes
   - Watch logs for any errors

#### Option B: Using Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel --prod
   ```

4. **Follow Prompts**
   - Connect to existing project or create new
   - Add environment variables when prompted
   - Confirm deployment

### Step 4: Configure Environment Variables in Vercel

1. **In Vercel Dashboard**
   - Navigate to your project
   - Go to Settings → Environment Variables

2. **Add Production Variables**
   ```
   NEXT_PUBLIC_SUPABASE_URL = https://xxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY = eyJhbGc...
   ```

3. **Apply to Production**
   - Select "Production" checkbox for each variable
   - Save and redeploy if needed

### Step 5: Test Production

1. **Access Your App**
   - Vercel will give you a URL: `https://tournex.vercel.app`
   - Visit the home page
   - Test all pages

2. **Test Admin Panel**
   ```
   https://tournex.vercel.app/admin?key=tournex2025
   ```

3. **Test Data Persistence**
   - Create tournament in admin
   - Refresh page → data still there?
   - Visit bracket page → loads correctly?

4. **Check Browser Console**
   - No error messages?
   - Environment variables loaded?

### Step 6: Custom Domain (Optional)

1. **In Vercel Dashboard**
   - Go to Settings → Domains
   - Add custom domain
   - Update DNS records with Vercel's info
   - Wait for SSL certificate (5-15 mins)

2. **Update Social Links**
   - Update any hardcoded URLs to new domain
   - Share new URL with users

## 🔄 Continuous Deployment

### Auto-Deploy on GitHub Push

Vercel automatically deploys when you push to `main`:

```bash
# Make changes locally
git add .
git commit -m "Add feature X"
git push origin main

# Vercel automatically builds and deploys
# Watch progress at: https://vercel.com/dashboard
```

### Preview Deployments

Each pull request gets automatic preview:
- Create PR on GitHub
- Vercel builds preview
- Test at preview URL
- Merge to deploy to production

## 🔐 Security Setup

### 1. Environment Variable Security

- **Never commit `.env.local`**
  ```bash
  # Add to .gitignore
  echo ".env.local" >> .gitignore
  git rm --cached .env.local
  ```

- **Use Vercel Dashboard for secrets**
  - ONLY set variables in Vercel UI
  - Never paste in code

### 2. Admin Password

Current: `tournex2025` (in `/admin/page.tsx`)

**Change for production:**
1. Edit `/admin/page.tsx`:
   ```javascript
   if (key === 'YOUR_NEW_PASSWORD_HERE') {
     setAuthorized(true);
   }
   ```
2. Commit and push
3. Keep password secure, don't share publicly

### 3. Database Security

For production, enable Row Level Security (RLS) in Supabase:

```sql
-- Enable RLS on tables
ALTER TABLE tournaments ENABLE ROW LEVEL SECURITY;
ALTER TABLE players ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE historical_tournaments ENABLE ROW LEVEL SECURITY;

-- Create allow-all policy for anon (development)
-- For production, create restrictive policies
CREATE POLICY "Allow all for public" ON tournaments
  FOR ALL USING (true);
```

## 📊 Monitoring & Logs

### View Vercel Logs

1. **In Vercel Dashboard**
   - Select project
   - Click "Deployments" tab
   - Find deployment
   - Click to view logs

2. **Check for Errors**
   - Build errors prevent deployment
   - Runtime errors show in "Deployments" → "Functions"
   - Check browser console for frontend errors

### Application Health

**Test endpoints:**
- `https://tournex.vercel.app/` → loads?
- `https://tournex.vercel.app/bracket` → shows tournament?
- `https://tournex.vercel.app/players` → shows players?
- `https://tournex.vercel.app/admin?key=tournex2025` → requires auth?

## 🐛 Troubleshooting Deployment

### "Build Failed"

**Check logs for:**
- Syntax errors in code
- Missing environment variables
- Unsupported Node.js syntax

**Solution:**
```bash
# Test locally first
pnpm build
pnpm start
```

### "Environment variables missing"

**Verify in Vercel:**
1. Settings → Environment Variables
2. Check both variables exist:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
3. Redeploy after adding

### "Database connection failed"

**Check:**
1. Are env vars correct?
2. Is Supabase project running?
3. Is network access allowed in Supabase?
4. Can you reach `https://your-project.supabase.co` directly?

### "500 errors on page load"

**Solutions:**
1. Check Vercel logs for server errors
2. Check browser console for client errors
3. Verify database schema exists
4. Verify data in Supabase tables

## 📈 Performance Optimization

### Image Optimization

- Vercel automatically optimizes images
- Use Next.js Image component (already in use)
- No extra configuration needed

### Database Query Optimization

```javascript
// Use `.limit()` for pagination
const { data } = await supabase
  .from('tournaments')
  .select('*')
  .limit(10);

// Use `.select()` to fetch specific columns
const { data } = await supabase
  .from('tournaments')
  .select('id, name, created_at') // faster than *
  .limit(100);
```

### Caching Headers

Vercel automatically sets optimal cache headers:
- Static: 1 year
- Dynamic: 0 seconds (revalidate on demand)

## 🔄 Rollback & Versioning

### Rollback to Previous Version

1. **In Vercel Dashboard**
   - Click "Deployments" tab
   - Find previous stable deployment
   - Click "..."
   - Select "Rollback"

2. **Or via GitHub**
   ```bash
   git revert <commit-hash>
   git push origin main
   ```

### Version Control

- Tag releases on GitHub:
  ```bash
  git tag -a v1.0.0 -m "Initial release"
  git push origin v1.0.0
  ```

## 📝 Post-Deployment Checklist

- [ ] All pages load without errors
- [ ] Admin panel authenticates correctly
- [ ] Tournament data persists
- [ ] Player rankings display correctly
- [ ] History saves and loads
- [ ] Environment variables are secure
- [ ] Custom domain works (if used)
- [ ] Mobile responsive on all pages
- [ ] Analytics working (Vercel Analytics)
- [ ] No console errors in production

## 🎯 Environment Variable Verification

**To verify env vars are loaded:**

1. Open browser DevTools (F12)
2. Go to Console tab
3. Type: `console.log(process.env.NEXT_PUBLIC_SUPABASE_URL)`
4. Should output your Supabase URL

If it shows `undefined`:
- Env vars not set in Vercel
- Restart build/deployment
- Clear browser cache

## 📞 Support & Help

- **Vercel Docs**: https://vercel.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **GitHub Issues**: https://github.com/Nacer2003/project07/issues

## 🎓 What Happens at Each Stage

### Development (Local `pnpm dev`)
- Code runs in Node.js on your machine
- Hot Module Replacement enabled
- Reads env vars from `.env.local`
- Database: Your Supabase project

### Production (Vercel)
- Code runs in Vercel Serverless Functions
- Optimized and minified
- Reads env vars from Vercel Dashboard
- Database: Same Supabase project (shared)
- CDN caches static files globally

### Database (Supabase - Same Everywhere)
- Single source of truth
- All environments read/write to same tables
- Real-time sync across environments
- Backups automatic

---

**Last Updated**: May 2026
**Version**: 1.0.0
