# SORT — Real Backend Setup Guide

This version of SORT has real authentication, a real database, and a real marketplace — signups, offers, applications, and SORT Score all actually save and persist. Follow these steps in order to connect it.

---

## Step 1 — Create your free Supabase project

1. Go to **supabase.com** and sign up (free, no card required)
2. Click **New Project**
3. Give it a name — e.g. `sort-production`
4. Set a database password (save this somewhere — you likely won't need it day-to-day, but keep it safe)
5. Choose the region closest to your users (e.g. one of the EU or Asia regions tends to be fastest for Nigeria — avoid US West if you have a choice)
6. Click **Create new project** and wait about 2 minutes while it provisions

## Step 2 — Run the database schema

1. In your new Supabase project, click **SQL Editor** in the left sidebar
2. Click **New query**
3. Open the file `supabase/schema.sql` from this project folder
4. Copy the **entire contents** and paste into the SQL Editor
5. Click **Run** (bottom right)
6. You should see "Success. No rows returned" — that means all your tables, security policies, and the auto-profile-creation trigger are now live

If you see any red error text instead, stop and send me the exact error — don't try to re-run it blindly, since some errors mean a table partially created.

## Step 3 — Get your API keys

1. In Supabase, click **Settings** (gear icon, bottom of sidebar) → **API**
2. You'll see two values you need:
   - **Project URL** — looks like `https://abcdefgh.supabase.co`
   - **anon public key** — a long string starting with `eyJ...`

## Step 4 — Connect them to your project

1. In this project folder, find the file `.env.local.example`
2. Make a copy of it and rename the copy to exactly `.env.local`
3. Open `.env.local` and paste in your real values:

```
NEXT_PUBLIC_SUPABASE_URL=https://abcdefgh.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...your-real-key-here
```

4. Save the file

**Important:** `.env.local` is already excluded from git (check `.gitignore`) — it should never be pushed to GitHub, since it's specific to your local testing. Vercel needs its own copy of these same values — see Step 6.

## Step 5 — Test it locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`, click **Create your account**, sign up with a real email. Then go to your Supabase dashboard → **Table Editor** → **profiles** — you should see your new user appear there instantly. That confirms the whole chain is working: signup → auth → database.

Try posting an offer from one account, then sign up a second test account and apply to it — watch both appear correctly in **Table Editor** under `offers` and `applications`.

## Step 6 — Deploy to Vercel with real credentials

When you push this to GitHub and import it to Vercel (same process as your other projects):

1. During the Vercel import step, before clicking Deploy, look for **Environment Variables**
2. Add both:
   - `NEXT_PUBLIC_SUPABASE_URL` → your real Supabase URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` → your real anon key
3. Click **Deploy**

If you've already deployed once and need to add these after the fact: **Vercel Project → Settings → Environment Variables** → add both → then go to **Deployments** → click the three dots on the latest one → **Redeploy**.

## Step 7 — Lock down email confirmation (recommended before real users)

By default, Supabase requires email confirmation before someone can log in. For early testing this is fine to leave on. Before a real public launch, decide:

- **Keep email confirmation ON** (Supabase → Authentication → Providers → Email) — more secure, slightly more friction for new signups
- **Turn it OFF** for faster testing with friends — not recommended once strangers start signing up

---

## What's real now vs. what's still ahead

**Real and working:**
- Signup, login, logout — actual accounts, actual sessions
- Posting offers — saved permanently to the database
- Applying to offers — saved, with status tracking
- Accept / reject / mark complete — actually updates the database
- SORT Score — increases automatically when an offer owner marks an exchange complete

**Not yet built (be honest with early users about this):**
- Email/WhatsApp notifications when someone applies or gets accepted
- Payment or escrow handling for any cash component of an exchange
- Dispute resolution flow
- Profile pages showing someone's full exchange history publicly
- File/portfolio uploads on applications

This is a real, working two-sided marketplace MVP — not a demo. Treat the "not yet built" list as your actual roadmap for what to layer on next, based on what real early users ask for first.
