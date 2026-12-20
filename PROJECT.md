# PROJECT.md

## Idea

Mirko is a gamified personal growth and life-tracking journal for university students. Instead of juggling separate apps for money, habits, and studying, students grow a single meerkat companion through three core stats — **Wealth**, **Health**, and **Knowledge** — that feed into an overall level, daily streak, and badge collection. Underneath the playful surface, it is a genuinely useful browser-based tool with real budgeting, habit tracking, and focus utilities, all saved locally with no sign-up required.

## Who it is for

University students who want to manage their money, physical health, and learning habits in one approachable place and stay motivated through visible daily progress.

## Feeling

Playful clarity, momentum, and control.

The application should feel like an energetic personal journal rather than a strict productivity spreadsheet. Every small daily action — drinking water, logging a workout, finishing a focus block, or recording an expense — should immediately reward the user and visibly move Mirko forward.

## Signature interaction

**Mirko the Meerkat Companion:** An interactive mascot on the main Hub whose state, animations, and level reflect the user's real progress across three core stats:

- **Wealth (Finance & Savings):** Grows when the user logs transactions, stays disciplined with spending, or contributes to savings goals.
- **Health (Physical Wellness):** Grows when the user logs water intake, sleep, exercise, walking, or healthy nutrition.
- **Knowledge (Mental Growth):** Grows when the user completes focus/Pomodoro sessions or logs reading, studying, language practice, skills, or research.
- **Overall Level & Reactions:** All three stats feed into Mirko's Overall Level. Every action triggers a reactive mascot pose/animation, floating `+XP` feedback, and celebratory confetti + toast notifications on Level Up or Badge unlock. Low recent activity displays a gentle tired/nudge state.

Mirko is a motivating visual anchor, not a replacement for real tracking. All animations respect `prefers-reduced-motion: reduce` by falling back to clean static state updates without motion or confetti.

## Sections

1. **Hub (Today):** Live Mirko mascot stage, Overall Level and XP bar, three stat progress bars (Wealth, Health, Knowledge), active daily Streak counter, recent activity feed, and one-click Quick Actions (+250 ml Water, Log Workout, Start Focus, Add Income/Expense) so visitors experience Mirko reacting within the first 10 seconds.
2. **Wealth:** Built on the existing budgeting core — monthly income and expenses, multiple accounts, transfers, credit card statements, spending analytics, plus a **Savings Goals** card that awards Wealth XP.
3. **Health:** Daily **Water** counter (+250 ml quick actions), **Sleep** hours logger, a unified **Activity & Habit** log (exercise, walking, healthy nutrition), and a weekly health trend chart.
4. **Knowledge:** Built-in **Pomodoro / Focus Timer** (awards Knowledge XP on completion), a unified **Learning Log** (books and pages read, study sessions, languages, new skills, research), and a weekly learning chart.
5. **Profile & Achievements:** 3-stat life balance **Radar chart**, 30-day **Streak calendar**, 4-category **Badge showcase** (Milestone, Consistency, Discovery, Special — 12 to 16 badges), and a one-click **Reset Demo Data** button.

## Other interactions

- Open directly into a rich student demo dataset (preloaded at a 6-day streak and one action away from a Level Up and badge unlock) with no login wall.
- Add, edit, delete, categorize, and filter Wealth transactions; manage multiple accounts, transfers, credit card statements, and savings goals.
- Log daily water, sleep, and tagged Health activities (exercise, walking, nutrition) with minimal friction.
- Run a Pomodoro/focus timer and log tagged Knowledge sessions (reading pages, studying, language learning, skills, research).
- Automatically calculate stat XP, overall level, daily streak, and badge unlocks in real time with visual toast notifications.
- Persist all user data in `localStorage` under `mirko_*` keys, with a one-click reset to demo data.
- Full mobile responsiveness and `prefers-reduced-motion: reduce` accessibility support.

## Visual language

**Neo-brutalism meets a personal growth journal.**

- Warm cream background with bold accent colors.
- Thick black borders and offset hard shadows.
- Bold typography, strong visual hierarchy, and colorful highlights.
- Journal/agenda-inspired cards, progress bars, and activity logs.
- Clean, readable charts and straightforward navigation.
- Expressive meerkat mascot illustrations contrasting with the structured dashboard.

Suggested palette:

- Warm Cream: `#F8F4E8`
- Card Surface: `#FFFDF7`
- Lime Green: `#B8F36B`
- Coral: `#FF8B70`
- Yellow: `#FFD65A`
- Near Black: `#202020`

## Images to make

All visuals are original AI-generated illustrations in one cohesive neo-brutalist comic style, exported as trimmed transparent WebP assets:

- **Application logo (`logo.webp`):** A distinctive meerkat icon used in navigation and favicon.
- **Idle mascot (`mirko-idle.webp`):** Default alert, friendly standing meerkat pose.
- **Wealth mascot (`mirko-wealth.webp`):** Meerkat reacting to financial progress / savings.
- **Health mascot (`mirko-health.webp`):** Energetic / muscular meerkat pose for exercise and wellness.
- **Knowledge mascot (`mirko-knowledge.webp`):** Meerkat with glasses and a book for studying and learning.
- **Level-up mascot (`mirko-levelup.webp`):** Jumping celebration pose for leveling up and unlocking badges.
- **Tired mascot (`mirko-tired.webp`):** Low-energy / sleepy nudge pose when activity is low (also reusable for empty states).

No pre-rendered videos are necessary. All mascot reactions and transitions are implemented dynamically in code.

## Technologies

- **React:** Component-based architecture, reusable UI elements, and application state management.
- **Vite:** Fast development server and static production bundler configured for GitHub Pages (`base: '/mirko/'`).
- **Tailwind CSS:** Consistent styling and rapid implementation of the neo-brutalist design system.
- **GSAP:** Animation library for Mirko's pose/expression transitions, bounce reactions, floating `+XP` feedback, and progress bar animations (respecting `prefers-reduced-motion: reduce`).
- **canvas-confetti:** Lightweight celebration bursts for Level Up and Badge unlock moments (disabled under reduced motion).
- **Recharts:** Responsive financial, weekly habit, and 3-stat balance Radar visualizations.
- **Lucide React:** Consistent icons throughout the application.

Data starts from a realistic preloaded student demo dataset and persists all user changes in `localStorage`. No backend, authentication, or database is required.

## Build plan

Each step is a separate implementation prompt built on top of the existing rebranded `mirko` codebase (which already includes the neo-brutalist design system and core budgeting views). Complete them in order.

**Step 1 — Core RPG engine, demo data, and 5-screen navigation**

"Keep the existing neo-brutalist design system and budgeting code intact. Refactor the top-level navigation to support 5 routes: Hub (default), Wealth, Health, Knowledge, and Profile. Build a central `localStorage`-backed RPG store (`mirko_*` keys) that tracks Wealth XP, Health XP, Knowledge XP, Overall Level, daily Streak, recent activity feed, and 16 badges across 4 categories (Milestone, Consistency, Discovery, Special). Preload a realistic university student demo dataset starting at a 6-day streak and one action away from leveling up and unlocking a badge."

**Step 2 — Hub screen and Mirko mascot interaction**

"Build the Hub (Today) screen as the main landing view. Feature the interactive Mirko mascot stage using the meerkat assets in `public/assets/`, Overall Level and XP bar, three stat bars (Wealth, Health, Knowledge), active Streak counter, recent activity feed, and one-click Quick Actions (+250 ml Water, Log Workout, Start Focus, Add Income/Expense). Use GSAP for mascot reactions, pose swaps, and floating `+XP` feedback, plus `canvas-confetti` and toast notifications for Level Up and Badge unlocks. Respect `prefers-reduced-motion: reduce` by disabling animations and confetti."

**Step 3 — Wealth integration and Savings Goals**

"Integrate the existing budgeting views (overview, wallet/accounts, transactions, credit card statements, and spending analytics) cleanly under the Wealth section. Connect transaction creation and savings contributions directly to the central RPG store so financial actions award Wealth XP, update the streak, and trigger badge checks. Add a Savings Goals card where users can create goals and add savings toward them. The smallest working version must now support the live Hub with Mirko reactions, Quick Actions, XP/leveling, and full Wealth tracking."

**Step 4 — Health and Knowledge modules**

"Implement the Health and Knowledge screens using the exact neo-brutalist design system. In Health, build a quick +250 ml Water counter with a daily goal, a Sleep hours logger, a unified Activity & Habit log (exercise, walking, healthy nutrition), and a weekly Recharts summary chart. In Knowledge, build a working Pomodoro/Focus timer (with start/pause/reset and XP reward on completion), a unified Learning Log (books/pages, study, language, skills, research), and a weekly Recharts chart. Wire every action in both modules to the RPG store for XP, streak updates, and badge unlocks."

**Step 5 — Profile & Achievements, responsive polish, and GitHub Pages verification**

"Build the Profile & Achievements screen with a 3-stat Recharts Radar chart, a 30-day Streak calendar, the 4-category Badge showcase (showing unlocked vs locked states with clear criteria), and a 'Reset Demo Data' button. Refine mobile responsiveness across all 5 screens, verify empty states, integrate the final logo and favicon, verify `prefers-reduced-motion: reduce` and `localStorage` persistence, and confirm `npm run build` succeeds cleanly with `base: '/mirko/'` for GitHub Pages."

## Later

Features and improvements that should not delay the initial release:

- Monthly category budget limits and overspending alerts.
- Backend, database, and user authentication.
- Cloud synchronization across devices.
- Unlockable mascot outfits, accessories, and custom room themes.
- Sound effects pack with mute toggle.
- Friend leaderboards and shared study/habit challenges.
- Recurring transactions, habit reminders, and push notifications.
- Data export/import (CSV, JSON, PDF).
- Wearable or third-party health app integrations.

**Core principle: Finish a cohesive, responsive, and genuinely usable 3-pillar Mirko experience before expanding its functionality.**
