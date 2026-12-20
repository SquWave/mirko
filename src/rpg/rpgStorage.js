import { RPG_STORAGE_KEYS, RPG_STORE_VERSION } from './rpgConfig';
import {
  calculateCurrentStreak,
  calculateBestStreak,
  createDemoRpgState,
  toLocalDateKey,
} from './rpgDemoData';

/**
 * Safely read and parse JSON from localStorage.
 * @template T
 * @param {string} key
 * @param {T} fallback
 * @returns {T}
 */
const readJson = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return fallback;
  }
};

/**
 * Safely serialize and store JSON into localStorage.
 * @param {string} key
 * @param {unknown} value
 */
const writeJson = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error writing ${key} to localStorage:`, error);
  }
};

/**
 * Check if the RPG store has already been seeded/initialized in localStorage.
 * @returns {boolean}
 */
export const hasSeededRpgStore = () => {
  const meta = readJson(RPG_STORAGE_KEYS.meta, null);
  return Boolean(meta && meta.seeded === true);
};

/**
 * Persist the full RPG state across individual mirko_* localStorage keys.
 * @param {{
 *   stats: import('./rpgConfig').RpgStats,
 *   streak: import('./rpgConfig').RpgStreak,
 *   activities: import('./rpgConfig').RpgActivity[],
 *   badges: import('./rpgConfig').UnlockedBadgeRecord[],
 *   meta: import('./rpgConfig').RpgMeta,
 * }} state
 */
export const persistRpgState = (state) => {
  writeJson(RPG_STORAGE_KEYS.stats, state.stats);
  writeJson(RPG_STORAGE_KEYS.streak, state.streak);
  writeJson(RPG_STORAGE_KEYS.activities, state.activities);
  writeJson(RPG_STORAGE_KEYS.badges, state.badges);
  writeJson(RPG_STORAGE_KEYS.meta, state.meta);
};

/**
 * Load the RPG state from localStorage, seeding the Turkish student demo dataset on first launch.
 */
export const loadOrSeedRpgState = () => {
  if (!hasSeededRpgStore()) {
    const demoState = createDemoRpgState();
    persistRpgState(demoState);
    return { state: demoState, wasSeeded: true };
  }

  const rawStats = readJson(RPG_STORAGE_KEYS.stats, {});
  const stats = {
    wealthXp: Math.max(0, Number(rawStats?.wealthXp) || 0),
    healthXp: Math.max(0, Number(rawStats?.healthXp) || 0),
    knowledgeXp: Math.max(0, Number(rawStats?.knowledgeXp) || 0),
  };

  const rawStreak = readJson(RPG_STORAGE_KEYS.streak, {});
  const activeDates = Array.isArray(rawStreak?.activeDates)
    ? Array.from(new Set(rawStreak.activeDates.filter((d) => typeof d === 'string'))).sort()
    : [];
  const todayKey = toLocalDateKey();
  const computedCurrent = calculateCurrentStreak(activeDates, todayKey);
  const computedBest = Math.max(
    Number(rawStreak?.best) || 0,
    calculateBestStreak(activeDates),
    computedCurrent
  );

  const streak = {
    current: computedCurrent,
    best: computedBest,
    lastActiveDate:
      typeof rawStreak?.lastActiveDate === 'string'
        ? rawStreak.lastActiveDate
        : activeDates[activeDates.length - 1] || null,
    activeDates,
  };

  const rawActivities = readJson(RPG_STORAGE_KEYS.activities, []);
  const activities = Array.isArray(rawActivities) ? rawActivities : [];

  const rawBadges = readJson(RPG_STORAGE_KEYS.badges, []);
  const badges = Array.isArray(rawBadges)
    ? rawBadges.filter((item) => item && typeof item.id === 'string')
    : [];

  const rawMeta = readJson(RPG_STORAGE_KEYS.meta, {});
  const meta = {
    seeded: true,
    version: Number(rawMeta?.version) || RPG_STORE_VERSION,
    lastActionAt: typeof rawMeta?.lastActionAt === 'string' ? rawMeta.lastActionAt : null,
  };

  return {
    state: { stats, streak, activities, badges, meta },
    wasSeeded: false,
  };
};
