/**
 * @typedef {'wealth' | 'health' | 'knowledge'} RpgStatKey
 * @typedef {'milestone' | 'consistency' | 'discovery' | 'special'} BadgeCategoryKey
 *
 * @typedef {Object} RpgStats
 * @property {number} wealthXp
 * @property {number} healthXp
 * @property {number} knowledgeXp
 *
 * @typedef {Object} RpgStreak
 * @property {number} current
 * @property {number} best
 * @property {string | null} lastActiveDate
 * @property {string[]} activeDates
 *
 * @typedef {Object} RpgActivity
 * @property {string} id
 * @property {RpgStatKey} category
 * @property {string} title
 * @property {string} description
 * @property {number} xp
 * @property {string} timestamp
 * @property {string} [source]
 * @property {string} [sourceId]
 * @property {string} [demoKey]
 * @property {Record<string, string | number>} [demoParams]
 *
 * @typedef {Object} UnlockedBadgeRecord
 * @property {string} id
 * @property {string} unlockedAt
 *
 * @typedef {Object} RpgMeta
 * @property {boolean} seeded
 * @property {number} version
 * @property {string | null} lastActionAt
 *
 * @typedef {Object} RpgBadgeDefinition
 * @property {string} id
 * @property {BadgeCategoryKey} category
 * @property {string} title
 * @property {string} description
 * @property {string} icon
 * @property {string} criteriaLabel
 * @property {(ctx: BadgeEvaluationContext) => boolean} check
 * @property {(ctx: BadgeEvaluationContext) => { current: number, target: number, unit?: string }} progress
 *
 * @typedef {Object} BadgeEvaluationContext
 * @property {RpgStats} stats
 * @property {number} totalXp
 * @property {number} overallLevel
 * @property {RpgStreak} streak
 * @property {RpgActivity[]} activities
 * @property {{ wealth: number, health: number, knowledge: number, total: number }} counts
 * @property {boolean} hasAllThreeInOneDay
 * @property {boolean} hasEarlyAction
 * @property {boolean} hasLateAction
 *
 * @typedef {Object} RpgActionResult
 * @property {RpgActivity} activity
 * @property {number} previousLevel
 * @property {number} newLevel
 * @property {boolean} leveledUp
 * @property {number} previousStreak
 * @property {number} newStreak
 * @property {RpgBadgeDefinition[]} unlockedBadges
 */

export const RPG_STORAGE_KEYS = {
  stats: 'mirko_rpg_stats',
  streak: 'mirko_rpg_streak',
  activities: 'mirko_rpg_activities',
  badges: 'mirko_rpg_badges',
  meta: 'mirko_rpg_meta',
};

export const RPG_STORE_VERSION = 1;
export const MAX_ACTIVITY_HISTORY = 100;
export const STAT_XP_PER_LEVEL = 100;

/**
 * Stat pillar metadata for consistent Turkish labels and neo-brutalist tokens.
 * @type {Record<RpgStatKey, { key: RpgStatKey, label: string, colorClass: string, bgSoftClass: string, icon: string }>}
 */
export const RPG_STAT_META = {
  wealth: {
    key: 'wealth',
    label: 'Finans',
    colorClass: 'bg-lime',
    bgSoftClass: 'bg-lime/25',
    icon: 'Wallet',
  },
  health: {
    key: 'health',
    label: 'Sağlık',
    colorClass: 'bg-coral',
    bgSoftClass: 'bg-coral/25',
    icon: 'HeartPulse',
  },
  knowledge: {
    key: 'knowledge',
    label: 'Bilgi',
    colorClass: 'bg-sun',
    bgSoftClass: 'bg-sun/35',
    icon: 'BookOpen',
  },
};

/** @type {RpgStatKey[]} */
export const RPG_STAT_KEYS = ['wealth', 'health', 'knowledge'];

/**
 * Badge category labels in natural Turkish.
 * @type {Array<{ key: BadgeCategoryKey, label: string, description: string, colorClass: string }>}
 */
export const BADGE_CATEGORIES = [
  {
    key: 'milestone',
    label: 'Kilometre Taşı',
    description: 'Seviye ve toplam XP eşikleri',
    colorClass: 'bg-sun',
  },
  {
    key: 'consistency',
    label: 'İstikrar',
    description: 'Günlük seri ve düzenlilik rozetleri',
    colorClass: 'bg-coral',
  },
  {
    key: 'discovery',
    label: 'Keşif',
    description: 'Farklı yaşam alanlarını deneyimleme',
    colorClass: 'bg-lime',
  },
  {
    key: 'special',
    label: 'Özel',
    description: 'Zamanlama ve dengeli gelişim hedefleri',
    colorClass: 'bg-cream',
  },
];

/**
 * Format a level number with its proper Turkish dative suffix (e.g., 2’ye, 5’e, 6’ya, 9’a, 10’a).
 * Follows standard Turkish vowel harmony and buffer consonant rules based on pronunciation.
 * @param {number} level
 * @returns {string}
 */
export const formatLevelDative = (level) => {
  const n = Math.max(0, Math.floor(Number(level) || 0));
  const onesSuffix = {
    0: 'a',
    1: 'e',
    2: 'ye',
    3: 'e',
    4: 'e',
    5: 'e',
    6: 'ya',
    7: 'ye',
    8: 'e',
    9: 'a',
  };
  const tensSuffix = {
    1: 'a', // on
    2: 'ye', // yirmi
    3: 'a', // otuz
    4: 'a', // kırk
    5: 'ye', // elli
    6: 'a', // altmış
    7: 'e', // yetmiş
    8: 'e', // seksen
    9: 'a', // doksan
  };

  let suffix = 'e';
  if (n === 0) {
    suffix = 'a';
  } else if (n % 10 !== 0) {
    suffix = onesSuffix[n % 10];
  } else if (n % 100 !== 0) {
    suffix = tensSuffix[Math.floor((n % 100) / 10)];
  } else if (n % 1000 !== 0) {
    suffix = 'e'; // yüz
  } else {
    suffix = 'e'; // bin
  }

  return `${n.toLocaleString('tr-TR')}’${suffix}`;
};

/**
 * XP required to advance from the given level to level + 1.
 * Lv 1->2: 150, Lv 2->3: 200, Lv 3->4: 250, Lv 4->5: 300 (cumulative: 900)
 * @param {number} level
 * @returns {number}
 */
export const getXpForNextLevel = (level) => {
  const safeLevel = Math.max(1, Math.floor(level));
  return 100 + safeLevel * 50;
};

/**
 * Compute overall level progress from total XP.
 * @param {number} totalXp
 */
export const getOverallLevelProgress = (totalXp) => {
  const safeXp = Math.max(0, Math.floor(Number(totalXp) || 0));
  let level = 1;
  let remaining = safeXp;
  let xpForNext = getXpForNextLevel(level);

  while (remaining >= xpForNext) {
    remaining -= xpForNext;
    level += 1;
    xpForNext = getXpForNextLevel(level);
  }

  return {
    level,
    totalXp: safeXp,
    currentLevelXp: remaining,
    xpForNextLevel: xpForNext,
    xpRemaining: xpForNext - remaining,
    progressPercent: Math.min(100, Math.round((remaining / xpForNext) * 100)),
  };
};

/**
 * Compute individual stat level progress (100 XP per level).
 * @param {number} statXp
 */
export const getStatLevelProgress = (statXp) => {
  const safeXp = Math.max(0, Math.floor(Number(statXp) || 0));
  const level = Math.floor(safeXp / STAT_XP_PER_LEVEL) + 1;
  const currentLevelXp = safeXp % STAT_XP_PER_LEVEL;

  return {
    level,
    xp: safeXp,
    currentLevelXp,
    xpForNextLevel: STAT_XP_PER_LEVEL,
    xpRemaining: STAT_XP_PER_LEVEL - currentLevelXp,
    progressPercent: Math.min(100, Math.round((currentLevelXp / STAT_XP_PER_LEVEL) * 100)),
  };
};

/**
 * 16 Turkish-named badges across 4 categories (4 per category).
 * @type {RpgBadgeDefinition[]}
 */
export const BADGE_DEFINITIONS = [
  // Kilometre Taşı (Milestone)
  {
    id: 'first_step',
    category: 'milestone',
    title: 'İlk Adım',
    description: 'İlk aktiviteni kaydederek Mirko ile yolculuğa başla.',
    icon: 'Footprints',
    criteriaLabel: '1 aktivite kaydet',
    check: (ctx) => ctx.counts.total >= 1,
    progress: (ctx) => ({ current: Math.min(ctx.counts.total, 1), target: 1, unit: 'aktivite' }),
  },
  {
    id: 'level_5',
    category: 'milestone',
    title: 'Yükselen Ritim',
    description: "Genel Seviye 5'e ulaşarak Mirko'nun temposunu büyüt.",
    icon: 'TrendingUp',
    criteriaLabel: 'Seviye 5’e ulaş',
    check: (ctx) => ctx.overallLevel >= 5,
    progress: (ctx) => ({ current: Math.min(ctx.totalXp, 900), target: 900, unit: 'XP' }),
  },
  {
    id: 'level_10',
    category: 'milestone',
    title: 'Kampüs Efsanesi',
    description: "Genel Seviye 10'a ulaş ve üç alanda da ustalaş.",
    icon: 'Crown',
    criteriaLabel: 'Seviye 10’a ulaş',
    check: (ctx) => ctx.overallLevel >= 10,
    progress: (ctx) => ({ current: Math.min(ctx.overallLevel, 10), target: 10, unit: 'seviye' }),
  },
  {
    id: 'xp_2500',
    category: 'milestone',
    title: 'Büyük Birikim',
    description: 'Toplam 2.500 XP toplayarak kararlılığını kanıtla.',
    icon: 'Award',
    criteriaLabel: 'Toplam 2.500 XP topla',
    check: (ctx) => ctx.totalXp >= 2500,
    progress: (ctx) => ({ current: Math.min(ctx.totalXp, 2500), target: 2500, unit: 'XP' }),
  },

  // İstikrar (Consistency)
  {
    id: 'streak_3',
    category: 'consistency',
    title: 'Üçlü Başlangıç',
    description: '3 gün üst üste en az bir aktivite kaydet.',
    icon: 'Flame',
    criteriaLabel: '3 günlük seri yap',
    check: (ctx) => Math.max(ctx.streak.current, ctx.streak.best) >= 3,
    progress: (ctx) => ({
      current: Math.min(Math.max(ctx.streak.current, ctx.streak.best), 3),
      target: 3,
      unit: 'gün',
    }),
  },
  {
    id: 'streak_7',
    category: 'consistency',
    title: 'Yedi Gün Üst Üste',
    description: '7 günlük kesintisiz seriye ulaş ve ritmini oturt.',
    icon: 'CalendarCheck2',
    criteriaLabel: '7 günlük seri yap',
    check: (ctx) => Math.max(ctx.streak.current, ctx.streak.best) >= 7,
    progress: (ctx) => ({
      current: Math.min(Math.max(ctx.streak.current, ctx.streak.best), 7),
      target: 7,
      unit: 'gün',
    }),
  },
  {
    id: 'streak_14',
    category: 'consistency',
    title: 'İki Haftalık Disiplin',
    description: '14 gün boyunca her gün Mirko ile bir adım at.',
    icon: 'ShieldCheck',
    criteriaLabel: '14 günlük seri yap',
    check: (ctx) => Math.max(ctx.streak.current, ctx.streak.best) >= 14,
    progress: (ctx) => ({
      current: Math.min(Math.max(ctx.streak.current, ctx.streak.best), 14),
      target: 14,
      unit: 'gün',
    }),
  },
  {
    id: 'streak_30',
    category: 'consistency',
    title: 'Ayın Şampiyonu',
    description: '30 günlük seri yakalayarak alışkanlığını kalıcı hale getir.',
    icon: 'Medal',
    criteriaLabel: '30 günlük seri yap',
    check: (ctx) => Math.max(ctx.streak.current, ctx.streak.best) >= 30,
    progress: (ctx) => ({
      current: Math.min(Math.max(ctx.streak.current, ctx.streak.best), 30),
      target: 30,
      unit: 'gün',
    }),
  },

  // Keşif (Discovery)
  {
    id: 'wealth_explorer',
    category: 'discovery',
    title: 'Bütçe Kaşifi',
    description: 'Finans alanında ilk 3 aktiviteni kaydet.',
    icon: 'Wallet',
    criteriaLabel: '3 Finans aktivitesi',
    check: (ctx) => ctx.counts.wealth >= 3,
    progress: (ctx) => ({ current: Math.min(ctx.counts.wealth, 3), target: 3, unit: 'kayıt' }),
  },
  {
    id: 'health_explorer',
    category: 'discovery',
    title: 'Canlı Beden',
    description: 'Sağlık alanında ilk 3 aktiviteni kaydet.',
    icon: 'HeartPulse',
    criteriaLabel: '3 Sağlık aktivitesi',
    check: (ctx) => ctx.counts.health >= 3,
    progress: (ctx) => ({ current: Math.min(ctx.counts.health, 3), target: 3, unit: 'kayıt' }),
  },
  {
    id: 'knowledge_explorer',
    category: 'discovery',
    title: 'Meraklı Zihin',
    description: 'Bilgi alanında ilk 3 aktiviteni kaydet.',
    icon: 'BookOpen',
    criteriaLabel: '3 Bilgi aktivitesi',
    check: (ctx) => ctx.counts.knowledge >= 3,
    progress: (ctx) => ({ current: Math.min(ctx.counts.knowledge, 3), target: 3, unit: 'kayıt' }),
  },
  {
    id: 'triple_pillar',
    category: 'discovery',
    title: 'Üçlü Denge',
    description: 'Aynı gün içinde Finans, Sağlık ve Bilgi aksiyonu tamamla.',
    icon: 'Compass',
    criteriaLabel: 'Aynı günde 3 alan',
    check: (ctx) => ctx.hasAllThreeInOneDay,
    progress: (ctx) => ({ current: ctx.hasAllThreeInOneDay ? 1 : 0, target: 1, unit: 'gün' }),
  },

  // Özel (Special)
  {
    id: 'early_bird',
    category: 'special',
    title: 'Sabah Kuşu',
    description: "Sabah 09:00'dan önce bir aktivite kaydederek güne erken başla.",
    icon: 'Sunrise',
    criteriaLabel: '09:00 öncesi kayıt',
    check: (ctx) => ctx.hasEarlyAction,
    progress: (ctx) => ({ current: ctx.hasEarlyAction ? 1 : 0, target: 1, unit: 'kayıt' }),
  },
  {
    id: 'night_owl',
    category: 'special',
    title: 'Gece Çalışkanı',
    description: "Saat 22:00'den sonra bir Bilgi aktivitesi kaydederek gece temposunu yakala.",
    icon: 'MoonStar',
    criteriaLabel: '22:00 sonrası Bilgi kaydı',
    check: (ctx) => ctx.hasLateAction,
    progress: (ctx) => ({ current: ctx.hasLateAction ? 1 : 0, target: 1, unit: 'kayıt' }),
  },
  {
    id: 'saver_spirit',
    category: 'special',
    title: 'Birikim Ruhu',
    description: 'Finans alanında en az 500 XP seviyesine ulaş.',
    icon: 'PiggyBank',
    criteriaLabel: '500 Finans XP',
    check: (ctx) => ctx.stats.wealthXp >= 500,
    progress: (ctx) => ({ current: Math.min(ctx.stats.wealthXp, 500), target: 500, unit: 'XP' }),
  },
  {
    id: 'balanced_growth',
    category: 'special',
    title: 'Dengeli Gelişim',
    description: 'Üç alanda da en az 400 XP seviyesine ulaş.',
    icon: 'Sparkles',
    criteriaLabel: 'Her alanda 400 XP',
    check: (ctx) =>
      ctx.stats.wealthXp >= 400 && ctx.stats.healthXp >= 400 && ctx.stats.knowledgeXp >= 400,
    progress: (ctx) => {
      const minStat = Math.min(ctx.stats.wealthXp, ctx.stats.healthXp, ctx.stats.knowledgeXp);
      return { current: Math.min(minStat, 400), target: 400, unit: 'XP' };
    },
  },
];
