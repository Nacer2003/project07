# TOURNEX Architecture & Technical Decisions

This document explains the architecture, design patterns, and key technical decisions that make TOURNEX a reliable production-ready tournament management system.

## 🎯 Core Architecture Principle

**Supabase is the Single Source of Truth**

All data flows through Supabase. There is:
- ❌ NO localStorage
- ❌ NO in-memory caching
- ❌ NO hybrid state systems
- ✅ ONE cloud database
- ✅ ONE API layer
- ✅ REAL-TIME sync across devices

## 🏗️ Architecture Layers

### Layer 1: Data Layer (`lib/supabase.ts`)

**Purpose**: Direct Supabase client and API operations

**Responsibilities**:
- Create Supabase client instance
- Execute raw Supabase queries
- Handle query-level errors
- Return raw data from database

**Key Pattern**: Use `.maybeSingle()` for optional queries
```javascript
// ✅ CORRECT: Handles no-data case safely
const { data, error } = await supabase
  .from('tournaments')
  .select('*')
  .eq('is_active', true)
  .limit(1)
  .maybeSingle(); // Returns null if no data

// ❌ WRONG: Crashes if no data exists
const { data, error } = await supabase
  .from('tournaments')
  .select('*')
  .eq('is_active', true)
  .single(); // Throws error (PGRST116)
```

**Functions**:
- `getTournaments()` - List all tournaments
- `getActiveTournament()` - Get active tournament (null-safe)
- `getPlayers()` - List all players
- `getSetting()` - Get single setting (null-safe)
- `createTournament()` - Create new tournament
- `updatePlayer()` - Update player stats

### Layer 2: Business Logic Layer (`lib/db.ts`)

**Purpose**: High-level database operations with error handling

**Responsibilities**:
- Business logic (e.g., "create tournament and deactivate others")
- Error handling and logging
- Type safety and validation
- Simplified API for components

**Key Pattern**: Wrapper functions with error handling
```javascript
export async function createNewTournament(tournament: Tournament): Promise<Tournament> {
  try {
    // Deactivate existing tournaments
    const tournaments = await getTournaments();
    for (const t of tournaments) {
      if (t.is_active) {
        await updateTournament(t.id, { is_active: false });
      }
    }

    // Create new tournament
    const created = await createTournament({
      ...tournament,
      is_active: true,
    });

    return created as Tournament;
  } catch (error) {
    console.error('Error creating tournament:', error);
    throw error;
  }
}
```

**Functions**: (All have error handling)
- `loadActiveTournament()` - Get current tournament (null-safe)
- `loadHistoricalTournaments()` - Get past tournaments (array-safe)
- `createNewTournament()` - Create and activate
- `updateCurrentTournament()` - Update active tournament
- `loadPlayers()` - Get all players
- `createNewPlayer()` - Create with validation
- `updatePlayerStats()` - Update wins/finals
- `loadSetting()` - Get setting with default

### Layer 3: Component/Page Layer

**Purpose**: User interface and interaction

**Responsibilities**:
- Render UI
- Handle user interactions
- Load data via `db.ts`
- Manage component state
- Display loading/error states

**Key Pattern**: Component with proper loading states
```javascript
'use client';

import * as db from '@/lib/db';

export default function BracketPage() {
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const data = await db.loadActiveTournament();
        setTournament(data);
      } catch (err) {
        setError('Failed to load tournament');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!tournament) return <div>No tournament</div>;

  return <div>{/* Render tournament */}</div>;
}
```

## 🔄 Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                    React Component                          │
│  - Manages UI state                                         │
│  - Handles user interactions                                │
│  - Displays loading/error states                            │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ await db.loadActiveTournament()
                      │
┌─────────────────────▼───────────────────────────────────────┐
│              lib/db.ts (Business Logic)                     │
│  - Error handling                                           │
│  - Validation                                               │
│  - Complex operations (e.g., deactivate old tournament)     │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ await getActiveTournament()
                      │
┌─────────────────────▼───────────────────────────────────────┐
│           lib/supabase.ts (API Client)                      │
│  - Supabase query: .select('*').eq('is_active', true)       │
│  - Error logging                                            │
│  - Raw Supabase operations                                  │
└─────────────────────┬───────────────────────────────────────┘
                      │
                      │ SELECT * FROM tournaments WHERE is_active = true
                      │
┌─────────────────────▼───────────────────────────────────────┐
│              Supabase Cloud Database                        │
│  (Single Source of Truth)                                   │
└─────────────────────────────────────────────────────────────┘

Returns: Tournament | null
Updates in real-time across all sessions
```

## 🚀 Critical Design Decisions

### Decision 1: Supabase Over Custom Backend

**Why Supabase?**
- Serverless: No infrastructure to manage
- Real-time: Built-in WebSocket support
- Scalable: Auto-scales with usage
- Secure: Row Level Security (RLS) available
- PostgreSQL: Powerful, reliable database

**Alternatives Considered**:
- Firebase: Expensive at scale, less flexible
- Custom Node.js API: Requires server, more maintenance
- MongoDB: Less structured, not ideal for tournaments

### Decision 2: No localStorage, Cloud-First

**Why?**
- ✅ Data available on any device
- ✅ Real-time sync with other users
- ✅ Automatic backups
- ✅ No stale data issues
- ✅ Perfect for multi-device access

**Previous Problem**:
- Old code synced localStorage → Supabase
- Could lose data if sync failed
- Inconsistent between browser tabs
- No backup if browser cleared storage

**Solution**:
- Supabase is ONLY source of truth
- Load data on component mount
- No caching layer
- Perfect consistency

### Decision 3: Layered Architecture (supabase.ts → db.ts → components)

**Benefits**:
- **Separation of Concerns**: Each layer has one job
- **Reusability**: Use same functions across components
- **Testability**: Can test each layer independently
- **Maintainability**: Changes in one layer don't affect others
- **Error Handling**: Consistent error handling across app

**Without Layers** (❌ Bad):
```javascript
// Every component does this
const { data, error } = await supabase
  .from('tournaments')
  .select('*')
  .eq('is_active', true)
  .limit(1)
  .maybeSingle();

// Duplicated error handling in 10 components
// If query changes, update 10 files
// Hard to test
```

**With Layers** (✅ Good):
```javascript
// db.ts defines once
export async function loadActiveTournament() {
  try {
    return await getActiveTournament();
  } catch (error) {
    console.error('Error:', error);
    return null;
  }
}

// Component uses it
const tournament = await db.loadActiveTournament();
```

### Decision 4: Type Safety with TypeScript

**Types in `lib/db.ts`**:
```javascript
export interface Tournament {
  id: string;
  name: string;
  size: 8 | 16 | 32 | 64 | 128 | 256;
  format: 'Single Elimination' | 'Double Elimination' | 'Round Robin';
  bracket: Match[];
  is_active: boolean;
}

export interface Player {
  id: string;
  name: string;
  trophies: number;
  second_place: number;
}
```

**Benefits**:
- IDE autocomplete works
- Catch errors at compile time
- Documentation built-in
- Refactoring safer

### Decision 5: Query Safety Pattern

**Always use `.maybeSingle()` for optional data**:
```javascript
// ✅ Good: Safe if query returns 0 rows
export async function getActiveTournament() {
  const { data, error } = await supabase
    .from('tournaments')
    .select('*')
    .eq('is_active', true)
    .limit(1)
    .maybeSingle(); // Returns null if not found
  
  return data || null;
}

// ❌ Bad: Errors if query returns 0 rows (PGRST116)
export async function getActiveTournament() {
  const { data, error } = await supabase
    .from('tournaments')
    .select('*')
    .eq('is_active', true)
    .single(); // Throws error if not found
  
  return data;
}
```

## 🔐 Security Architecture

### Authentication Flow

Currently uses **query parameter authentication** (basic):
```javascript
// In /admin/page.tsx
const key = searchParams.get('key');
if (key === 'tournex2025') {
  setAuthorized(true);
}
```

**For Production**, upgrade to:

**Option 1: Supabase Auth**
```javascript
import { useAuth } from '@supabase/auth-helpers-react';

const { user } = useAuth();
if (!user) redirect('/login');
```

**Option 2: NextAuth + Supabase**
```javascript
import { getServerSession } from 'next-auth';

const session = await getServerSession();
if (!session) return redirect('/login');
```

### Data Security

**Row Level Security (RLS)** in Supabase:
```sql
-- Allow anonymous users to read all tournaments
CREATE POLICY "Public Read" ON tournaments
  FOR SELECT USING (true);

-- Only authenticated users can modify
CREATE POLICY "Auth Only Write" ON tournaments
  FOR UPDATE USING (auth.role() = 'authenticated');
```

## 🧪 Testing Strategy

### Unit Tests (Not yet implemented)

Test individual functions:
```javascript
describe('db.loadActiveTournament', () => {
  it('returns null if no tournament exists', async () => {
    const result = await db.loadActiveTournament();
    expect(result).toBeNull();
  });

  it('returns tournament if is_active = true', async () => {
    // Setup test data
    const result = await db.loadActiveTournament();
    expect(result?.name).toBe('Test Tournament');
  });
});
```

### Integration Tests (Not yet implemented)

Test full data flow:
```javascript
describe('Tournament Creation Flow', () => {
  it('creates tournament and deactivates previous', async () => {
    // Create first tournament
    const t1 = await db.createNewTournament({...});
    let active = await db.loadActiveTournament();
    expect(active?.id).toBe(t1.id);

    // Create second tournament
    const t2 = await db.createNewTournament({...});
    active = await db.loadActiveTournament();
    expect(active?.id).toBe(t2.id); // t1 should be deactivated
  });
});
```

## 🚀 Performance Considerations

### Query Optimization

**Use selective queries**:
```javascript
// ✅ Good: Only fetch needed columns
const { data } = await supabase
  .from('tournaments')
  .select('id, name, created_at') // 3 columns
  .limit(10);

// ❌ Bad: Fetch all columns
const { data } = await supabase
  .from('tournaments')
  .select('*') // All columns, might have large JSONB
  .limit(10);
```

### Caching Strategy

**Current (Cloud-First)**:
- No local caching
- Load on demand
- Always fresh data

**Future Optimization** (if needed):
```javascript
import useSWR from 'swr';

export function usePlayers() {
  const { data, error } = useSWR('players', () => db.loadPlayers(), {
    revalidateOnFocus: false,
    dedupingInterval: 60000, // Cache 1 minute
  });

  return { players: data || [], loading: !data, error };
}
```

## 🔄 Handling Concurrent Updates

**Scenario**: Two users update tournament bracket simultaneously

**How Supabase Handles It**:
1. User A updates match result
2. User B updates different match
3. Both write to cloud
4. Supabase uses MVCC (Multi-Version Concurrency Control)
5. No data loss, both changes preserved

**Best Practice**:
```javascript
// Use PATCH (merge) instead of PUT (replace)
await supabase
  .from('tournaments')
  .update({ bracket: newBracket }) // Only update changed field
  .eq('id', id);

// Not:
// await supabase.from('tournaments').update(fullTournament)
// Could overwrite other changes
```

## 📊 Database Schema Design

### Normalized Structure

```
Tournaments
├── id (UUID)
├── name (TEXT)
├── bracket (JSONB) ← Stores match structure
├── is_active (BOOLEAN)
└── created_at (TIMESTAMP)

Players
├── id (UUID)
├── name (TEXT UNIQUE)
├── trophies (INTEGER)
└── second_place (INTEGER)

Settings
├── key (TEXT UNIQUE)
└── value (JSONB)

Historical_Tournaments
├── tournament_id (UUID)
├── name (TEXT)
└── bracket (JSONB)
```

**Why JSONB for bracket?**
- Flexible structure (can vary by format)
- Easy updates without normalization
- Fast queries with `@>` operator
- Perfect for complex nested data

## 🎯 Future Improvements

### Short Term (1-2 sprints)
- [ ] Implement proper auth (Supabase Auth or NextAuth)
- [ ] Add RLS policies
- [ ] Add rate limiting
- [ ] Add input validation

### Medium Term (2-4 sprints)
- [ ] Real-time updates with Supabase Realtime
- [ ] WebSocket support for live bracket updates
- [ ] Notification system
- [ ] API documentation (OpenAPI)

### Long Term (4+ sprints)
- [ ] Mobile app (React Native)
- [ ] Chat system for tournament coordination
- [ ] Payment system for tournament fees
- [ ] Streaming integration
- [ ] Machine learning for predictions

## 📚 Resources

- [Supabase Docs](https://supabase.com/docs)
- [Next.js Docs](https://nextjs.org/docs)
- [React Best Practices](https://react.dev)
- [PostgreSQL Docs](https://www.postgresql.org/docs)

---

**Last Updated**: May 2026
**Version**: 1.0.0
**Architecture Review**: Required if making large changes to data layer
