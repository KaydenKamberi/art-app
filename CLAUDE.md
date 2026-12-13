# Sketch Practice — notes for AI builders

A single-user, personal drawing practice app for Kayden. Fun pet project: keep it simple.

## Rules

- One user only. No microservices, background workers or heavy state management.
- Build one checkpoint at a time, in order. Each ends with something testable.
- Don't add features outside the PRD without asking Kayden first.
- API keys stay server-side (environment variables), never in browser code.
- Every screen needs loading, empty and error states.
- Phone screens must work one-handed; test the journal on a real phone.
- Streak days use the America/Los_Angeles time zone and each sketch's drawing_date, not its upload time.

## Style

Cozy paper sketchbook. Light mode = cream paper (`--paper`), dark mode = charcoal toned paper. Headings in Caveat, body in Nunito. Hand-drawn wobbly borders (`--wobble`), washi-tape strips on photos and cards, stroke icons as inline SVG, no emoji. Streak flame tiers: graphite outline (1–6 days), orange (7–29), red (30–99), purple (100–364), gold (365+). Celebrations at milestones use pencil-shaving bursts. Tokens live in `src/app/globals.css`.

## Stack

Next.js App Router + TypeScript on Vercel Hobby. Supabase (Auth with public sign-up disabled, Postgres with Row Level Security, private storage bucket with signed URLs). Unsplash API for reference photos (Pexels paused new API keys), with a cached batch per session and a small curated fallback set. Tutorials are a hand-picked list of YouTube video IDs.

## Status

All 16 checkpoints are built. Easy edits:
- Tutorials: `src/lib/tutorials.ts` (YouTube IDs)
- Daily prompts: `src/lib/prompts.ts`
- Gesture photo categories: `src/lib/references.ts`
- Gross mode (switch in More, saved per device in the `sketch-mode` cookie): tokens at the bottom of `src/app/globals.css`, gross prompts in `src/lib/prompts.ts` (GROSS_PROMPTS), feature studies in `src/lib/features.ts`, face photo searches in `src/lib/references.ts` (FACE_CATEGORIES). Streak flame and celebrations are identical in both modes.
- Database setup for a new Supabase project: run `supabase/migrations/0001`, `0002`, `0003` in order.

Testing approach used so far: Playwright against a local fake Supabase + fake Unsplash (no network to either from the build sandbox), SQL checked on PGlite with no automatic grants (like new Supabase projects).

## Checkpoints

1. Hello world live — blank app deployed to Vercel, opens on computer and phone.
2. Database connected — Supabase linked, sketches table created.
3. Private login — Supabase Auth, one account, sign-up off, RLS on.
4. Basic photo upload — pick or take a photo on the phone, saved in the private bucket.
5. Better uploads — preview, crop/rotate, compression, thumbnails, progress, cleanup on failure.
6. Journal details — tags, time spent, note, drawing date; edit and delete.
7. Journal grid — newest-first thumbnails, tag filters, empty state.
8. Streak tracker — current, best, calendar of drawing days (LA time).
9. Gesture timer — poses × time per pose, end-timestamp timer, pause and skip, placeholder images.
10. Unsplash references — search categories, cached, skip/refresh, fallback set, photographer credit.
11. Reference favorites — save poses with attribution.
12. Tutorials — curated videos, "Open on YouTube" links, "What is gesture drawing?" panel.
13. Daily prompt — one rotating prompt a day on the home screen.
14. Block-in portrait practice — reference, four-step checklist, optional timers, tutorial.
15. Polish — loading/error states, phone navigation, add-to-home-screen (PWA), full phone test.
16. Backup export — journal data as JSON and photos as a ZIP. Also add an orphan sweep: delete bucket files with no matching sketches row (uploads interrupted by lost signal can leave them).
