import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  Home,
  Wallet,
  HeartPulse,
  BookOpen,
  User,
  Eye,
  EyeOff,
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
} from './data/savingsGoals';
import {
  loadOrSeedHealthData,
  saveHealthData,
  createDemoHealthData,
  createEmptyHealthData,
  HEALTH_TAG_MAP,
} from './data/healthData';
import {
  loadOrSeedKnowledgeData,
  saveKnowledgeData,
  createDemoKnowledgeData,
  createEmptyKnowledgeData,
  LEARNING_TAG_MAP,
} from './data/knowledgeData';
import { RpgProvider, useRpg } from './rpg/RpgContext';
import { RPG_STAT_META, formatLevelDative } from './rpg/rpgConfig';
import { toLocalDateKey } from './rpg/rpgDemoData';
import { hasSeededRpgStore } from './rpg/rpgStorage';
import { MEDIA } from './data/media';
import { formatCurrency } from './utils/formatters';
import { fireCelebrationConfetti } from './utils/celebration';
import CelebrationToast from './components/common/CelebrationToast';

const NAV_ITEMS = [
  { id: 'hub', label: 'Bugün', icon: Home },
  { id: 'wealth', label: 'Finans', icon: Wallet },
  { id: 'health', label: 'Sağlık', icon: HeartPulse },
  { id: 'knowledge', label: 'Bilgi', icon: BookOpen },
  { id: 'profile', label: 'Profil', icon: User },
];

const VALID_TABS = new Set(NAV_ITEMS.map((item) => item.id));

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
  const [activeTab, setActiveTab] = useState(readTabFromHash);
  const [privacyMode, setPrivacyMode] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);
  const toastIdRef = useRef(0);
  const { loadDemoRpg, resetRpg, logAction } = useRpg();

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

  const { enabledWidgets, toggleWidget, setWidgets } = useWidgetPreferences();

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

  const handleActionFeedback = useCallback((result, { showXpToast = true } = {}) => {
    if (!result) return;

    const isCelebration = result.leveledUp || result.unlockedBadges.length > 0;
    if (!isCelebration && !showXpToast) return;

    toastIdRef.current += 1;
    const toastId = toastIdRef.current;

    if (isCelebration) {
      fireCelebrationConfetti();
    }

    const categoryMeta = RPG_STAT_META[result.activity.category] || RPG_STAT_META.wealth;
    const badgeNames = result.unlockedBadges.map((b) => b.title).join(', ');
    const toastTitle = result.leveledUp
      ? `Seviye ${formatLevelDative(result.newLevel)} Ulaştın!`
      : result.unlockedBadges.length > 0
      ? 'Yeni Rozet Kazandın!'
      : `+${result.activity.xp} ${categoryMeta.label} XP`;
    const toastSubtitle =
      result.leveledUp && badgeNames
        ? `+${result.activity.xp} XP kazandın ve yeni rozet açtın.`
        : result.leveledUp
        ? `${result.activity.title} ile seviye atladın (+${result.activity.xp} XP).`
        : result.unlockedBadges.length > 0
        ? `${result.activity.title} tamamlandı (+${result.activity.xp} XP).`
        : result.activity.description || result.activity.title;

    clearTimeout(toastTimerRef.current);
    setToast({
      id: toastId,
      leveledUp: result.leveledUp,
      category: result.activity.category,
      variant: isCelebration ? 'celebration' : 'card',
      title: toastTitle,
      subtitle: toastSubtitle,
      badges: result.unlockedBadges,
    });

    toastTimerRef.current = setTimeout(
      () => {
        setToast((current) => (current && current.id === toastId ? null : current));
      },
      isCelebration ? 5000 : 3200
    );
  }, []);

  const handleAddTransactionWithRpg = useCallback(
    async (tx) => {
      const created = await addTransaction(tx);

      if (tx && (tx.type === 'income' || tx.type === 'expense')) {
        const sign = tx.type === 'income' ? '+' : '-';
        const label = tx.description || tx.category || (tx.type === 'income' ? 'Gelir' : 'Gider');
        const amountText = `${sign}${formatCurrency(Number(tx.amount) || 0)}`;

        const result = logAction({
          category: 'wealth',
          title: tx.type === 'income' ? 'Gelir Kaydı' : 'Harcama Kaydı',
          description: `${label} kaydedildi (${amountText})`,
          xp: 20,
          source: 'wealth_transaction',
        });

        handleActionFeedback(result, { showXpToast: true });
      }

      return created;
    },
    [addTransaction, logAction, handleActionFeedback]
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

      const result = logAction({
        category: 'wealth',
        title: completedNow ? 'Hedef Tamamlandı' : 'Birikim Katkısı',
        description: `${goal.name} hedefine +${formatCurrency(appliedAmount)} eklendi`,
        xp: 30,
        source: 'savings_goal',
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [updateSavingsGoal, logAction, handleActionFeedback]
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
  }, []);

  const handleDeleteWater = useCallback((id) => {
    setHealthData((prev) => ({
      ...prev,
      waterLogs: prev.waterLogs.filter((item) => item.id !== id),
    }));
  }, []);

  const appendQuickWorkout = useCallback(() => {
    const nowIso = new Date().toISOString();
    const entry = {
      id: createRecordId('hact'),
      tag: 'exercise',
      title: 'Hızlı Egzersiz',
      durationMin: 20,
      note: 'Bugün ekranından eklendi',
      dateKey: toLocalDateKey(nowIso),
      timestamp: nowIso,
    };
    setHealthData((prev) => ({
      ...prev,
      activityLogs: [entry, ...prev.activityLogs],
    }));
  }, []);

  const appendQuickFocus = useCallback(() => {
    const nowIso = new Date().toISOString();
    const entry = {
      id: createRecordId('focus'),
      presetId: 'focus_15',
      label: '15 dk Hızlı',
      durationMin: 15,
      topic: 'Hızlı Odak Oturumu',
      dateKey: toLocalDateKey(nowIso),
      timestamp: nowIso,
    };
    setKnowledgeData((prev) => ({
      ...prev,
      focusSessions: [entry, ...prev.focusSessions],
    }));
  }, []);

  const handleLogWater = useCallback(
    (amountMl) => {
      const ml = Math.max(1, Math.round(Number(amountMl) || 0));
      appendWaterEntry(ml);

      const result = logAction({
        category: 'health',
        title: 'Su Kaydı',
        description: `${ml} ml su içildi`,
        xp: 20,
        source: 'health_water',
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [appendWaterEntry, logAction, handleActionFeedback]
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
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [logAction, handleActionFeedback]
  );

  const handleDeleteSleep = useCallback((id) => {
    setHealthData((prev) => ({
      ...prev,
      sleepLogs: prev.sleepLogs.filter((item) => item.id !== id),
    }));
  }, []);

  const handleAddHealthActivity = useCallback(
    ({ tag, title, durationMin, note }) => {
      const nowIso = new Date().toISOString();
      const tagLabel = HEALTH_TAG_MAP[tag]?.label || 'Aktivite';
      const entry = {
        id: createRecordId('hact'),
        tag,
        title,
        durationMin,
        note: note || '',
        dateKey: toLocalDateKey(nowIso),
        timestamp: nowIso,
      };
      setHealthData((prev) => ({
        ...prev,
        activityLogs: [entry, ...prev.activityLogs],
      }));

      const result = logAction({
        category: 'health',
        title: tagLabel,
        description: `${title} (${durationMin} dk)`,
        xp: 30,
        source: 'health_activity',
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [logAction, handleActionFeedback]
  );

  const handleDeleteHealthActivity = useCallback((id) => {
    setHealthData((prev) => ({
      ...prev,
      activityLogs: prev.activityLogs.filter((item) => item.id !== id),
    }));
  }, []);

  const handleCompleteFocusSession = useCallback(
    ({ preset, topic }) => {
      if (!preset) return;
      if (preset.isBreak) {
        toastIdRef.current += 1;
        const toastId = toastIdRef.current;
        clearTimeout(toastTimerRef.current);
        setToast({
          id: toastId,
          leveledUp: false,
          category: 'health',
          variant: 'card',
          title: 'Mola Tamamlandı',
          subtitle: 'Kısa dinlenme bitti. Yeni odak bloğuna hazırsın.',
          badges: [],
        });
        toastTimerRef.current = setTimeout(() => {
          setToast((current) => (current && current.id === toastId ? null : current));
        }, 3200);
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
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [logAction, handleActionFeedback]
  );

  const handleAddLearningLog = useCallback(
    ({ tag, title, amountValue, amountUnit }) => {
      const nowIso = new Date().toISOString();
      const tagLabel = LEARNING_TAG_MAP[tag]?.label || 'Öğrenme';
      const minutesEquivalent =
        amountUnit === 'sayfa'
          ? Math.max(1, Math.round(amountValue * 1.5))
          : amountValue;

      const entry = {
        id: createRecordId('learn'),
        tag,
        title,
        amountValue,
        amountUnit,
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
        description: `${title} (${amountValue} ${amountUnit})`,
        xp: 25,
        source: 'knowledge_log',
      });

      handleActionFeedback(result, { showXpToast: true });
    },
    [logAction, handleActionFeedback]
  );

  const handleDeleteLearningLog = useCallback((id) => {
    setKnowledgeData((prev) => ({
      ...prev,
      learningLogs: prev.learningLogs.filter((item) => item.id !== id),
    }));
  }, []);

  const handleNavigate = useCallback((tabId) => {
    const target = VALID_TABS.has(tabId) ? tabId : 'hub';
    setActiveTab(target);
    if (typeof window !== 'undefined' && window.location.hash !== `#${target}`) {
      window.history.replaceState(null, '', `#${target}`);
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveTab(readTabFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleLoadMockData = () => {
    const { accounts: demoAccounts, transactions: demoTransactions } = createMockData();
    replaceAccounts(demoAccounts);
    replaceTransactions(demoTransactions);
    replaceCategories(initialCategories);
    replaceSavingsGoals(createDemoSavingsGoals());
    setHealthData(createDemoHealthData());
    setKnowledgeData(createDemoKnowledgeData());
    setWidgets(DEFAULT_DEMO_WIDGETS);
    dismissToast();
    loadDemoRpg();
  };

  const handleResetData = () => {
    replaceTransactions([]);
    replaceAccounts([]);
    replaceCategories(initialCategories);
    replaceSavingsGoals([]);
    setHealthData(createEmptyHealthData());
    setKnowledgeData(createEmptyKnowledgeData());
    setWidgets([]);
    dismissToast();
    resetRpg();
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'wealth':
        return (
          <WealthView
            transactions={transactions}
            onAddTransaction={handleAddTransactionWithRpg}
            onUpdateTransaction={updateTransaction}
            onDeleteTransaction={removeTransaction}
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
            onDeleteGoal={removeSavingsGoal}
          />
        );
      case 'health':
        return (
          <HealthView
            healthData={healthData}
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
            onCompleteFocusSession={handleCompleteFocusSession}
            onAddLearningLog={handleAddLearningLog}
            onDeleteLearningLog={handleDeleteLearningLog}
          />
        );
      case 'profile':
        return (
          <ProfileView
            onLoadDemoData={handleLoadMockData}
            onResetAllData={handleResetData}
          />
        );
      case 'hub':
      default:
        return (
          <HubView
            onNavigate={handleNavigate}
            onActionFeedback={handleActionFeedback}
            onQuickWater={appendWaterEntry}
            onQuickWorkout={appendQuickWorkout}
            onQuickFocus={appendQuickFocus}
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
                  alt="Mirko logosu"
                  className="w-full h-full object-contain"
                />
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-ink">
                Mirko
              </span>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1 lg:gap-1.5" aria-label="Ana menü">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavigate(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`inline-flex items-center gap-1.5 px-2.5 lg:px-3.5 py-1.5 rounded-xl border-2 text-xs lg:text-sm font-semibold whitespace-nowrap transition-all ${
                      isActive
                        ? 'bg-lime border-ink shadow-brutal-sm text-ink'
                        : 'bg-transparent border-transparent text-ink/70 hover:text-ink hover:bg-card hover:border-ink'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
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
              title="Demo verilerini yükle"
              aria-label="Demo verilerini yükle"
            >
              <Database className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline">Demo Yükle</span>
            </button>
            <button
              type="button"
              onClick={handleResetData}
              className="nb-btn inline-flex items-center gap-1.5 p-2 xl:px-3 xl:py-1.5 text-xs bg-coral text-ink hover:bg-coral/85 whitespace-nowrap"
              title="Tüm verileri sıfırla"
              aria-label="Tüm verileri sıfırla"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span className="hidden xl:inline">Sıfırla</span>
            </button>
            <button
              type="button"
              onClick={() => setPrivacyMode(!privacyMode)}
              className={`nb-btn p-2 shrink-0 ${
                privacyMode ? 'bg-sun text-ink' : 'bg-card text-ink hover:bg-cream'
              }`}
              title={privacyMode ? 'Bakiyeleri göster' : 'Bakiyeleri gizle'}
              aria-label={privacyMode ? 'Bakiyeleri göster' : 'Bakiyeleri gizle'}
            >
              {privacyMode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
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
        aria-label="Mobil menü"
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
                className={`flex flex-col items-center justify-center flex-1 min-w-0 py-1.5 px-1 rounded-xl border-2 transition-colors ${
                  isActive
                    ? 'bg-lime border-ink text-ink shadow-brutal-sm'
                    : 'border-transparent text-ink/65 hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" />
                <span className="text-[10px] sm:text-[11px] font-semibold mt-0.5 truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
      {/* Global Neo-brutalist Toast (top-right, below sticky header) */}
      <CelebrationToast toast={toast} onClose={dismissToast} />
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
    <RpgProvider>
      <AppShell initialCategories={initialCategories} />
    </RpgProvider>
  );
};

export default App;
