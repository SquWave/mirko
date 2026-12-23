# Mirko

**Live site:** https://squwave.github.io/mirko/
**Made by:** Muhammed Eymen Ertorun

## Idea

Mirko is a gamified personal growth and life-tracking journal for university students. Instead of juggling separate apps for money, habits, and studying, students grow a single meerkat companion through three core stats — **Finans (Wealth)**, **Sağlık (Health)**, and **Bilgi (Knowledge)** — that feed into an overall level, a daily streak, and a 16-badge collection across four categories. Underneath the playful surface, it is a genuinely useful browser-based tool with real budgeting, habit tracking, and focus utilities, all saved locally with no sign-up or backend required.

It is designed for university students who want to manage their money, physical health, and learning habits in one approachable place and stay motivated through visible daily progress. First-time visitors are greeted by a one-time welcome modal with a waving Mirko, where they can either explore a realistic student demo dataset (Level 4, 880 XP, 6-day streak — one small action away from Level 5 and a badge unlock) or start fresh at Level 1. The entire interface also supports instant **Turkish / English (`TR / EN`)** switching — including all budget categories, badges, and preloaded demo records.

## Signature interaction

**Mirko the Meerkat Companion.** On the main **Bugün** (`#hub`) screen, Mirko sits on a warm `#FFFDF7` card stage with a neo-brutalist speech bubble, and its pose and reactions reflect the user's real progress:

- **Finans (Wealth):** grows when the user logs transactions (`+20 XP`), checks their daily budget (`+25 XP`, once per day), or contributes at least `50 ₺` to a savings goal (`+30 XP`, capped at 100%).
- **Sağlık (Health):** grows when the user logs water toward their customizable daily goal (`+20 XP`), sleep (`+25 XP`), exercise, or nutrition (`+30 XP`).
- **Bilgi (Knowledge):** grows when the user completes a focus (Pomodoro) session (`+35 XP`) or logs reading, studying, language practice, skills, or research (`+25 XP`).

Every action swaps Mirko to the matching pose (`mirko-wealth`, `mirko-health`, `mirko-knowledge`) with a GSAP bounce, floating `+XP` feedback, and animated stat bars, then returns to `mirko-idle`. Level ups and badge unlocks switch Mirko to `mirko-levelup`, trigger `canvas-confetti`, and show a toast notification. When activity or streak is zero, Mirko shows a gentle `mirko-tired` state with a localized nudge. Three balanced quick actions on **Bugün** (`Bütçe Kontrolü`, `+250 ml Su`, `Odak Başlat` — one per stat) let a visitor see Mirko react within the first 10 seconds while keeping XP fair.

**Interactive Companion, Welcome Modal & Easter Eggs.** Clicking or tapping Mirko on **Bugün** plays a gentle GSAP hop and cycles through live, context-aware dialogue based on the user's current level, water goal, streak, stat balance, and next badge (with zero free XP so progression stays fair). Three lightweight Easter eggs reward curiosity: clicking Mirko seven times quickly triggers a tickle reaction with confetti and a three-note chime, typing `mirko` anywhere outside a text input reveals a creator signature toast, and visiting between `00:00` and `05:00` unlocks a late-night wellness reminder. A one-time welcome modal featuring `mirko-wave.webp` introduces the app on first visit (and can be reopened anytime from the `?` button in the navbar), and a `TR / EN` toggle translates the entire app live without resetting user data.

Mirko is a motivating visual anchor, not a replacement for real tracking. All GSAP transitions, progress bars, confetti bursts, and chart animations respect `prefers-reduced-motion: reduce` and fall back to static state updates.

All five screens use hash-based routing (`#hub`, `#wealth`, `#health`, `#knowledge`, `#profile`):
- **Bugün (Today):** dynamic localized date heading, clickable Mirko stage with live speech bubble, overall level & XP card, streak & badge cards, 3 balanced quick actions, 3 stat bars, and a `Son Aktiviteler` feed synced on delete via `sourceId`.
- **Finans:** budgeting dashboard, accounts, transfers, credit card statements, spending analytics, and savings goals (`Birikim Hedefleri`).
- **Sağlık:** customizable daily water goal (`1.000`–`5.000 ml`), preset and manual decimal sleep log (`0.5` hour steps), category-specific activity log (`Egzersiz` with quick chips & duration vs. `Beslenme` with meal selector), and a 7-day bar chart.
- **Bilgi:** persistent Pomodoro timer (keeps running across tab switches) with presets (`25 dk Odak`, `15 dk Hızlı`, `5 dk Mola`), custom duration (`5–120 dk`), Web Audio completion chime with mute toggle, automatic XP & logging at `00:00`, 5-category learning log, and a 7-day learning chart.
- **Profil:** level & XP summary card, 3-stat life-balance radar chart, 30-day streak calendar, and filterable 16-badge showcase (`Kilometre Taşı`, `İstikrar`, `Keşif`, `Özel`).

## Visual language

**Neo-brutalism meets a personal growth journal.** Warm cream surfaces, bold accent colors, thick `#202020` borders, offset hard shadows (`4px 4px 0px #202020`), crisp typography, and journal-style cards and logs, paired with expressive meerkat illustrations. The interface uses no emojis; all icons come from Lucide React.

| Role | Color |
| --- | --- |
| Warm cream background | `#F8F4E8` |
| Card surface (and Mirko's stage) | `#FFFDF7` |
| Lime green (Finans accent, positive progress) | `#B8F36B` |
| Coral (Sağlık accent, streak & expense highlights) | `#FF8B70` |
| Yellow (Bilgi accent, brand & XP highlights) | `#FFD65A` |
| Near black (outlines, text, borders, hard shadows) | `#202020` |

**Fonts:** `Space Grotesk` (weights 500, 600, 700, with `tabular-nums`) for headings, stats, and numeric counters, and `Inter` (weights 400, 500, 600, 700) for body copy, journal entries, and UI labels. Both are loaded from Google Fonts with the `latin-ext` subset so Turkish characters (`ç, ğ, ı, İ, ö, ş, ü`) render cleanly.

**Images:** Eight original illustrations of the same meerkat character, generated with **Gemini** and exported as trimmed transparent WebP files in `public/assets/`: `logo.webp`, `mirko-idle.webp`, `mirko-wave.webp`, `mirko-wealth.webp`, `mirko-health.webp`, `mirko-knowledge.webp`, `mirko-levelup.webp`, and `mirko-tired.webp`. I generated `mirko-idle` first and used it as the character reference for the other seven so the character stays consistent across poses.

Style used for the images: bold neo-brutalist flat 2D vector illustration, thick uniform near-black outlines (`#202020`), clean flat colors with minimal cel shading, and a solid flat warm cream background (`#F8F4E8`), with no text.

Example prompt (for `mirko-idle`):

```text
A cute, friendly, gender-neutral cartoon meerkat mascot standing upright on two legs in a curious, welcoming pose, facing slightly toward the viewer with a gentle smile and expressive dark eyes. Simplified adorable meerkat markings: warm golden-tan fur, lighter cream belly, soft dark brown ear tips and subtle eye patches, small paws relaxed and open. Style: bold neo-brutalist flat 2D vector illustration, thick uniform near-black outlines (#202020), clean flat colors with minimal crisp cel shading, and a simple solid dark oval ground shadow directly beneath its feet. Centered full-body character with generous empty margin on all four sides, 1:1 square composition. Solid completely flat warm cream background (#F8F4E8) with no gradient, no texture, no props, no extra objects, no text, no letters, and no watermark.
```

## Technologies

**Framework and build tools**

- **React (`^19.2.0`) & React DOM:** component-based UI, hooks, and application state (including the RPG and `TR / EN` Language contexts).
- **Vite (`^7.2.4`):** development server and static production build, configured with `base: '/mirko/'` for GitHub Pages.
- **Tailwind CSS (`^3.4.17`):** neo-brutalist design tokens (colors, borders, hard shadows, responsive grid).

**Libraries and browser APIs**

- **GSAP (`^3.15.1`):** Mirko's pose transitions, bounce/jump reactions, floating `+XP` feedback, progress bar animations, and toast entrances.
- **canvas-confetti (`^1.9.4`):** celebration bursts on level up, badge unlock, and Easter eggs (disabled under `prefers-reduced-motion: reduce`).
- **Recharts (`^3.5.1`):** financial area, donut, and analytics charts, weekly health and learning bar charts, and the 3-stat life-balance radar chart.
- **Lucide React (`^0.554.0`):** consistent line icons across navigation, forms, quick actions, and all 16 badges.
- **Web Audio API (built-in browser API):** synthesizes a gentle two-tone chime (`E5 → A5`) when a Pomodoro session finishes and a cheerful three-note chime (`C5 → E5 → G5`) for Easter eggs, with no external audio files or libraries.

All data is stored locally in the browser with `localStorage` under `mirko_*` keys (`mirko_lang`, `mirko_welcome_seen`, `mirko_transactions`, `mirko_accounts`, `mirko_categories`, `mirko_savings_goals`, `mirko_health_data`, `mirko_knowledge_data`, `mirko_rpg_stats`, `mirko_rpg_streak`, `mirko_rpg_activities`, `mirko_rpg_badges`, etc.). There is no backend, database, or login. The site deploys automatically to GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`).

## How I worked with AI

- **Tools:** Gemini for the meerkat illustrations and an art-director visual critique, Antigravity for writing and refactoring the code, ChatGPT for the initial `PROJECT.md`, and Grok Bot as a technical/design guide that reviewed each step on the live site and prepared prompts.
- **Process:** I wrote `PROJECT.md` and `AGENTS.md` first, then built Mirko in five incremental steps (core engine & navigation, Bugün & mascot, Finans, Sağlık & Bilgi, Profil & badges). After each step — and again after a dedicated visual critique and UX polish pass — I verified the live GitHub Pages site on desktop and mobile.
- **Best prompts:** 

```text
Read AGENTS.md and PROJECT.md first. Let's implement ONLY Step 2: Hub (Bugün) screen with the live Mirko mascot stage, GSAP animations, confetti, toast notifications, logo integration, and small Step 1 polish fixes.

- Language & constraints: Keep ALL user-facing UI text, toast notifications, mascot speech/status lines, and Quick Action labels in natural Turkish with zero emojis (use Lucide React icons). Do NOT modify `src/data/defaultCategories.js` and do NOT add a confirmation modal to the "Sıfırla" button.
- Install `gsap` and `canvas-confetti` if they are not already in `package.json`.
- Logo & Favicon:
  - Replace the yellow "M" square in the top navigation bar with `${import.meta.env.BASE_URL}assets/logo.webp` (cleanly framed in the neo-brutalist style) and update `index.html` to use `./assets/logo.webp` as the favicon.
- Interactive Mirko Mascot Stage on Hub (`Bugün`):
  - Place Mirko inside a dedicated neo-brutalist mascot stage card with a `#FFFDF7` (white/cream) surface — NEVER directly on a yellow background, so Mirko's warm beige fur keeps strong contrast.
  - Load all mascot poses using `${import.meta.env.BASE_URL}assets/...`: `mirko-idle.webp`, `mirko-wealth.webp`, `mirko-health.webp`, `mirko-knowledge.webp`, `mirko-levelup.webp`, `mirko-tired.webp`.
  - Pose logic: show `mirko-idle.webp` by default; show `mirko-tired.webp` when there is no recent activity / streak is 0 (such as right after a reset) with a gentle Turkish nudge message.
  - On Quick Actions (`+250 ml Su`, `Egzersiz Ekle`, `Odak Başlat` / `Hızlı Çalışma`, `Gelir / Gider Ekle` or `Bütçe Kontrolü`), temporarily swap Mirko to the matching pose (`mirko-health.webp`, `mirko-knowledge.webp`, `mirko-wealth.webp`) with a snappy GSAP bounce/transition and floating `+XP` feedback near the mascot, then smoothly return to `mirko-idle.webp` after ~2.5 seconds.
  - On Level Up or Badge unlock: swap Mirko to `mirko-levelup.webp` with a celebratory GSAP jump, trigger `canvas-confetti`, and display a clean neo-brutalist Turkish toast notification showing the new level and/or unlocked badge name(s).
  - Accessibility: Strictly respect `prefers-reduced-motion: reduce` — check `window.matchMedia('(prefers-reduced-motion: reduce)').matches` before running GSAP animations or `canvas-confetti`; when reduced motion is enabled, skip motion and confetti and perform clean instant state/pose updates and toast notifications instead.
- Step 1 Polish Fixes:
  - Fix the Turkish dative suffix in `"Seviye X’e ... XP kaldı"` so it conjugates properly for every number (e.g., `2’ye`, `3’e`, `4’e`, `5’e`, `6’ya`, `7’ye`, `8’e`, `9’a`, `10’a`, etc.).
  - Fix the next-badge hint after a reset so it highlights `"İlk Adım"` instead of `"Kampüs Efsanesi"` (don't let starting at Level 1 outrank 0%-progress starter badges).
  - Scope the `"Gece Çalışkanı"` badge check to `Knowledge` (`Bilgi`) actions at/after 22:00 rather than any action like logging water.
  - Improve the mobile badge card layout so the `"Sıradaki: ..."` text is readable without cutting off early (`Yük…`), and make the `"Son Aktiviteler"` header count match what is displayed (e.g., `"Son 8 / 12 kayıt"` or show a clean toggle).
- Do not build the full Sağlık, Bilgi, or Profil screens yet. Verify everything works on both desktop and mobile and passes `npm run build` cleanly.
```

```text
Make ONLY these two small UI polish fixes — do not change any other logic, data, or screens:

1. **Profil → 3’lü Yaşam Dengesi Radar Chart:** Fix the overlap between the top "Finans" label and the "400" scale tick on `PolarRadiusAxis`. Hide the numeric radius axis ticks (`tick={false}` and `axisLine={false}` on `PolarRadiusAxis`, since the exact XP numbers are already displayed below the chart) and give the Radar chart enough `outerRadius` padding so "Finans", "Sağlık", and "Bilgi" are completely clear on both desktop and mobile.
2. **Sağlık → Su Takibi Card (Desktop):** Remove the large vertical empty gap between the 8-glass indicator (`0 / 8 bardak`) and the `+250 ml` / `+500 ml` buttons when today's water log is empty. Keep the `+250 ml` / `+500 ml` buttons sitting directly below the 8-glass row (remove `justify-between` / `mt-auto` pushing them to the bottom), and either align the card naturally (`lg:self-start`) or show a compact "Bugün henüz su kaydı yok." empty-state box below the buttons so there is no awkward blank space.

Verify `npm run lint` and `npm run build` both pass with 0 errors.
```

```text
Fix orphaned entries in "Son Aktiviteler" (recent activities on `#hub`) across ALL modules (Finans, Sağlık, Bilgi) when a user deletes a previously logged record:

1. **Link activity entries to their source records:**
   - Add an optional `sourceId` (matching the created item's unique `id`) to every activity log entry created in the RPG state when a user logs an item in any module:
     - **Sağlık:** water entries (`su`), sleep logs (`uyku`), exercise logs (`egzersiz`)
     - **Finans:** income/expense transactions, savings goals
     - **Bilgi:** focus sessions, reading/course logs, study notes
   - Ensure the `#hub` quick action `+250 ml Su` also uses the same `sourceId` as the water log entry it creates in Sağlık so deleting that water entry on Sağlık removes its activity too.

2. **Clean up on delete across every module:**
   - Add a helper in the RPG context/store (e.g. `removeActivityBySourceId(sourceId)`) and call it inside **every** delete handler across Finans, Sağlık, and Bilgi.
   - When called, remove the matching entry from `Son Aktiviteler` (`activityLog`) and also subtract the XP originally awarded by that entry from the corresponding stat XP and total XP (clamped safely at `>= 0`, recalculating levels cleanly so users cannot farm XP via add → delete → add). Keep already-unlocked badges intact.

3. **Keep `Demo Yükle` and `Sıfırla` clean:**
   - Make sure pre-seeded demo items in `Demo Yükle` that appear in both a module list and `Son Aktiviteler` share matching `sourceId`s as well, so deleting a demo sleep/water/transaction record also cleans it from `Son Aktiviteler`.

Audit every delete action across the codebase so none are missed, then run `npm run lint` and `npm run build` with 0 errors.
```

- **The most important design change from the first version to the last, and why:** Reworking the **Bugün** hero and quick-actions layout after a visual critique. The first version had large vertical dead space in the yellow level card, redundant badges (`GÜNLÜK MERKEZ`, duplicate `Sv. 5`, `Finansa Git`), and four saturated quick-action buttons with two Health actions. Removing the dead space, turning Mirko's caption into a speech bubble, switching to clean white cards with stat-colored icon squares, and balancing quick actions to one per stat (`Finans`, `Sağlık`, `Bilgi`) made the entire screen fit above the fold and feel cohesive.
- **Something the AI got wrong and I corrected:** When I logged a sleep or water entry in **Sağlık** and then deleted it, the deleted record remained as an orphan entry in **Son Aktiviteler** on **Bugün** and kept its XP. Similarly, the Pomodoro timer had a manual `Oturumu Tamamla` button that let users farm XP without running the timer, and `Bütçe Kontrolü` could be clicked repeatedly in the same day. I caught these while testing the live app and had every module entry linked to `Son Aktiviteler` via a shared `sourceId` so deleting a record also removes its activity and rolls back its XP, replaced the manual Pomodoro button with automatic completion at `00:00`, and added daily/goal XP caps.
- **A suggestion I did not accept:** When equalizing card heights in the two-column **Finans** overview grid, the AI suggested simply stretching the shorter `Harcama Dağılımı` card vertically to match `Hızlı İşlem & Son Kayıtlar`. Instead of leaving awkward empty space inside the card, I chose to redesign its internal layout — placing a larger, centered donut chart on top and a clean two-column category legend underneath — so the card fills its height naturally and the chart is much easier to read.

## Challenges

- **Keeping data and XP fair and in sync:** linking every module entry to `Son Aktiviteler` via `sourceId` so deleting a record cleans up both the activity feed and its XP, and closing XP-farming loopholes (daily budget cap, customizable water-goal XP cap, minimum `50 ₺` savings XP threshold, and auto-completing Pomodoro sessions instead of a manual complete button).
- **Visual hierarchy and card alignment:** eliminating dead vertical space on **Bugün**, redesigning the **Sağlık** form around category-specific fields (exercise vs. meals), and equalizing card heights across **Finans**, **Sağlık**, **Bilgi**, and **Profil** on both desktop and mobile.

## Sources and licences

| Item | Source | Licence |
| --- | --- | --- |
| React, React DOM | https://react.dev | MIT |
| Vite | https://vite.dev | MIT |
| Tailwind CSS | https://tailwindcss.com | MIT |
| Recharts | https://recharts.org | MIT |
| GSAP | https://gsap.com | GSAP Standard "no charge" licence |
| canvas-confetti | https://github.com/catdad/canvas-confetti | ISC |
| Lucide React | https://lucide.dev | ISC |
| Space Grotesk | Google Fonts | SIL Open Font License 1.1 |
| Inter | Google Fonts | SIL Open Font License 1.1 |
| Meerkat illustrations and logo | Generated by me with Gemini | Original work |
| Pomodoro & Easter egg chimes | Synthesized in code with the browser Web Audio API | Original code (no external files) |
| 3D models | None used | — |