import { toLocalDateKey, shiftDateKey } from '../rpg/rpgDemoData';

export const HEALTH_DATA_STORAGE_KEY = 'mirko_health_data';
export const WATER_DAILY_GOAL_ML = 2000;

export const TURKISH_DAY_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

export const HEALTH_ACTIVITY_TAGS = [
  { key: 'exercise', label: 'Egzersiz', bgClass: 'bg-coral', icon: 'Dumbbell' },
  { key: 'walking', label: 'Yürüyüş', bgClass: 'bg-lime', icon: 'Footprints' },
  { key: 'nutrition', label: 'Sağlıklı Beslenme', bgClass: 'bg-sun', icon: 'Salad' },
];

export const HEALTH_TAG_MAP = Object.fromEntries(
  HEALTH_ACTIVITY_TAGS.map((tag) => [tag.key, tag])
);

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
    return {
      dateKey,
      dayLabel: TURKISH_DAY_SHORT[date.getDay()],
      isToday: offset === 0,
    };
  });
};

export const createEmptyHealthData = () => ({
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
      hours: 7.5,
      note: 'Erken yattım, dinlenmiş uyandım',
      dateKey: keyFor(1),
      timestamp: daysAgoIso(1, 8, 10),
    },
    {
      id: 'sleep_demo_2',
      hours: 6.5,
      note: 'Proje teslimi öncesi biraz geç kaldım',
      dateKey: keyFor(2),
      timestamp: daysAgoIso(2, 8, 30),
    },
    {
      id: 'sleep_demo_3',
      hours: 8,
      note: 'Hafta içi en iyi uyku düzeni',
      dateKey: keyFor(3),
      timestamp: daysAgoIso(3, 7, 50),
    },
    {
      id: 'sleep_demo_4',
      hours: 7,
      note: 'Normal tempo',
      dateKey: keyFor(4),
      timestamp: daysAgoIso(4, 8, 0),
    },
    {
      id: 'sleep_demo_5',
      hours: 6,
      note: 'Kısa uyku, öğleden sonra dinlendim',
      dateKey: keyFor(5),
      timestamp: daysAgoIso(5, 8, 15),
    },
    {
      id: 'sleep_demo_6',
      hours: 7.5,
      note: 'Düzenli hafta sonu uykusu',
      dateKey: keyFor(6),
      timestamp: daysAgoIso(6, 9, 0),
    },
  ];

  const activityLogs = [
    {
      id: 'hact_demo_1',
      tag: 'walking',
      title: 'Kampüs içi akşam yürüyüşü',
      durationMin: 35,
      note: 'Kütüphane dönüşü tempolu yürüyüş',
      dateKey: keyFor(1),
      timestamp: daysAgoIso(1, 19, 15),
    },
    {
      id: 'hact_demo_2',
      tag: 'nutrition',
      title: 'Evde dengeli öğle yemeği',
      durationMin: 20,
      note: 'Sebze ve protein ağırlıklı öğün',
      dateKey: keyFor(2),
      timestamp: daysAgoIso(2, 13, 0),
    },
    {
      id: 'hact_demo_3',
      tag: 'walking',
      title: 'Sabah yürüyüşü',
      durationMin: 45,
      note: 'Güne erken başlamak iyi geldi',
      dateKey: keyFor(3),
      timestamp: daysAgoIso(3, 8, 15),
    },
    {
      id: 'hact_demo_4',
      tag: 'exercise',
      title: 'Kuvvet ve esneme antrenmanı',
      durationMin: 35,
      note: 'Evde vücut ağırlığı setleri',
      dateKey: keyFor(5),
      timestamp: daysAgoIso(5, 19, 0),
    },
    {
      id: 'hact_demo_5',
      tag: 'nutrition',
      title: 'Yulaflı kahvaltı hazırlığı',
      durationMin: 15,
      note: 'Dışarıdan fast food yerine ev kahvaltısı',
      dateKey: keyFor(6),
      timestamp: daysAgoIso(6, 9, 30),
    },
  ];

  return { waterLogs, sleepLogs, activityLogs };
};

const normalizeHealthData = (raw) => {
  if (!raw || typeof raw !== 'object') return createEmptyHealthData();
  return {
    waterLogs: Array.isArray(raw.waterLogs) ? raw.waterLogs : [],
    sleepLogs: Array.isArray(raw.sleepLogs) ? raw.sleepLogs : [],
    activityLogs: Array.isArray(raw.activityLogs) ? raw.activityLogs : [],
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
