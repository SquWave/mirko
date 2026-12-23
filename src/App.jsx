import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Home,
  Wallet,
  HeartPulse,
  BookOpen,
  User,
  Eye,
  EyeOff,
  HelpCircle,
  Database,
  RotateCcw,
} from 'lucide-react';
import HubView from './components/views/HubView';
import WealthView from './components/views/WealthView';
import HealthView from './components/views/HealthView';
import KnowledgeView from './components/views/KnowledgeView';
import ProfileView from './components/views/ProfileView';
import { useLocalStorageCollection } from './hooks/useLocalStorageCollection';
import { useWidgetPreferences } from './hooks/useWidgetPreferences';
import { DEFAULT_INCOME_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES } from './data/defaultCategories';
import { createMockData, DEFAULT_DEMO_WIDGETS } from './data/mockData';
import {
  createDemoSavingsGoals,
  ensureInitialSavingsGoalsSeed,
  MIN_SAVINGS_XP_CONTRIBUTION,
} from './data/savingsGoals';
import {
  loadOrSeedKnowledgeData,
  saveKnowledgeData,
  createDemoKnowledgeData,
  createEmptyKnowledgeData,
  FOCUS_PRESETS,
  LEARNING_TAG_MAP,
} from './data/knowledgeData';
import {
  loadOrSeedHealthData,
  saveHealthData,
  createDemoHealthData,
  createEmptyHealthData,
  HEALTH_TAG_MAP,
  clampWaterGoal,
  getMaxDailyWaterMl,
} from './data/healthData';
import { RpgProvider, useRpg } from './rpg/RpgContext';
import { toLocalDateKey } from './rpg/rpgDemoData';
import { hasSeededRpgStore } from './rpg/rpgStorage';
import { LanguageProvider, useLanguage } from './i18n/LanguageContext';
import { MEDIA } from './data/media';
import { formatCurrency } from './utils/formatters';
import { fireCelebrationConfetti, fireEasterEggConfetti } from './utils/celebration';
import { unlockFocusChimeAudio, playFocusChime, playEasterEggChime } from './utils/sound';
import CelebrationToast from './components/common/CelebrationToast';
import WelcomeModal from './components/common/WelcomeModal';

const NAV_ITEMS = [
  { id: 'hub', labelKey: 'nav.hub', icon: Home },
  { id: 'wealth', labelKey: 'nav.wealth', icon: Wallet },
  { id: 'health', labelKey: 'nav.health', icon: HeartPulse },
  { id: 'knowledge', labelKey: 'nav.knowledge', icon: BookOpen },
  { id: 'profile', labelKey: 'nav.profile', icon: User },
];

const VALID_TABS = new Set(NAV_ITEMS.map((item) => item.id));
const DAILY_BUDGET_CHECK_KEY = 'mirko_daily_budget_check';
const FOCUS_SOUND_KEY = 'mirko_focus_sound_enabled';
const WELCOME_SEEN_KEY = 'mirko_welcome_seen';

const hasSeenWelcome = () => {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(WELCOME_SEEN_KEY) === 'true';
  } catch (error) {
    console.error(`Error reading ${WELCOME_SEEN_KEY}:`, error);
    return false;
  }
};

const markWelcomeSeen = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(WELCOME_SEEN_KEY, 'true');
  } catch (error) {
    console.error(`Error writing ${WELCOME_SEEN_KEY}:`, error);
  }
};

const readFocusSoundEnabled = () => {
  if (typeof window === 'undefined') return true;
  try {
    const raw = localStorage.getItem(FOCUS_SOUND_KEY);
    return raw === null ? true : raw === 'true';
  } catch (error) {
    console.error(`Error reading ${FOCUS_SOUND_KEY}:`, error);
    return true;
  }
};

const writeFocusSoundEnabled = (enabled) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(FOCUS_SOUND_KEY, String(Boolean(enabled)));
  } catch (error) {
    console.error(`Error writing ${FOCUS_SOUND_KEY}:`, error);
  }
};

const readDailyBudgetCheckDate = () => {
  if (typeof window === 'undefined') return null;
  try {
    return localStorage.getItem(DAILY_BUDGET_CHECK_KEY);
  } catch (error) {
    console.error(`Error reading ${DAILY_BUDGET_CHECK_KEY}:`, error);
    return null;
  }
};

const writeDailyBudgetCheckDate = (dateKey) => {
  if (typeof window === 'undefined') return;
  try {
    if (dateKey) {
      localStorage.setItem(DAILY_BUDGET_CHECK_KEY, dateKey);
    } else {
      localStorage.removeItem(DAILY_BUDGET_CHECK_KEY);
    }
  } catch (error) {
    console.error(`Error writing ${DAILY_BUDGET_CHECK_KEY}:`, error);
  }
};

const readTabFromHash = () => {
  if (typeof window === 'undefined') return 'hub';
  const slug = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  return VALID_TABS.has(slug) ? slug : 'hub';
};

const createRecordId = (prefix) => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

/**
 * Seed student budgeting demo data on first visit (before hooks read localStorage)
 * without overwriting any existing user collections.
 */
const ensureInitialBudgetSeed = (initialCategories) => {
  if (typeof window === 'undefined') return;
  if (hasSeededRpgStore()) return;

  try {
    const hasAccounts = localStorage.getItem('mirko_accounts') !== null;
    const hasTransactions = localStorage.getItem('mirko_transactions') !== null;
    const hasWidgets = localStorage.getItem('mirko_widget_preferences') !== null;

    if (!hasAccounts && !hasTransactions) {
      const { accounts, transactions } = createMockData();
      localStorage.setItem('mirko_accounts', JSON.stringify(accounts));
      localStorage.setItem('mirko_transactions', JSON.stringify(transactions));
      if (localStorage.getItem('mirko_categories') === null) {
        localStorage.setItem('mirko_categories', JSON.stringify(initialCategories));
      }
      if (!hasWidgets) {
        localStorage.setItem('mirko_widget_preferences', JSON.stringify(DEFAULT_DEMO_WIDGETS));
      }
    }
  } catch (error) {
    console.error('Error seeding initial demo budgeting data:', error);
  }
};

const AppShell = ({ initialCategories }) => {
  const { lang, toggleLang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState(readTabFromHash);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [showWelcome, setShowWelcome] = useState(() => !hasSeenWelcome());
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const toastIdRef = useRef(0);
  const { totalXp, activities, loadDemoRpg, resetRpg, logAction, removeActivityBySourceId } =
    useRpg();

  const {
    data: transactions,
    add: addTransaction,
    update: updateTransaction,
    remove: removeTransaction,
    replaceAll: replaceTransactions,
  } = useLocalStorageCollection('transactions');

  const {
    data: accounts,
    add: addAccount,
    update: updateAccount,
    remove: removeAccount,
    replaceAll: replaceAccounts,
  } = useLocalStorageCollection('accounts');

  const { data: categories, replaceAll: replaceCategories } = useLocalStorageCollection(
    'categories',
    initialCategories
  );

  const {
    data: savingsGoals,
    add: addSavingsGoal,
    update: updateSavingsGoal,
    remove: removeSavingsGoal,
    replaceAll: replaceSavingsGoals,
  } = useLocalStorageCollection('savings_goals');

  const [healthData, setHealthData] = useState(loadOrSeedHealthData);
  const [knowledgeData, setKnowledgeData] = useState(loadOrSeedKnowledgeData);
  const [budgetCheckDate, setBudgetCheckDate] = useState(readDailyBudgetCheckDate);

  // Lifted focus/Pomodoro timer state so Hub "Odak Başlat" can launch & preserve a running session across tabs
  const [focusPresetId, setFocusPresetId] = useState(FOCUS_PRESETS[0].id);
  const [focusCustomPreset, setFocusCustomPreset] = useState(null);
  const [focusTopic, setFocusTopic] = useState('');
  const [focusSecondsLeft, setFocusSecondsLeft] = useState(FOCUS_PRESETS[0].minutes * 60);
  const [focusIsRunning, setFocusIsRunning] = useState(false);
  const [focusSoundEnabled, setFocusSoundEnabled] = useState(readFocusSoundEnabled);

  const activeFocusPreset = useMemo(() => {
    if (focusPresetId === 'custom' && focusCustomPreset) return focusCustomPreset;
    return FOCUS_PRESETS.find((p) => p.id === focusPresetId) || FOCUS_PRESETS[0];
  }, [focusPresetId, focusCustomPreset]);

  useEffect(() => {
    writeFocusSoundEnabled(focusSoundEnabled);
  }, [focusSoundEnabled]);

  const { enabledWidgets, toggleWidget, setWidgets } = useWidgetPreferences();

  const todayKey = toLocalDateKey();
  const isBudgetCheckDoneToday = budgetCheckDate === todayKey;

  const todayWaterMl = useMemo(() => {
    return (healthData?.waterLogs || [])
      .filter((item) => item.dateKey === todayKey)
      .reduce((sum, item) => sum + (Number(item.amountMl) || 0), 0);
  }, [healthData, todayKey]);

  const waterGoalMl = clampWaterGoal(healthData?.waterGoalMl);
  const isWaterGoalReached = todayWaterMl >= waterGoalMl;

  useEffect(() => {
    saveHealthData(healthData);
  }, [healthData]);

  useEffect(() => {
    saveKnowledgeData(knowledgeData);
  }, [knowledgeData]);

  const dismissToast = useCallback(() => {
    clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  useEffect(() => {
    return () => clearTimeout(toastTimerRef.current);
  }, []);

  const showSystemToast = useCallback((payload, durationMs = 3200) => {
    toastIdRef.current += 1;
    const toastId = toastIdRef.current;
    clearTimeout(toastTimerRef.current);
    setToast({ id: toastId, ...payload });
    toastTimerRef.current = setTimeout(() => {
      setToast((current) => (current && current.id === toastId ? null : current));
    }, durationMs);
  }, []);

  const handleActionFeedback = useCallback(
    (result, { showXpToast = true } = {}) => {
      if (!result) return;

      const isCelebration = result.leveledUp || result.unlockedBadges.length > 0;
      if (!isCelebration && !showXpToast) return;

      if (isCelebration) {
        fireCelebrationConfetti();
      }

      showSystemToast(
        {
          kind: 'action',
          activity: result.activity,
          leveledUp: result.leveledUp,
          newLevel: result.newLevel,
          badges: result.unlockedBadges,
        },
        isCelebration ? 5000 : 3200
      );
    },
    [showSystemToast]
  );

  const handleAddTransactionWithRpg = useCallback(
    async (tx) => {
      const created = await addTransaction(tx);

      if (tx && (tx.type === 'income' || tx.type === 'expense')) {
        const sign = tx.type === 'income' ? '+' : '-';
        const hasDesc = Boolean(tx.description);
        const label = hasDesc
          ? tx.description
          : tx.category || (tx.type === 'income' ? 'Gelir' : 'Gider');
        const numericAmount = Number(tx.amount) || 0;
        const amountText = `${sign}${formatCurrency(numericAmount)}`;

        const result = logAction({
          category: 'wealth',
          title: tx.type === 'income' ? 'Gelir Kaydı' : 'Harcama Kaydı',
          description: `${label} kaydedildi (${amountText})`,
          xp: 20,
          source: 'wealth_transaction',
          sourceId: created?.id ?? tx.id,
          demoKey: tx.type === 'income' ? 'wealth_income' : 'wealth_expense',
          demoParams: {
            label,
            sign,
            rawAmount: numericAmount,
            ...(hasDesc ? {} : { rawLabelCategory: tx.category || (tx.type === 'income' ? 'Gelir' : 'Gider') }),
          },
        });

        handleActionFeedback(result, { showXpToast: true });
      }

      return created;
    },
    [addTransaction, logAction, handleActionFeedback]
  );

  const handleDeleteTransaction = useCallback(
    async (id) => {
      await removeTransaction(id);
      removeActivityBySourceId(id);
    },
    [removeTransaction, removeActivityBySourceId]
  );

  const handleContributeGoal = useCallback(
    async (goal, amount) => {
      const numericAmount = Math.round(Number(amount) || 0);
      if (!goal || numericAmount <= 0) return;

      const prevCurrent = Math.max(0, Number(goal.currentAmount) || 0);
      const target = Math.max(1, Number(goal.targetAmount) || 1);
      // Do not allow contributions or XP once a goal is already completed (100%)
      if (prevCurrent >= target) return;

      const nextCurrent = Math.min(target, prevCurrent + numericAmount);
      const appliedAmount = nextCurrent - prevCurrent;
      if (appliedAmount <= 0) return;
      const completedNow = nextCurrent >= target;

      await updateSavingsGoal({ ...goal, currentAmount: nextCurrent });

      const goalDemoKey =
        goal.demoKey ||
        (['goal_emergency', 'goal_summer_trip', 'goal_headphones'].includes(goal.id)
          ? goal.id
          : null);

      if (appliedAmount < MIN_SAVINGS_XP_CONTRIBUTION) {
        showSystemToast({
          kind: 'savings_min',
          rawAmount: appliedAmount,
          rawMin: MIN_SAVINGS_XP_CONTRIBUTION,
          name: goal.name,
          goalDemoKey,
          completedNow,
        });
        return;
      }

      const result = logAction({
        category: 'wealth',
        title: completedNow ? 'Hedef Tamamlandı' : 'Birikim Katkısı',
        description: `${goal.name} hedefine +${formatCurrency(appliedAmount)} eklendi`,
        xp: 30,
        source: 'savings_goal',
        sourceId: goal.id,
        demoKey: completedNow ? 'goal_completed' : 'goal_contribution',
        demoParams: {
          goal: goal.name,
          goalDemoKey,
          rawAmount: appliedAmount,
        },
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [updateSavingsGoal, logAction, handleActionFeedback, showSystemToast]
  );

  const handleDeleteSavingsGoal = useCallback(
    async (id) => {
      await removeSavingsGoal(id);
      removeActivityBySourceId(id);
    },
    [removeSavingsGoal, removeActivityBySourceId]
  );

  // Sync water intake entry into mirko_health_data (shared between Hub Quick Action & Sağlık view)
  const appendWaterEntry = useCallback((amountMl) => {
    const ml = Math.max(1, Math.round(Number(amountMl) || 0));
    const nowIso = new Date().toISOString();
    const entry = {
      id: createRecordId('water'),
      amountMl: ml,
      dateKey: toLocalDateKey(nowIso),
      timestamp: nowIso,
    };
    setHealthData((prev) => ({
      ...prev,
      waterLogs: [entry, ...prev.waterLogs],
    }));
    return entry;
  }, []);

  const handleDeleteWater = useCallback(
    (id) => {
      setHealthData((prev) => ({
        ...prev,
        waterLogs: prev.waterLogs.filter((item) => item.id !== id),
      }));
      removeActivityBySourceId(id);
    },
    [removeActivityBySourceId]
  );

  const handleCompleteBudgetCheck = useCallback(() => {
    const currentDayKey = toLocalDateKey();
    if (budgetCheckDate === currentDayKey) return null;

    setBudgetCheckDate(currentDayKey);
    writeDailyBudgetCheckDate(currentDayKey);

    const result = logAction({
      category: 'wealth',
      title: 'Finans Kontrolü',
      description: 'Günlük harcama özeti gözden geçirildi',
      xp: 25,
      source: 'hub_quick_action',
      demoKey: 'quick_budget_check',
    });

    return result;
  }, [budgetCheckDate, logAction]);

  const handleUpdateWaterGoal = useCallback((nextGoalMl) => {
    setHealthData((prev) => ({
      ...prev,
      waterGoalMl: clampWaterGoal(nextGoalMl),
    }));
  }, []);

  const handleLogWater = useCallback(
    (amountMl, { showXpToast = true } = {}) => {
      const ml = Math.max(1, Math.round(Number(amountMl) || 0));
      const maxWaterMl = getMaxDailyWaterMl(waterGoalMl);
      const remainingToMax = Math.max(0, maxWaterMl - todayWaterMl);

      if (remainingToMax <= 0) {
        showSystemToast({ kind: 'water_limit_reached', max: maxWaterMl }, 4000);
        return { result: null, xpAwarded: false, limitReached: true };
      }

      const appliedMl = Math.min(ml, remainingToMax);
      const canAwardXp = todayWaterMl < waterGoalMl;
      const waterEntry = appendWaterEntry(appliedMl);

      if (!canAwardXp) {
        if (showXpToast) {
          showSystemToast({ kind: 'water_goal_done', ml: appliedMl });
        }
        return { result: null, xpAwarded: false, limitReached: false };
      }

      const result = logAction({
        category: 'health',
        title: 'Su Kaydı',
        description: `${appliedMl} ml su içildi`,
        xp: 20,
        source: 'health_water',
        sourceId: waterEntry.id,
        demoKey: 'quick_water_log',
        demoParams: { amount: appliedMl },
      });

      if (showXpToast) {
        handleActionFeedback(result, { showXpToast: true });
      }
      return { result, xpAwarded: true, limitReached: false };
    },
    [todayWaterMl, waterGoalMl, appendWaterEntry, logAction, handleActionFeedback, showSystemToast]
  );

  const handleLogSleep = useCallback(
    ({ hours, note }) => {
      const safeHours = Number(hours);
      if (!Number.isFinite(safeHours) || safeHours <= 0) return;

      const nowIso = new Date().toISOString();
      const entry = {
        id: createRecordId('sleep'),
        hours: safeHours,
        note: note || '',
        dateKey: toLocalDateKey(nowIso),
        timestamp: nowIso,
      };
      setHealthData((prev) => ({
        ...prev,
        sleepLogs: [entry, ...prev.sleepLogs],
      }));

      const hoursText = safeHours.toLocaleString('tr-TR', { maximumFractionDigits: 1 });
      const result = logAction({
        category: 'health',
        title: 'Uyku Kaydı',
        description: note ? `${hoursText} saat uyku (${note})` : `${hoursText} saat uyku kaydedildi`,
        xp: 25,
        source: 'health_sleep',
        sourceId: entry.id,
        demoKey: note ? 'sleep_log_note' : 'sleep_log',
        demoParams: note ? { hours: safeHours, note } : { hours: safeHours },
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [logAction, handleActionFeedback]
  );

  const handleDeleteSleep = useCallback(
    (id) => {
      setHealthData((prev) => ({
        ...prev,
        sleepLogs: prev.sleepLogs.filter((item) => item.id !== id),
      }));
      removeActivityBySourceId(id);
    },
    [removeActivityBySourceId]
  );

  const handleAddHealthActivity = useCallback(
    ({ tag, title, durationMin, mealType, note }) => {
      const nowIso = new Date().toISOString();
      const isNutrition = tag === 'nutrition';
      const tagLabel = HEALTH_TAG_MAP[tag]?.label || 'Aktivite';
      const mealKey = mealType || 'snack';
      const entry = {
        id: createRecordId('hact'),
        tag,
        title,
        ...(isNutrition
          ? { mealType: mealKey }
          : { durationMin: Number(durationMin) || 0 }),
        note: note || '',
        dateKey: toLocalDateKey(nowIso),
        timestamp: nowIso,
      };
      setHealthData((prev) => ({
        ...prev,
        activityLogs: [entry, ...prev.activityLogs],
      }));

      const description = isNutrition
        ? `${entry.mealType} · ${title}`
        : `${title} · ${entry.durationMin} dk`;

      const result = logAction({
        category: 'health',
        title: tagLabel,
        description,
        xp: 30,
        source: 'health_activity',
        sourceId: entry.id,
        demoKey: isNutrition ? 'health_nutrition' : 'health_exercise',
        demoParams: isNutrition
          ? { mealKey, description: title }
          : { activity: title, duration: entry.durationMin },
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [logAction, handleActionFeedback]
  );

  const handleDeleteHealthActivity = useCallback(
    (id) => {
      setHealthData((prev) => ({
        ...prev,
        activityLogs: prev.activityLogs.filter((item) => item.id !== id),
      }));
      removeActivityBySourceId(id);
    },
    [removeActivityBySourceId]
  );

  const focusSoundEnabledRef = useRef(focusSoundEnabled);

  useEffect(() => {
    focusSoundEnabledRef.current = focusSoundEnabled;
  }, [focusSoundEnabled]);

  const handleCompleteFocusSession = useCallback(
    ({ preset, topic }) => {
      if (!preset) return;
      if (focusSoundEnabledRef.current) {
        playFocusChime();
      }
      if (preset.isBreak) {
        showSystemToast({ kind: 'break_done' });
        return;
      }

      const nowIso = new Date().toISOString();
      const entry = {
        id: createRecordId('focus'),
        presetId: preset.id,
        label: preset.label,
        durationMin: preset.minutes,
        topic: topic || '',
        dateKey: toLocalDateKey(nowIso),
        timestamp: nowIso,
      };
      setKnowledgeData((prev) => ({
        ...prev,
        focusSessions: [entry, ...prev.focusSessions],
      }));

      const result = logAction({
        category: 'knowledge',
        title: 'Odak Oturumu',
        description: topic
          ? `${preset.minutes} dk odak: ${topic}`
          : `${preset.minutes} dakikalık odak bloğu tamamlandı`,
        xp: preset.xp || 35,
        source: 'knowledge_focus',
        sourceId: entry.id,
        demoKey: topic ? 'focus_session' : 'focus_session_untitled',
        demoParams: topic
          ? { minutes: preset.minutes, topic }
          : { minutes: preset.minutes },
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [logAction, handleActionFeedback, showSystemToast]
  );

  const handleDeleteFocusSession = useCallback(
    (id) => {
      setKnowledgeData((prev) => ({
        ...prev,
        focusSessions: prev.focusSessions.filter((item) => item.id !== id),
      }));
      removeActivityBySourceId(id);
    },
    [removeActivityBySourceId]
  );

  const handleAddLearningLog = useCallback(
    ({ tag, title, amountValue, amountUnit }) => {
      const nowIso = new Date().toISOString();
      const tagLabel = LEARNING_TAG_MAP[tag]?.label || 'Öğrenme';
      const isPages = amountUnit === 'pages' || amountUnit === 'sayfa';
      const unitKey = isPages ? 'pages' : 'minutes';
      const minutesEquivalent = isPages
        ? Math.max(1, Math.round(amountValue * 1.5))
        : amountValue;

      const entry = {
        id: createRecordId('learn'),
        tag,
        title,
        amountValue,
        amountUnit: unitKey,
        minutesEquivalent,
        dateKey: toLocalDateKey(nowIso),
        timestamp: nowIso,
      };
      setKnowledgeData((prev) => ({
        ...prev,
        learningLogs: [entry, ...prev.learningLogs],
      }));

      const result = logAction({
        category: 'knowledge',
        title: tagLabel,
        description: `${title} (${amountValue} ${unitKey})`,
        xp: 25,
        source: 'knowledge_log',
        sourceId: entry.id,
        demoKey: 'learning_log',
        demoParams: { tagKey: tag, entryTitle: title, amount: amountValue, unitKey },
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [logAction, handleActionFeedback]
  );

  const handleDeleteLearningLog = useCallback(
    (id) => {
      setKnowledgeData((prev) => ({
        ...prev,
        learningLogs: prev.learningLogs.filter((item) => item.id !== id),
      }));
      removeActivityBySourceId(id);
    },
    [removeActivityBySourceId]
  );

  const focusTopicRef = useRef(focusTopic);
  const focusPresetRef = useRef(activeFocusPreset);
  const completeFocusRef = useRef(handleCompleteFocusSession);

  useEffect(() => {
    focusTopicRef.current = focusTopic;
    focusPresetRef.current = activeFocusPreset;
    completeFocusRef.current = handleCompleteFocusSession;
  }, [focusTopic, activeFocusPreset, handleCompleteFocusSession]);

  // Countdown tick runs at AppShell level so switching tabs keeps an active focus session running
  useEffect(() => {
    if (!focusIsRunning) return undefined;

    const intervalId = setInterval(() => {
      setFocusSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(intervalId);
          setFocusIsRunning(false);
          const preset = focusPresetRef.current;
          completeFocusRef.current({
            preset,
            topic: focusTopicRef.current.trim(),
          });
          return preset.minutes * 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(intervalId);
  }, [focusIsRunning]);

  const handleSelectFocusPreset = useCallback((preset) => {
    setFocusIsRunning(false);
    setFocusPresetId(preset.id);
    setFocusSecondsLeft(preset.minutes * 60);
  }, []);

  const handleSetCustomFocusMinutes = useCallback((minutes) => {
    const parsed = Math.round(Number(minutes));
    if (!Number.isFinite(parsed) || parsed < 5 || parsed > 120) return false;
    const customPreset = {
      id: 'custom',
      label: `${parsed} dk Özel`,
      minutes: parsed,
      isBreak: false,
      xp: 35,
      bgClass: 'bg-sun',
    };
    setFocusIsRunning(false);
    setFocusCustomPreset(customPreset);
    setFocusPresetId('custom');
    setFocusSecondsLeft(parsed * 60);
    return true;
  }, []);

  const handleToggleFocusSound = useCallback(() => {
    setFocusSoundEnabled((prev) => !prev);
  }, []);

  const handleToggleFocusTimer = useCallback(() => {
    setFocusIsRunning((prev) => {
      if (!prev) {
        unlockFocusChimeAudio();
      }
      return !prev;
    });
  }, []);

  const handleResetFocusTimer = useCallback(() => {
    setFocusIsRunning(false);
    setFocusSecondsLeft(activeFocusPreset.minutes * 60);
  }, [activeFocusPreset]);

  const handleNavigate = useCallback((tabId) => {
    const target = VALID_TABS.has(tabId) ? tabId : 'hub';
    setActiveTab(target);
    if (typeof window !== 'undefined' && window.location.hash !== `#${target}`) {
      window.history.replaceState(null, '', `#${target}`);
    }
  }, []);

  const handleLaunchFocusFromHub = useCallback(() => {
    if (!focusIsRunning) {
      unlockFocusChimeAudio();
      setFocusIsRunning(true);
    }
    handleNavigate('knowledge');
  }, [focusIsRunning, handleNavigate]);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(readTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Secret Easter Egg #2: typing "mirko" outside form inputs triggers a signature toast (0 XP)
  useEffect(() => {
    let buffer = '';
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable ||
          (typeof target.closest === 'function' &&
            target.closest('input, textarea, select, [contenteditable="true"]')))
      ) {
        return;
      }
      if (typeof event.key !== 'string' || event.key.length !== 1) return;

      buffer = (buffer + event.key.toLowerCase()).slice(-5);
      if (buffer === 'mirko') {
        buffer = '';
        fireEasterEggConfetti();
        playEasterEggChime();
        showSystemToast({ kind: 'secret_mirko' }, 5000);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSystemToast]);

  const handleLoadMockData = () => {
    const { accounts: demoAccounts, transactions: demoTransactions } = createMockData();
    replaceAccounts(demoAccounts);
    replaceTransactions(demoTransactions);
    replaceCategories(initialCategories);
    replaceSavingsGoals(createDemoSavingsGoals());
    setHealthData(createDemoHealthData());
    setKnowledgeData(createDemoKnowledgeData());
    setBudgetCheckDate(null);
    writeDailyBudgetCheckDate(null);
    setFocusIsRunning(false);
    setFocusCustomPreset(null);
    setFocusPresetId(FOCUS_PRESETS[0].id);
    setFocusSecondsLeft(FOCUS_PRESETS[0].minutes * 60);
    setFocusTopic('');
    setWidgets(DEFAULT_DEMO_WIDGETS);
    loadDemoRpg();
    showSystemToast({ kind: 'demo_loaded' });
  };

  const handleResetData = () => {
    replaceTransactions([]);
    replaceAccounts([]);
    replaceCategories(initialCategories);
    replaceSavingsGoals([]);
    setHealthData(createEmptyHealthData());
    setKnowledgeData(createEmptyKnowledgeData());
    setBudgetCheckDate(null);
    writeDailyBudgetCheckDate(null);
    setFocusIsRunning(false);
    setFocusCustomPreset(null);
    setFocusPresetId(FOCUS_PRESETS[0].id);
    setFocusSecondsLeft(FOCUS_PRESETS[0].minutes * 60);
    setFocusTopic('');
    setWidgets([]);
    resetRpg();
    showSystemToast({ kind: 'data_reset' });
  };

  const handleCloseWelcome = useCallback(() => {
    markWelcomeSeen();
    setShowWelcome(false);
  }, []);

  const handleExploreWithDemo = () => {
    markWelcomeSeen();
    setShowWelcome(false);
    const isAppEmpty =
      totalXp === 0 &&
      activities.length === 0 &&
      transactions.length === 0 &&
      accounts.length === 0 &&
      savingsGoals.length === 0 &&
      (healthData?.waterLogs?.length || 0) === 0 &&
      (healthData?.sleepLogs?.length || 0) === 0 &&
      (healthData?.activityLogs?.length || 0) === 0 &&
      (knowledgeData?.focusSessions?.length || 0) === 0 &&
      (knowledgeData?.learningLogs?.length || 0) === 0;
    if (isAppEmpty) {
      handleLoadMockData();
    }
  };

  const handleStartFresh = () => {
    markWelcomeSeen();
    setShowWelcome(false);
    handleResetData();
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'wealth':
        return (
          <WealthView
            transactions={transactions}
            onAddTransaction={handleAddTransactionWithRpg}
            onUpdateTransaction={updateTransaction}
            onDeleteTransaction={handleDeleteTransaction}
            accounts={accounts}
            onAddAccount={addAccount}
            onUpdateAccount={updateAccount}
            onDeleteAccount={removeAccount}
            categories={categories}
            privacyMode={privacyMode}
            enabledWidgets={enabledWidgets}
            onToggleWidget={toggleWidget}
            onReorderWidgets={setWidgets}
            savingsGoals={savingsGoals}
            onAddGoal={addSavingsGoal}
            onContributeGoal={handleContributeGoal}
            onDeleteGoal={handleDeleteSavingsGoal}
          />
        );
      case 'health':
        return (
          <HealthView
            healthData={healthData}
            onUpdateWaterGoal={handleUpdateWaterGoal}
            onLogWater={handleLogWater}
            onDeleteWater={handleDeleteWater}
            onLogSleep={handleLogSleep}
            onDeleteSleep={handleDeleteSleep}
            onAddActivity={handleAddHealthActivity}
            onDeleteActivity={handleDeleteHealthActivity}
          />
        );
      case 'knowledge':
        return (
          <KnowledgeView
            knowledgeData={knowledgeData}
            focusTimer={{
              presetId: focusPresetId,
              activePreset: activeFocusPreset,
              topic: focusTopic,
              secondsLeft: focusSecondsLeft,
              isRunning: focusIsRunning,
              soundEnabled: focusSoundEnabled,
              onToggleSound: handleToggleFocusSound,
              onSelectPreset: handleSelectFocusPreset,
              onSetCustomMinutes: handleSetCustomFocusMinutes,
              onChangeTopic: setFocusTopic,
              onToggleRunning: handleToggleFocusTimer,
              onReset: handleResetFocusTimer,
            }}
            onAddLearningLog={handleAddLearningLog}
            onDeleteLearningLog={handleDeleteLearningLog}
            onDeleteFocusSession={handleDeleteFocusSession}
          />
        );
      case 'profile':
        return <ProfileView />;
      case 'hub':
      default:
        return (
          <HubView
            onNavigate={handleNavigate}
            onActionFeedback={handleActionFeedback}
            isBudgetCheckDoneToday={isBudgetCheckDoneToday}
            onCompleteBudgetCheck={handleCompleteBudgetCheck}
            isWaterGoalReached={isWaterGoalReached}
            waterGoalMl={waterGoalMl}
            todayWaterMl={todayWaterMl}
            onQuickWater={(ml) => handleLogWater(ml, { showXpToast: false })}
            focusMinutes={activeFocusPreset.minutes}
            isFocusRunning={focusIsRunning}
            onLaunchFocus={handleLaunchFocusFromHub}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink font-sans pb-24 md:pb-12">
      {/* Header */}
      <header className="sticky top-0 bg-cream/95 backdrop-blur-sm border-b-2 border-ink z-40">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 lg:gap-5 min-w-0">
            <button
              type="button"
              onClick={() => handleNavigate('hub')}
              className="flex items-center gap-2 shrink-0 focus:outline-none"
            >
              <span className="w-10 h-10 rounded-xl bg-card border-2 border-ink shadow-brutal-sm flex items-center justify-center p-0.5 overflow-hidden shrink-0">
                <img
                  src={MEDIA.logo}
                  alt={t('brand.logoAlt')}
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-ink">
                {t('brand.name')}
              </span>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-1.5" aria-label={t('nav.ariaDesktop')}>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3.5 py-1.5 rounded-xl border-2 text-xs lg:text-sm font-semibold whitespace-nowrap transition-all ${isActive
                        ? 'bg-lime border-ink shadow-brutal-sm text-ink'
                        : 'bg-transparent border-transparent text-ink/70 hover:text-ink hover:bg-card hover:border-ink'
                      }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLoadMockData}
              className="nb-btn inline-flex items-center gap-1.5 p-2 xl:px-3 xl:py-1.5 text-xs bg-lime text-ink hover:bg-lime/80 whitespace-nowrap"
              title={t('actions.loadDemoTitle')}
              aria-label={t('actions.loadDemoTitle')}
            >
              <Database className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline">{t('actions.loadDemo')}</span>
            </button>
            <button
              type="button"
              onClick={handleResetData}
              className="nb-btn inline-flex items-center gap-1.5 p-2 xl:px-3 xl:py-1.5 text-xs bg-coral text-ink hover:bg-coral/85 whitespace-nowrap"
              title={t('actions.resetTitle')}
              aria-label={t('actions.resetTitle')}
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline">{t('actions.reset')}</span>
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="nb-btn px-2 py-2 sm:px-2.5 bg-card hover:bg-sun text-[11px] font-display font-bold tracking-[0.04em] text-ink shrink-0 whitespace-nowrap leading-none"
              title={t('actions.switchLang')}
              aria-label={t('actions.switchLang')}
            >
              <span className={lang === 'tr' ? 'underline decoration-2 underline-offset-2' : 'opacity-50'}>
                TR
              </span>
              <span className="mx-0.5 opacity-40">/</span>
              <span className={lang === 'en' ? 'underline decoration-2 underline-offset-2' : 'opacity-50'}>
                EN
              </span>
            </button>
            <button
              type="button"
              onClick={() => setPrivacyMode(!privacyMode)}
              className={`nb-btn p-2 shrink-0 ${privacyMode ? 'bg-sun text-ink' : 'bg-card text-ink hover:bg-cream'
                }`}
              title={privacyMode ? t('actions.showBalances') : t('actions.hideBalances')}
              aria-label={privacyMode ? t('actions.showBalances') : t('actions.hideBalances')}
            >
              {privacyMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={() => setShowWelcome(true)}
              className="nb-btn p-2 bg-card text-ink hover:bg-sun shrink-0"
              title={t('actions.aboutMirko')}
              aria-label={t('actions.aboutMirko')}
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-3 sm:px-6 pt-6">
        {renderContent()}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t-2 border-ink z-40"
        aria-label={t('nav.ariaMobile')}
      >
        <div className="max-w-md mx-auto flex justify-around items-center h-16 px-1.5 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center justify-center flex-1 min-w-0 py-1.5 px-1 rounded-xl border-2 transition-colors ${isActive
                    ? 'bg-lime border-ink text-ink shadow-brutal-sm'
                    : 'border-transparent text-ink/65 hover:text-ink'
                  }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="text-[10px] sm:text-[11px] font-semibold mt-0.5 truncate max-w-full">
                  {t(item.labelKey)}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      {/* Global Neo-brutalist Toast (top-right, below sticky header) */}
      <CelebrationToast toast={toast} onClose={dismissToast} />
      {/* One-time Welcome / About Mirko Modal */}
      <WelcomeModal
        isOpen={showWelcome}
        onClose={handleCloseWelcome}
        onExploreDemo={handleExploreWithDemo}
        onStartFresh={handleStartFresh}
      />
    </div>
  );
};

const App = () => {
  const initialCategories = useMemo(
    () => [...DEFAULT_INCOME_CATEGORIES, ...DEFAULT_EXPENSE_CATEGORIES],
    []
  );

  // Seed initial student budgeting demo data and savings goals once before hooks read localStorage
  useState(() => {
    ensureInitialBudgetSeed(initialCategories);
    ensureInitialSavingsGoalsSeed();
    return true;
  });

  return (
    <LanguageProvider>
      <RpgProvider>
        <AppShell initialCategories={initialCategories} />
      </RpgProvider>
    </LanguageProvider>
  );
};

export default App;
