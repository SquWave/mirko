import { toLocalDateKey, shiftDateKey } from '../rpg/rpgDemoData';

export const HEALTH_DATA_STORAGE_KEY = 'mirko_health_data';
export const WATER_DAILY_GOAL_ML = 2000;
export const WATER_GOAL_MIN_ML = 1000;
export const WATER_GOAL_MAX_ML = 5000;
export const WATER_GOAL_STEP_ML = 250;
export const WATER_MAX_MULTIPLIER = 2;

export const TURKISH_DAY_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

export const HEALTH_ACTIVITY_TAGS = [
  { key: 'exercise', label: 'Egzersiz', bgClass: 'bg-coral', icon: 'Dumbbell' },
  { key: 'nutrition', label: 'Beslenme', bgClass: 'bg-sun', icon: 'Salad' },
];

export const HEALTH_TAG_MAP = Object.fromEntries(
  HEALTH_ACTIVITY_TAGS.map((tag) => [tag.key, tag])
);

export const EXERCISE_QUICK_SUGGESTIONS = ['Yürüyüş', 'Koşu', 'Antrenman', 'Esneme'];
export const EXERCISE_SUGGESTION_KEYS = ['walking', 'running', 'workout', 'stretching'];
export const NUTRITION_MEAL_OPTIONS = ['Kahvaltı', 'Öğle', 'Akşam', 'Ara Öğün'];
export const NUTRITION_MEAL_KEYS = ['breakfast', 'lunch', 'dinner', 'snack'];

const LEGACY_MEAL_MAP = {
  Kahvaltı: 'breakfast',
  Öğle: 'lunch',
  Akşam: 'dinner',
  'Ara Öğün': 'snack',
};

/**
 * Clamp a water goal into the supported [1000, 5000] ml range in 250 ml increments.
 * @param {number} value
 * @returns {number}
 */
export const clampWaterGoal = (value) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return WATER_DAILY_GOAL_ML;
  const rounded = Math.round(numeric / WATER_GOAL_STEP_ML) * WATER_GOAL_STEP_ML;
  return Math.min(WATER_GOAL_MAX_ML, Math.max(WATER_GOAL_MIN_ML, rounded));
};

/**
 * Return the hard daily water intake ceiling (2x the user's daily goal).
 * @param {number} goalMl
 * @returns {number}
 */
export const getMaxDailyWaterMl = (goalMl) => clampWaterGoal(goalMl) * WATER_MAX_MULTIPLIER;

const daysAgoIso = (daysAgo, hour = 12, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

/**
 * Return the last 7 local date keys ending today, paired with Turkish day abbreviations.
 * @returns {Array<{ dateKey: string, dayLabel: string, isToday: boolean }>}
 */
export const getLastSevenDays = () => {
  const todayKey = toLocalDateKey();
  return Array.from({ length: 7 }, (_, idx) => {
    const offset = idx - 6;
    const dateKey = shiftDateKey(todayKey, offset);
    const [year, month, day] = dateKey.split('-').map(Number);
    const date = new Date(year, month - 1, day, 12, 0, 0, 0);
    const dayIndex = date.getDay();
    return {
      dateKey,
      dayIndex,
      dayLabel: TURKISH_DAY_SHORT[dayIndex],
      isToday: offset === 0,
    };
  });
};

export const createEmptyHealthData = () => ({
  waterGoalMl: WATER_DAILY_GOAL_ML,
  waterLogs: [],
  sleepLogs: [],
  activityLogs: [],
});

/**
 * Realistic 7-day Turkish university student demo health data.
 * Days -6..-1 are populated so today is ready for live tracking.
 */
export const createDemoHealthData = () => {
  const todayKey = toLocalDateKey();
  const keyFor = (daysAgo) => shiftDateKey(todayKey, -daysAgo);

  const waterTotals = [
    { daysAgo: 6, amountMl: 1750 },
    { daysAgo: 5, amountMl: 2000 },
    { daysAgo: 4, amountMl: 1500 },
    { daysAgo: 3, amountMl: 2250 },
    { daysAgo: 2, amountMl: 1750 },
    { daysAgo: 1, amountMl: 2000 },
  ];

  const waterLogs = waterTotals.map((item, idx) => ({
    id: `water_demo_${idx + 1}`,
    amountMl: item.amountMl,
    dateKey: keyFor(item.daysAgo),
    timestamp: daysAgoIso(item.daysAgo, 20, 30),
  }));

  const sleepLogs = [
    {
      id: 'sleep_demo_1',
      demoKey: 'sleep_1',
      hours: 7.5,
      note: 'Erken yattım, dinlenmiş uyandım',
      dateKey: keyFor(1),
      timestamp: daysAgoIso(1, 8, 10),
    },
    {
      id: 'sleep_demo_2',
      demoKey: 'sleep_2',
      hours: 6.5,
      note: 'Proje teslimi öncesi biraz geç kaldım',
      dateKey: keyFor(2),
      timestamp: daysAgoIso(2, 8, 30),
    },
    {
      id: 'sleep_demo_3',
      demoKey: 'sleep_3',
      hours: 8,
      note: 'Hafta içi en iyi uyku düzeni',
      dateKey: keyFor(3),
      timestamp: daysAgoIso(3, 7, 50),
    },
    {
      id: 'sleep_demo_4',
      demoKey: 'sleep_4',
      hours: 7,
      note: 'Normal tempo',
      dateKey: keyFor(4),
      timestamp: daysAgoIso(4, 8, 0),
    },
    {
      id: 'sleep_demo_5',
      demoKey: 'sleep_5',
      hours: 6,
      note: 'Kısa uyku, öğleden sonra dinlendim',
      dateKey: keyFor(5),
      timestamp: daysAgoIso(5, 8, 15),
    },
    {
      id: 'sleep_demo_6',
      demoKey: 'sleep_6',
      hours: 7.5,
      note: 'Düzenli hafta sonu uykusu',
      dateKey: keyFor(6),
      timestamp: daysAgoIso(6, 9, 0),
    },
  ];

  const activityLogs = [
    {
      id: 'hact_demo_1',
      demoKey: 'hact_1',
      tag: 'exercise',
      title: 'Yürüyüş',
      durationMin: 35,
      note: 'Kütüphane dönüşü tempolu yürüyüş',
      dateKey: keyFor(1),
      timestamp: daysAgoIso(1, 19, 15),
    },
    {
      id: 'hact_demo_2',
      demoKey: 'hact_2',
      tag: 'nutrition',
      mealType: 'lunch',
      title: 'Izgara tavuk ve salata',
      note: '',
      dateKey: keyFor(2),
      timestamp: daysAgoIso(2, 13, 0),
    },
    {
      id: 'hact_demo_3',
      demoKey: 'hact_3',
      tag: 'exercise',
      title: 'Yürüyüş',
      durationMin: 45,
      note: 'Güne erken başlamak iyi geldi',
      dateKey: keyFor(3),
      timestamp: daysAgoIso(3, 8, 15),
    },
    {
      id: 'hact_demo_4',
      demoKey: 'hact_4',
      tag: 'exercise',
      title: 'Antrenman',
      durationMin: 35,
      note: 'Evde vücut ağırlığı setleri',
      dateKey: keyFor(5),
      timestamp: daysAgoIso(5, 19, 0),
    },
    {
      id: 'hact_demo_5',
      demoKey: 'hact_5',
      tag: 'nutrition',
      mealType: 'breakfast',
      title: 'Yulaf, yoğurt ve meyve',
      note: '',
      dateKey: keyFor(6),
      timestamp: daysAgoIso(6, 9, 30),
    },
  ];

  return {
    waterGoalMl: WATER_DAILY_GOAL_ML,
    waterLogs,
    sleepLogs,
    activityLogs,
  };
};

const normalizeActivityLog = (item) => {
  if (!item || typeof item !== 'object') return item;
  let next = item;
  // Migrate legacy 'walking' entries seamlessly to 'exercise'
  if (next.tag === 'walking') {
    next = { ...next, tag: 'exercise' };
  }
  // Migrate legacy Turkish mealType strings to canonical keys
  if (next.mealType && LEGACY_MEAL_MAP[next.mealType]) {
    next = { ...next, mealType: LEGACY_MEAL_MAP[next.mealType] };
  }
  return next;
};

const normalizeHealthData = (raw) => {
  if (!raw || typeof raw !== 'object') return createEmptyHealthData();
  return {
    waterGoalMl: clampWaterGoal(raw.waterGoalMl ?? WATER_DAILY_GOAL_ML),
    waterLogs: Array.isArray(raw.waterLogs) ? raw.waterLogs : [],
    sleepLogs: Array.isArray(raw.sleepLogs) ? raw.sleepLogs : [],
    activityLogs: Array.isArray(raw.activityLogs)
      ? raw.activityLogs.map(normalizeActivityLog)
      : [],
  };
};

export const loadOrSeedHealthData = () => {
  if (typeof window === 'undefined') return createDemoHealthData();
  try {
    const raw = localStorage.getItem(HEALTH_DATA_STORAGE_KEY);
    if (raw === null) {
      const demo = createDemoHealthData();
      localStorage.setItem(HEALTH_DATA_STORAGE_KEY, JSON.stringify(demo));
      return demo;
    }
    return normalizeHealthData(JSON.parse(raw));
  } catch (error) {
    console.error('Error reading mirko_health_data:', error);
    return createEmptyHealthData();
  }
};

export const saveHealthData = (data) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(HEALTH_DATA_STORAGE_KEY, JSON.stringify(normalizeHealthData(data)));
  } catch (error) {
    console.error('Error writing mirko_health_data:', error);
  }
};
