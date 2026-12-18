# jonathanfhyatt.com

## TODO: Circular Flow leaderboard setup (blocking)

The `/circular-flow/` page's leaderboard feature (highest income multiplier found, shared
across visitors) is designed but not yet implemented — it's blocked on a Supabase project that
only the site owner can create. See `.claude/plans/` conversation history for the full design;
short version, still to do:

1. Create a free Supabase project at [supabase.com](https://supabase.com).
2. Enable **Anonymous Sign-ins**: Authentication → Sign In / Providers → Anonymous Sign-ins.
3. Run `supabase/leaderboard.sql` (already in this repo) once, in that project's SQL Editor.
4. Get the **Project URL** and **`anon` public key** (Project Settings → API) and hand them to
   Claude — the anon key is safe to share/commit-adjacent, it's meant to ship in the public
   client bundle; Row Level Security (already in the SQL file) is what actually protects writes.
5. Once implemented, the same two values also need to be added as **GitHub Actions repo
   secrets** (Settings → Secrets and variables → Actions) and referenced in
   `.github/workflows/deploy.yml`'s build step — local `.env.local` alone only covers `npm run dev`/`build` run by hand, not the CI build that actually deploys the live site.

---

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
