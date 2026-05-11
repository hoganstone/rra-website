# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev        # Start dev server at http://localhost:3000
npm run build      # Build for production (Nitro + Vercel preset)
npm run preview    # Preview production build locally
npm run generate   # Static site generation
```

No test framework is configured. No linter is configured beyond TypeScript.

## Architecture

**Nuxt 3 (Vue 3)** single-page website for 資源再生協會 (RRA), a Taiwanese sustainability NGO. Deployed to Vercel via `nitro: { preset: 'vercel' }`.

### Key integrations
- **Supabase** (`@nuxtjs/supabase`): PostgreSQL database + auth. Anon key is public; `NUXT_SUPABASE_SERVICE_KEY` (service role) is server-only for admin API routes.
- **i18n** (`@nuxtjs/i18n`): 3 locales — `zh-TW` (default), `en`, `ja`. Locale files in `locales/`. Strategy is `no_prefix` (no locale in URL). All user-facing text must be added to all three locale files.
- **Tailwind CSS + shadcn/ui**: shadcn components live in `components/ui/`, generated with no prefix.

### Page structure
- **`/`** — Single-page public site; each "section" is a separate component in `components/` (e.g. `HeroSection.vue`, `AboutSection.vue`).
- **`/admin/*`** — Protected admin backend. Uses `layouts/admin.vue`. Route protection via `middleware/admin.ts` (checks `useSupabaseUser()`).

### Admin permission system
`composables/useAdminPermission.ts` defines role-based access control. Roles (`admin`, `editor`, `viewer`) are stored in `user.user_metadata.role`. Permissions per feature are configurable in Supabase and fetched from `/api/admin/role-permissions`. Default permissions are defined in `DEFAULT_PERMISSIONS`. Use `can(feature, action)` in admin components to gate UI.

### Server API routes (`server/api/`)
- Public: `contact.post.ts`, `join.post.ts`, content GET endpoints (`about-content`, `action-content`, `impact-content`, `pillars-content`, `sdg-settings`)
- Admin (require auth): `admin/contacts.get.ts`, `admin/members.get.ts`, `admin/stats.get.ts`, `admin/articles/*`, `admin/users/*`, content PUT endpoints, `admin/role-permissions.get/put.ts`
- Admin routes validate the Supabase session server-side using the service key.

### Database
Schema is in `supabase/schema.sql`. Main tables: `contacts`, `members`, `articles`. RLS policies are defined in the schema — if reads fail, check RLS.

## Environment variables

| Variable | Purpose |
|----------|---------|
| `SUPABASE_URL` / `NUXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `SUPABASE_KEY` / `NUXT_PUBLIC_SUPABASE_KEY` | Supabase anon key (public) |
| `NUXT_SUPABASE_SERVICE_KEY` | Supabase service role key (server-only, for admin routes) |
| `SITE_URL` | Canonical site URL |

The nuxt.config.ts has hardcoded fallback values for the public Supabase URL/key — these are the actual project credentials, not placeholders.
