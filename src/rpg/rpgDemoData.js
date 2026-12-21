import {
  RPG_STORE_VERSION,
  RPG_STAT_KEYS,
  BADGE_DEFINITIONS,
  getOverallLevelProgress,
} from './rpgConfig.js';

/**
 * Format a Date as a local calendar key (YYYY-MM-DD).
 * @param {Date | string} input
 * @returns {string}
 */
export const toLocalDateKey = (input = new Date()) => {
  const date = input instanceof Date ? input : new Date(input);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Shift a local date key (YYYY-MM-DD) by a delta in days.
 * @param {string} dateKey
 * @param {number} deltaDays
 * @returns {string}
 */
export const shiftDateKey = (dateKey, deltaDays) => {
  const [year, month, day] = dateKey.split('-').map(Number);
  const date = new Date(year, month - 1, day, 12, 0, 0, 0);
  date.setDate(date.getDate() + deltaDays);
  return toLocalDateKey(date);
};

/**
 * Format an ISO timestamp in natural Turkish relative/clock form.
 * @param {string} isoString
 * @returns {string}
 */
export const formatActivityTime = (isoString) => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const targetKey = toLocalDateKey(date);
  const timeText = date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  if (targetKey === todayKey) {
    return `Bugün, ${timeText}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (targetKey === toLocalDateKey(yesterday)) {
    return `Dün, ${timeText}`;
  }

  const dateText = date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
  return `${dateText}, ${timeText}`;
};

/**
 * Build an ISO timestamp anchored N days ago at a specific local hour and minute.
 * @param {number} daysAgo
 * @param {number} hour
 * @param {number} minute
 * @returns {string}
 */
const daysAgoIso = (daysAgo, hour = 12, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

/**
 * Calculate the current consecutive streak based on local date keys.
 * A streak remains active if the latest active day is either today or yesterday.
 * @param {string[]} activeDates
 * @param {string} [todayKey]
 * @returns {number}
 */
export const calculateCurrentStreak = (activeDates, todayKey = toLocalDateKey()) => {
  const dateSet = new Set(activeDates || []);
  if (dateSet.size === 0) return 0;

  let cursor = dateSet.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
  if (!dateSet.has(cursor)) return 0;

  let count = 0;
  while (dateSet.has(cursor)) {
    count += 1;
    cursor = shiftDateKey(cursor, -1);
  }
  return count;
};

/**
 * Calculate the longest consecutive streak from a set of local date keys.
 * @param {string[]} activeDates
 * @returns {number}
 */
export const calculateBestStreak = (activeDates) => {
  const sorted = Array.from(new Set(activeDates || [])).sort();
  if (sorted.length === 0) return 0;

  let best = 1;
  let running = 1;
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i] === shiftDateKey(sorted[i - 1], 1)) {
      running += 1;
      if (running > best) best = running;
    } else {
      running = 1;
    }
  }
  return best;
};

/**
 * Build the evaluation context used to check badge unlock rules and progress.
 * @param {{
 *   stats: import('./rpgConfig').RpgStats,
 *   streak: import('./rpgConfig').RpgStreak,
 *   activities: import('./rpgConfig').RpgActivity[],
 * }} state
 * @returns {import('./rpgConfig').BadgeEvaluationContext}
 */
export const buildBadgeEvaluationContext = ({ stats, streak, activities }) => {
  const wealthXp = Math.max(0, Number(stats?.wealthXp) || 0);
  const healthXp = Math.max(0, Number(stats?.healthXp) || 0);
  const knowledgeXp = Math.max(0, Number(stats?.knowledgeXp) || 0);
  const totalXp = wealthXp + healthXp + knowledgeXp;
  const { level: overallLevel } = getOverallLevelProgress(totalXp);

  const counts = { wealth: 0, health: 0, knowledge: 0, total: 0 };
  /** @type {Map<string, Set<string>>} */
  const pillarsByDay = new Map();
  let hasEarlyAction = false;
  let hasLateAction = false;

  for (const activity of activities || []) {
    if (RPG_STAT_KEYS.includes(activity.category)) {
      counts[activity.category] += 1;
      counts.total += 1;
    }

    const date = new Date(activity.timestamp);
    if (!Number.isNaN(date.getTime())) {
      const dayKey = toLocalDateKey(date);
      if (!pillarsByDay.has(dayKey)) {
        pillarsByDay.set(dayKey, new Set());
      }
      pillarsByDay.get(dayKey).add(activity.category);

      const hour = date.getHours();
      if (hour < 9) hasEarlyAction = true;
      if (activity.category === 'knowledge' && hour >= 22) hasLateAction = true;
    }
  }

  let hasAllThreeInOneDay = false;
  for (const pillars of pillarsByDay.values()) {
    if (pillars.has('wealth') && pillars.has('health') && pillars.has('knowledge')) {
      hasAllThreeInOneDay = true;
      break;
    }
  }

  return {
    stats: { wealthXp, healthXp, knowledgeXp },
    totalXp,
    overallLevel,
    streak,
    activities: activities || [],
    counts,
    hasAllThreeInOneDay,
    hasEarlyAction,
    hasLateAction,
  };
};

/**
 * Evaluate which badges are newly unlocked compared to existing unlocked records.
 * @param {import('./rpgConfig').BadgeEvaluationContext} context
 * @param {import('./rpgConfig').UnlockedBadgeRecord[]} existingBadges
 * @param {string} [timestamp]
 * @returns {{
 *   badges: import('./rpgConfig').UnlockedBadgeRecord[],
 *   newlyUnlocked: import('./rpgConfig').RpgBadgeDefinition[],
 * }}
 */
export const evaluateBadges = (context, existingBadges = [], timestamp = new Date().toISOString()) => {
  const unlockedIds = new Set(existingBadges.map((item) => item.id));
  /** @type {import('./rpgConfig').UnlockedBadgeRecord[]} */
  const nextBadges = [...existingBadges];
  /** @type {import('./rpgConfig').RpgBadgeDefinition[]} */
  const newlyUnlocked = [];

  for (const badge of BADGE_DEFINITIONS) {
    if (unlockedIds.has(badge.id)) continue;
    if (badge.check(context)) {
      unlockedIds.add(badge.id);
      nextBadges.push({ id: badge.id, unlockedAt: timestamp });
      newlyUnlocked.push(badge);
    }
  }

  return { badges: nextBadges, newlyUnlocked };
};

/**
 * Create an empty (reset) RPG state starting at Level 1, 0 XP, 0 streak.
 */
export const createEmptyRpgState = () => ({
  stats: {
    wealthXp: 0,
    healthXp: 0,
    knowledgeXp: 0,
  },
  streak: {
    current: 0,
    best: 0,
    lastActiveDate: null,
    activeDates: [],
  },
  activities: [],
  badges: [],
  meta: {
    seeded: true,
    version: RPG_STORE_VERSION,
    lastActionAt: null,
  },
});

/**
 * Create the preloaded Turkish university student demo RPG state.
 * - Total XP: 880 (Wealth 290, Health 270, Knowledge 320) -> Level 4, 280/300 XP (20 XP away from Level 5)
 * - Active Streak: 6 consecutive days ending yesterday -> 1 action today reaches 7 days and unlocks "Yedi Gün Üst Üste"
 * - Unlocked badges: 6 / 16 (and NO single day has all 3 pillars yet, keeping "Üçlü Denge" locked)
 */
export const createDemoRpgState = () => {
  const todayKey = toLocalDateKey();

  // 6 consecutive days ending yesterday (-6..-1), gap on -7, plus realistic earlier days
  const activeOffsets = [-1, -2, -3, -4, -5, -6, -8, -9, -11, -12, -13, -16, -18, -20, -23, -25];
  const activeDates = Array.from(
    new Set(activeOffsets.map((offset) => shiftDateKey(todayKey, offset)))
  ).sort();

  /** @type {import('./rpgConfig').RpgActivity[]} */
  const activities = [
    // Day -1 (Health, Knowledge)
    {
      id: 'act_demo_1',
      demoKey: 'focus_demo',
      category: 'knowledge',
      title: 'Odak Oturumu',
      description: '2 Pomodoro bloğu: Veri Yapıları tekrar',
      xp: 85,
      timestamp: daysAgoIso(1, 21, 40),
      source: 'demo',
      sourceId: 'focus_demo_1',
    },
    {
      id: 'act_demo_2',
      demoKey: 'water_goal_demo',
      category: 'health',
      title: 'Su Hedefi',
      description: 'Günlük 2.000 ml su hedefi tamamlandı',
      xp: 55,
      timestamp: daysAgoIso(1, 21, 10),
      source: 'demo',
      sourceId: 'water_demo_6',
    },
    // Day -2 (Wealth, Knowledge)
    {
      id: 'act_demo_3',
      demoKey: 'reading_demo',
      category: 'knowledge',
      title: 'Okuma',
      description: 'Atomik Alışkanlıklar kitabından 32 sayfa okundu',
      xp: 70,
      timestamp: daysAgoIso(2, 20, 0),
      source: 'demo',
      sourceId: 'learn_demo_1',
    },
    {
      id: 'act_demo_4',
      demoKey: 'budget_demo',
      category: 'wealth',
      title: 'Bütçe Kaydı',
      description: 'Market ve atıştırmalık harcaması kaydedildi (-₺510)',
      xp: 45,
      timestamp: daysAgoIso(2, 18, 20),
      source: 'demo',
      sourceId: 'tx_11',
    },
    // Day -3 (Health, Knowledge)
    {
      id: 'act_demo_5',
      demoKey: 'english_demo',
      category: 'knowledge',
      title: 'İngilizce Pratiği',
      description: '40 dakika teknik makale okuma ve kelime notu',
      xp: 85,
      timestamp: daysAgoIso(3, 15, 25),
      source: 'demo',
      sourceId: 'learn_demo_2',
    },
    {
      id: 'act_demo_6',
      demoKey: 'walk_demo',
      category: 'health',
      title: 'Sabah Yürüyüşü',
      description: 'Kampüste 45 dakika tempolu yürüyüş',
      xp: 75,
      timestamp: daysAgoIso(3, 8, 15),
      source: 'demo',
      sourceId: 'hact_demo_3',
    },
    // Day -4 (Wealth)
    {
      id: 'act_demo_7',
      demoKey: 'savings_demo',
      category: 'wealth',
      title: 'Tasarruf Adımı',
      description: 'Acil durum hedefi için ₺400 ayrıldı',
      xp: 90,
      timestamp: daysAgoIso(4, 16, 40),
      source: 'demo',
      sourceId: 'goal_emergency',
    },
    {
      id: 'act_demo_8',
      demoKey: 'income_demo',
      category: 'wealth',
      title: 'Gelir Girişi',
      description: 'Web tasarım freelance ödemesi eklendi (+₺1.750)',
      xp: 85,
      timestamp: daysAgoIso(4, 13, 15),
      source: 'demo',
      sourceId: 'tx_3',
    },
    // Day -5 (Health, Knowledge)
    {
      id: 'act_demo_9',
      demoKey: 'workout_demo',
      category: 'health',
      title: 'Antrenman',
      description: '35 dakika kuvvet ve esneme egzersizi',
      xp: 80,
      timestamp: daysAgoIso(5, 19, 0),
      source: 'demo',
      sourceId: 'hact_demo_4',
    },
    {
      id: 'act_demo_10',
      demoKey: 'study_demo',
      category: 'knowledge',
      title: 'Ders Notu',
      description: 'Lineer Cebir vize özet kartları hazırlandı',
      xp: 80,
      timestamp: daysAgoIso(5, 14, 10),
      source: 'demo',
      sourceId: 'learn_demo_4',
    },
    // Day -6 (Wealth, Health)
    {
      id: 'act_demo_11',
      demoKey: 'sleep_demo',
      category: 'health',
      title: 'Uyku Takibi',
      description: '7,5 saat düzenli uyku kaydedildi',
      xp: 60,
      timestamp: daysAgoIso(6, 20, 30),
      source: 'demo',
      sourceId: 'sleep_demo_6',
    },
    {
      id: 'act_demo_12',
      demoKey: 'analysis_demo',
      category: 'wealth',
      title: 'Harcama Analizi',
      description: 'Kampüs kredi kartı ekstre özeti kontrol edildi',
      xp: 70,
      timestamp: daysAgoIso(6, 11, 30),
      source: 'demo',
    },
  ];

  // Sums: wealthXp = 45 + 90 + 85 + 70 = 290
  //       healthXp = 55 + 75 + 80 + 60 = 270
  //       knowledgeXp = 85 + 70 + 85 + 80 = 320
  //       totalXp = 880 (Level 4, 280/300 -> 20 XP to Level 5)
  const stats = {
    wealthXp: 290,
    healthXp: 270,
    knowledgeXp: 320,
  };

  const streak = {
    current: calculateCurrentStreak(activeDates, todayKey),
    best: calculateBestStreak(activeDates),
    lastActiveDate: activeDates[activeDates.length - 1] || null,
    activeDates,
  };

  const badgeRecords = [
    { id: 'first_step', unlockedAt: daysAgoIso(6, 11, 30) },
    { id: 'streak_3', unlockedAt: daysAgoIso(4, 16, 40) },
    { id: 'wealth_explorer', unlockedAt: daysAgoIso(4, 16, 40) },
    { id: 'health_explorer', unlockedAt: daysAgoIso(3, 8, 15) },
    { id: 'knowledge_explorer', unlockedAt: daysAgoIso(2, 20, 0) },
    { id: 'early_bird', unlockedAt: daysAgoIso(3, 8, 15) },
  ];

  return {
    stats,
    streak,
    activities,
    badges: badgeRecords,
    meta: {
      seeded: true,
      version: RPG_STORE_VERSION,
      lastActionAt: activities[0].timestamp,
    },
  };
};
