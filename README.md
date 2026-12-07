# BMW / MOTION

A redesigned, responsive, independent BMW enthusiast website featuring real photography, a cinematic carousel, blur/glass effects, scroll reveals, model catalog, individual model pages, comparison, heritage timeline, engineering content, and a local saved-model garage.

The expanded catalog covers 44 representative BMW vehicles: numbered series 1–8, BMW X, BMW M, BMW i, Z Series, and selected historical icons. It is not a registry of every trim and market variant. The language switcher supports English, Simplified Chinese, Russian, Kazakh, Kyrgyz, Korean, Japanese, German, French, Spanish, Ukrainian, and Polish. Model names retain their BMW nomenclature.

## Architecture

- **GitHub Pages:** `frontend/` (vanilla HTML/CSS/JavaScript and locally stored licensed photographs).
- **Supabase:** public read-only REST API backed by PostgreSQL. Model records and historical milestones live in `bmw_models` and `bmw_milestones`. RLS enables public read access only; no service role or secret key is exposed. Local JSON is an offline fallback.
- **Navigation:** hash-based pages work on a GitHub Pages project URL without server rewrites.

## Deploy

1. Apply all SQL migration files under `supabase/migrations/` in order to a Supabase project.
2. Set the GitHub Actions repository variables `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` (public publishable/anon key only). Do not use a service-role or secret key. Alternatively, set them in `frontend/config.js`.
3. Enable GitHub Pages using the GitHub Actions source in the repository settings.
4. Push to `main`, or manually run **Deploy BMW Motion** from Actions. The deployed website will display `Live Supabase database` in its footer when the database responds.

## Local

```sh
npm test
npm start
```

Open `http://localhost:3000`. No dependencies are required. The offline catalog is usable without Supabase; the status clearly distinguishes it from a live database.

## Sources

Real photos are downloaded from Wikimedia Commons, credited to the original photographers in the Sources & photo credits page. Each photo is licensed under its respective CC BY-SA license. The images are unaltered except for Wikimedia's resized copies and CSS presentation. Company history is based on the official BMW Group history website. Information varies by market and model year. This site is not affiliated with BMW AG.
