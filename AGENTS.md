# AGENTS.md

## Project

Mirko is a gamified personal growth and life-tracking journal for university students that pairs an interactive meerkat companion with real Wealth, Health, and Knowledge tracking. All data starts from a preloaded student demo dataset and persists locally in the browser under `mirko_*` `localStorage` keys with no sign-up or backend required.

## Style

- Follow a neo-brutalist personal growth journal aesthetic with warm cream surfaces, bold accent colors, thick near-black borders, and offset hard shadows.
- Use bold typography, strong visual hierarchy, and colorful highlights so levels, XP, streaks, balances, and daily habits are scannable at a glance.
- Structure activity logs, transactions, and learning entries like a clean journal or agenda rather than dense spreadsheets.
- Keep charts clean and readable with straightforward navigation across Hub, Wealth, Health, Knowledge, and Profile.
- Pair structured dashboard cards with expressive meerkat mascot illustrations whose poses and feedback react to real progress across Wealth, Health, and Knowledge.
- Prioritize playful clarity, momentum, control, and simplicity in every screen and interaction.

## Colors

- **Near Black:** `#202020` (mascot outlines, primary text, thick borders, and offset hard shadows)
- **Yellow:** `#FFD65A` (Mirko's golden book, coin, and brand/highlight accent)
- **Lime Green:** `#B8F36B` (banknotes, dumbbells, bookmark, and positive progress/Wealth accent)
- **Coral:** `#FF8B70` (workout headband, Health accent, and energetic/expense highlights)

## Fonts

- **Space Grotesk** (Google Fonts, `latin-ext` subset with full Turkish character support: `ç, ğ, ı, İ, ö, ş, ü`) for headings, stats, and key figures.
- **Inter** (Google Fonts, `latin-ext` subset with full Turkish character support: `ç, ğ, ı, İ, ö, ş, ü`) for body copy, journal entries, and UI labels.

## Technologies

- **React** — Component-based UI architecture, reusable components, and application state management.
- **Vite** — Fast development server and static production bundler configured for GitHub Pages (`base: '/mirko/'`).
- **Tailwind CSS** — Styling and consistent implementation of the neo-brutalist design system.
- **GSAP** — Animations for Mirko's pose transitions, bounce reactions, floating `+XP` feedback, and progress bar updates (respecting `prefers-reduced-motion: reduce`).
- **canvas-confetti** — Lightweight celebration bursts for Level Up and Badge unlock moments (disabled under reduced motion).
- **Recharts** — Responsive financial, weekly habit/learning, and 3-stat life balance Radar visualizations.
- **Lucide React** — Consistent iconography across the application.

## Don'ts

- Do not use emojis anywhere in the UI, labels, categories, or copy; use Lucide React icons instead.
- Do not use stock photos or external image URLs.
- Only use the local image files inside the `public/assets` folder (`logo.webp`, `mirko-idle.webp`, `mirko-wealth.webp`, `mirko-health.webp`, `mirko-knowledge.webp`, `mirko-levelup.webp`, `mirko-tired.webp`); do not add unapproved images or pre-rendered videos.
- Do not add a backend, database, user authentication, or sign-up flow; persist all user data in `localStorage` under `mirko_*` keys.
- Do not hide or replace real tracking data with decorative visuals.

## On every change

- Do not change anything that was not explicitly asked for.
- Make sure every page, card, chart, and interactive control looks right and works cleanly on a phone screen as well as desktop.
- Respect `prefers-reduced-motion: reduce` by disabling animations, transitions, and confetti for people who choose reduced motion.
- All user-facing UI labels, copy, badges, and demo data must be in natural Turkish; keep code identifiers and localStorage keys in English.
