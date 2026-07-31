# RapidWrench — Phone-Only Mechanic App (Prototype)

A working prototype for a service that connects customers to a mechanic shop
entirely by phone — no in-person visit required.

**Flow:** Customer submits a request → AI reads the description and writes a
triage summary for the mechanic → job appears in the shop dashboard → mechanic
sends a quote and moves the job through stages → customer tracks progress by
job code.

**Pages**
- `/` — Request form (name, phone, vehicle info, problem description, optional photo)
- `/intake/:jobCode` — AI-assisted intake summary shown right after submitting
- `/status` — Status tracker (customer looks up their job by code)
- `/admin` — Mechanic/shop dashboard (list jobs, send quotes, update stage, add notes)

**Stack:** React + Vite (frontend), Supabase (database + photo storage), a
Vercel serverless function for the AI summary (calls the Claude API), GitHub
for version control, Vercel for hosting.

Everything below assumes no prior setup — follow it top to bottom.

---

## 1. Install Node.js (skip if already installed)

Download the LTS installer from https://nodejs.org and run it. Confirm it worked:

```
node -v
npm -v
```

## 2. Install project dependencies

From inside this folder:

```
npm install
```

## 3. Set up Supabase (the database)

1. Go to https://supabase.com → sign up / log in → **New project**.
2. Pick a name and a database password (save the password somewhere — you likely won't need it again for this project, but Supabase asks).
3. Once the project finishes provisioning, go to **SQL Editor → New query**, paste in the entire contents of `supabase/schema.sql` (in this folder), and click **Run**. This creates the `jobs` table and the photo storage bucket.
4. Go to **Storage** in the left sidebar and confirm a bucket called `job-photos` exists and is marked **Public**. If the SQL step didn't create it (some plans restrict storage SQL), click **New bucket**, name it `job-photos`, and toggle **Public bucket** on.
5. Go to **Settings → API**. Copy:
   - **Project URL** → this is `VITE_SUPABASE_URL`
   - **anon public** key → this is `VITE_SUPABASE_ANON_KEY`

## 4. Set up your local environment file

```
cp .env.example .env
```

Open `.env` and paste in the two Supabase values from step 3. You can leave
`VITE_ADMIN_PIN` as-is or change it — it's a simple lock on the `/admin` page,
not real authentication. Leave `ANTHROPIC_API_KEY` blank for now — it's only
used once deployed to Vercel (step 6), not for local dev, unless you also want
AI summaries to work locally (see note in step 6).

## 5. Run it locally

```
npm run dev
```

Open the URL it prints (usually `http://localhost:5173`). The request form,
status tracker, and admin view will all work against your real Supabase
database. The AI summary step will fail quietly in local dev unless you also
run a local serverless function — that's expected; it works once deployed to
Vercel (next steps).

## 6. Push to GitHub

1. Go to https://github.com → **New repository** (e.g. `mechanic-app`). Don't initialize it with a README (this folder already has one).
2. Back in this folder:

```
git init
git add .
git commit -m "Initial mechanic app prototype"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/mechanic-app.git
git push -u origin main
```

`.env` is already excluded via `.gitignore`, so your real keys won't get
pushed — only `.env.example` (with placeholder values) goes up.

## 7. Deploy to Vercel (hosting)

1. Go to https://vercel.com → sign up / log in (you can sign in with your new GitHub account, which also connects them automatically).
2. **Add New → Project**, select the `mechanic-app` GitHub repo.
3. Vercel auto-detects it as a Vite project — leave the build settings as default.
4. Before clicking Deploy, open **Environment Variables** and add:
   - `VITE_SUPABASE_URL` → same value as your `.env`
   - `VITE_SUPABASE_ANON_KEY` → same value as your `.env`
   - `VITE_ADMIN_PIN` → same value as your `.env`
   - `ANTHROPIC_API_KEY` → your Anthropic API key (get one at https://console.anthropic.com → API Keys). This one is server-only and powers the AI intake summary — it's never exposed to the browser.
5. Click **Deploy**. Vercel gives you a live `.vercel.app` URL when it finishes — that's the link you can share with the client.

Any time you `git push` to `main` after this, Vercel redeploys automatically.

## 8. Try the full flow

1. Open your Vercel URL and submit a request on `/`.
2. You'll land on the AI intake summary page — it should show a short triage
   note within a few seconds.
3. Copy the job code shown, go to `/status`, and look it up.
4. Go to `/admin`, enter your PIN, open the job, add a quote and notes, and
   move it through stages. Refresh `/status` with the job code to see the
   tracker update.

---

## Notes on scope (prototype, not production)

- No real payment processing is wired up — quotes are just a number field the mechanic fills in.
- No real phone/SMS integration (e.g. Twilio) — the "we'll text you" copy describes the intended real-world flow, not a live feature yet.
- The `/admin` PIN is a basic deterrent, not real authentication — anyone with the PIN sees all jobs. Fine for a trial/demo; would need real auth (e.g. Supabase Auth) before handling real customer data long-term.
- Row-level security on the `jobs` table is currently wide open (anyone with the public anon key can read/write) to match the no-login customer flow — tighten this if the app moves toward production.
