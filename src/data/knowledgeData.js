import { toLocalDateKey, shiftDateKey } from '../rpg/rpgDemoData';

export const KNOWLEDGE_DATA_STORAGE_KEY = 'mirko_knowledge_data';

export const FOCUS_PRESETS = [
  { id: 'focus_25', label: '25 dk Odak', minutes: 25, isBreak: false, xp: 35, bgClass: 'bg-sun' },
  { id: 'focus_15', label: '15 dk Hızlı', minutes: 15, isBreak: false, xp: 35, bgClass: 'bg-lime' },
  { id: 'break_5', label: '5 dk Mola', minutes: 5, isBreak: true, xp: 0, bgClass: 'bg-coral/60' },
];

export const LEARNING_TAGS = [
  { key: 'reading', label: 'Kitap / Sayfa', defaultUnit: 'pages', bgClass: 'bg-sun', icon: 'BookOpen' },
  { key: 'study', label: 'Ders Çalışma', defaultUnit: 'minutes', bgClass: 'bg-lime', icon: 'GraduationCap' },
  { key: 'language', label: 'Yabancı Dil', defaultUnit: 'minutes', bgClass: 'bg-coral', icon: 'Languages' },
  { key: 'skill', label: 'Yeni Beceri', defaultUnit: 'minutes', bgClass: 'bg-cream', icon: 'Wrench' },
  { key: 'research', label: 'Araştırma', defaultUnit: 'minutes', bgClass: 'bg-sun/65', icon: 'Search' },
];

const LEGACY_UNIT_MAP = {
  sayfa: 'pages',
  dk: 'minutes',
};

export const LEARNING_TAG_MAP = Object.fromEntries(
  LEARNING_TAGS.map((tag) => [tag.key, tag])
);

const daysAgoIso = (daysAgo, hour = 16, minute = 0) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
};

export const createEmptyKnowledgeData = () => ({
  focusSessions: [],
  learningLogs: [],
});

/**
 * Realistic 7-day Turkish university student demo knowledge data.
 * Days -6..-1 are populated so today is ready for live tracking.
 */
export const createDemoKnowledgeData = () => {
  const todayKey = toLocalDateKey();
  const keyFor = (daysAgo) => shiftDateKey(todayKey, -daysAgo);

  const focusSessions = [
    {
      id: 'focus_demo_1',
      demoKey: 'focus_1',
      presetId: 'focus_25',
      label: '25 dk Odak',
      durationMin: 25,
      topic: 'Veri Yapıları - Ağaçlar',
      dateKey: keyFor(1),
      timestamp: daysAgoIso(1, 21, 10),
    },
    {
      id: 'focus_demo_2',
      demoKey: 'focus_2',
      presetId: 'focus_25',
      label: '25 dk Odak',
      durationMin: 25,
      topic: 'Web Tasarımı CSS Grid',
      dateKey: keyFor(1),
      timestamp: daysAgoIso(1, 21, 40),
    },
    {
      id: 'focus_demo_3',
      demoKey: 'focus_3',
      presetId: 'focus_15',
      label: '15 dk Hızlı',
      durationMin: 15,
      topic: 'İngilizce kelime tekrarı',
      dateKey: keyFor(3),
      timestamp: daysAgoIso(3, 15, 25),
    },
    {
      id: 'focus_demo_4',
      demoKey: 'focus_4',
      presetId: 'focus_25',
      label: '25 dk Odak',
      durationMin: 25,
      topic: 'Lineer Cebir özdeğerler',
      dateKey: keyFor(5),
      timestamp: daysAgoIso(5, 14, 10),
    },
  ];

  const learningLogs = [
    {
      id: 'learn_demo_1',
      demoKey: 'learn_1',
      tag: 'reading',
      title: 'Atomik Alışkanlıklar',
      amountValue: 32,
      amountUnit: 'pages',
      minutesEquivalent: 45,
      dateKey: keyFor(2),
      timestamp: daysAgoIso(2, 20, 0),
    },
    {
      id: 'learn_demo_2',
      demoKey: 'learn_2',
      tag: 'language',
      title: 'İngilizce teknik makale okuma',
      amountValue: 40,
      amountUnit: 'minutes',
      minutesEquivalent: 40,
      dateKey: keyFor(3),
      timestamp: daysAgoIso(3, 16, 15),
    },
    {
      id: 'learn_demo_3',
      demoKey: 'learn_3',
      tag: 'skill',
      title: 'React özel hook alıştırması',
      amountValue: 55,
      amountUnit: 'minutes',
      minutesEquivalent: 55,
      dateKey: keyFor(4),
      timestamp: daysAgoIso(4, 18, 30),
    },
    {
      id: 'learn_demo_4',
      demoKey: 'learn_4',
      tag: 'study',
      title: 'Lineer Cebir vize özet kartları',
      amountValue: 50,
      amountUnit: 'minutes',
      minutesEquivalent: 50,
      dateKey: keyFor(5),
      timestamp: daysAgoIso(5, 15, 0),
    },
    {
      id: 'learn_demo_5',
      demoKey: 'learn_5',
      tag: 'research',
      title: 'Bitirme projesi kaynak taraması',
      amountValue: 35,
      amountUnit: 'minutes',
      minutesEquivalent: 35,
      dateKey: keyFor(6),
      timestamp: daysAgoIso(6, 17, 20),
    },
  ];

  return { focusSessions, learningLogs };
};

const normalizeLearningLog = (item) => {
  if (!item || typeof item !== 'object') return item;
  if (item.amountUnit && LEGACY_UNIT_MAP[item.amountUnit]) {
    return { ...item, amountUnit: LEGACY_UNIT_MAP[item.amountUnit] };
  }
  return item;
};

const normalizeKnowledgeData = (raw) => {
  if (!raw || typeof raw !== 'object') return createEmptyKnowledgeData();
  return {
    focusSessions: Array.isArray(raw.focusSessions) ? raw.focusSessions : [],
    learningLogs: Array.isArray(raw.learningLogs)
      ? raw.learningLogs.map(normalizeLearningLog)
      : [],
  };
};

export const loadOrSeedKnowledgeData = () => {
  if (typeof window === 'undefined') return createDemoKnowledgeData();
  try {
    const raw = localStorage.getItem(KNOWLEDGE_DATA_STORAGE_KEY);
    if (raw === null) {
      const demo = createDemoKnowledgeData();
      localStorage.setItem(KNOWLEDGE_DATA_STORAGE_KEY, JSON.stringify(demo));
      return demo;
    }
    return normalizeKnowledgeData(JSON.parse(raw));
  } catch (error) {
    console.error('Error reading mirko_knowledge_data:', error);
    return createEmptyKnowledgeData();
  }
};

export const saveKnowledgeData = (data) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      KNOWLEDGE_DATA_STORAGE_KEY,
      JSON.stringify(normalizeKnowledgeData(data))
    );
  } catch (error) {
    console.error('Error writing mirko_knowledge_data:', error);
  }
};
