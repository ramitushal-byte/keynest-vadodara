# KeyNest – Vadodara Real Estate Portal

## Supabase setup

1. Open the KeyNest Supabase project and go to **SQL Editor**.
2. Run the complete SQL in `supabase/schema.sql`. This creates the public inventory tables and read-only public policies for approved, active listings and projects.
3. In GitHub, open **Settings → Secrets and variables → Actions → New repository secret** and add:
   - `VITE_SUPABASE_URL`: the project URL from Supabase Project Settings → API.
   - `VITE_SUPABASE_ANON_KEY`: the public anon/publishable key from Supabase Project Settings → API.
4. Re-run the **Deploy KeyNest to GitHub Pages** workflow (Actions tab → workflow → Run workflow).

Only the public anon/publishable key is used in the browser. Never add the Supabase service-role key to GitHub Pages, frontend code, or a VITE_ variable.

## Inventory rules

- Public pages read only rows with `approval_status = 'approved'` and `is_active = true`.
- New records default to pending approval.
- No real listings or locality prices are seeded. Add only owner/broker/developer-authorized records after checking their details.
- Market-rate summaries should be shown only after enough comparable, current records exist; do not treat asking prices as verified market values.
