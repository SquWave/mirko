import React, { useState, useEffect, useMemo, useCallback } from 'react';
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
import { RpgProvider, useRpg } from './rpg/RpgContext';
import { hasSeededRpgStore } from './rpg/rpgStorage';
import { MEDIA } from './data/media';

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
  const { loadDemoRpg, resetRpg } = useRpg();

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

  const { enabledWidgets, toggleWidget, setWidgets } = useWidgetPreferences();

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
    setWidgets(DEFAULT_DEMO_WIDGETS);
    loadDemoRpg();
  };

  const handleResetData = () => {
    replaceTransactions([]);
    replaceAccounts([]);
    replaceCategories(initialCategories);
    setWidgets([]);
    resetRpg();
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'wealth':
        return (
          <WealthView
            transactions={transactions}
            onAddTransaction={addTransaction}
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
          />
        );
      case 'health':
        return <HealthView />;
      case 'knowledge':
        return <KnowledgeView />;
      case 'profile':
        return <ProfileView onLoadDemoData={handleLoadMockData} />;
      case 'hub':
      default:
        return <HubView onNavigate={handleNavigate} />;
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
    </div>
  );
};

const App = () => {
  const initialCategories = useMemo(
    () => [...DEFAULT_INCOME_CATEGORIES, ...DEFAULT_EXPENSE_CATEGORIES],
    []
  );

  // Seed initial student budgeting demo data once before RpgProvider sets mirko_rpg_meta
  useState(() => {
    ensureInitialBudgetSeed(initialCategories);
    return true;
  });

  return (
    <RpgProvider>
      <AppShell initialCategories={initialCategories} />
    </RpgProvider>
  );
};

export default App;
