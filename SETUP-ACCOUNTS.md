# Turning on "Sign in with Google" (one-time setup, free)

You do these steps yourself in your browser. Never paste the keys or secrets into a chat. They go only into
Supabase, Google and Netlify. About 20 minutes.

## 1. Make a free Supabase project
1. Go to **supabase.com** → **Start your project** → sign up (signing up with GitHub is easiest).
2. Click **New project**. Name: `ski-trip-kit`. Make up a database password and save it in your password manager
   (you won't need it for the site). Region: **East US** (or the one closest to you). Plan: **Free**.
3. Wait a minute while it builds.

## 2. Make the table that holds saved trips
1. In the left menu, open **SQL Editor** → **New query**.
2. Paste everything in the box below, then click **Run**. It should say "Success. No rows returned".

```sql
create table if not exists public.trip_data (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.trip_data enable row level security;
grant select, insert, update, delete on public.trip_data to authenticated;
create policy "read own trips"   on public.trip_data for select to authenticated using (auth.uid() = user_id);
create policy "add own trips"    on public.trip_data for insert to authenticated with check (auth.uid() = user_id);
create policy "change own trips" on public.trip_data for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own trips" on public.trip_data for delete to authenticated using (auth.uid() = user_id);
```

The "own" rules mean each person can only ever see and change their own saved trips.

## 3. Give the site the two public settings (in Netlify)
1. In Supabase: **Project Settings** (gear icon) → **API Keys** (or **API**). Copy the **Project URL**
   (looks like `https://abcd1234.supabase.co`) and the **anon public** key (or the **publishable** key).
   Do NOT use the **service_role** / **secret** key. The site refuses it anyway.
2. In Netlify: your site → **Project configuration → Environment variables → Add a variable**:
   - `SUPABASE_URL` = the Project URL
   - `SUPABASE_ANON_KEY` = the anon public (or publishable) key

## 4. Make the Google sign-in (Google Cloud, free)
1. In Supabase: **Authentication → Sign In / Providers → Google**. Copy the **Callback URL** shown there
   (like `https://abcd1234.supabase.co/auth/v1/callback`). Keep this tab open.
2. Go to **console.cloud.google.com** and sign in with your Google account. At the top, **Select a project →
   New project**, name it `Ski Trip Kit`, **Create**, then select it.
3. Search for **Google Auth Platform** and open it → **Get started**:
   - App name: `Ski Trip Kit`, support email: yours → Next
   - Audience: **External** → Next
   - Contact email: yours → Next → agree → **Create**
4. **Branding**: add the app logo (`images/icon-512.png` from the site folder) and, under **Authorized domains**,
   add `skitripkit.com` and your Supabase domain (like `abcd1234.supabase.co`). Save.
5. **Audience** → **Publish app** → Confirm (so anyone can sign in, not only test users).
6. **Clients → Create client**:
   - Application type: **Web application**, name: `Ski Trip Kit`
   - Authorized JavaScript origins: `https://skitripkit.com`
   - Authorized redirect URIs: the Supabase **Callback URL** from step 4.1
   - **Create**. Copy the **Client ID** and **Client secret**.
7. Back in Supabase's Google page: turn **Enable Sign in with Google** on, paste the Client ID and Client secret,
   **Save**.

## 5. Tell Supabase where your site is
In Supabase: **Authentication → URL Configuration**:
- **Site URL**: `https://skitripkit.com`
- **Redirect URLs → Add URL**: `https://skitripkit.com/**` and `https://skitripsmadeeasy.netlify.app/**`

## 6. Push the site in GitHub Desktop
Once it's live, click **Sign in** at the top of skitripkit.com → **Continue with Google**.

### Good to know
- On skitripkit.com the site uses Google's own sign-in button, so Google's window names skitripkit.com. This needs
  `https://skitripkit.com` under **Authorized JavaScript origins** in the Google client (step 4.6). On other addresses
  it falls back to the old way, which says "to continue to abcd1234.supabase.co".
- Free Supabase projects pause if nobody uses the site for a week. If that happens, open supabase.com and click
  **Restore project**. Regular visitors keep it awake.
- To see who signed up: Supabase → **Authentication → Users**.
