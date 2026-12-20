import React, { useState, useMemo } from 'react';
import { LayoutDashboard, Wallet, BarChart3, Eye, EyeOff, Database, RotateCcw } from 'lucide-react';
import Dashboard from './components/Dashboard';
import WalletComponent from './components/Wallet';
import Statistics from './components/Statistics';
import { useLocalStorageCollection } from './hooks/useLocalStorageCollection';
import { useWidgetPreferences } from './hooks/useWidgetPreferences';
import { DEFAULT_INCOME_CATEGORIES, DEFAULT_EXPENSE_CATEGORIES } from './data/defaultCategories';
import { createMockData, DEFAULT_DEMO_WIDGETS } from './data/mockData';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Özet', icon: LayoutDashboard },
  { id: 'wallet', label: 'Cüzdan', icon: Wallet },
  { id: 'statistics', label: 'Analiz', icon: BarChart3 },
];

const App = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [privacyMode, setPrivacyMode] = useState(false);

  const initialCategories = useMemo(
    () => [...DEFAULT_INCOME_CATEGORIES, ...DEFAULT_EXPENSE_CATEGORIES],
    []
  );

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

  const handleLoadMockData = () => {
    const { accounts: demoAccounts, transactions: demoTransactions } = createMockData();
    replaceAccounts(demoAccounts);
    replaceTransactions(demoTransactions);
    replaceCategories(initialCategories);
    setWidgets(DEFAULT_DEMO_WIDGETS);
  };

  const handleResetData = () => {
    replaceTransactions([]);
    replaceAccounts([]);
    replaceCategories(initialCategories);
    setWidgets([]);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            transactions={transactions}
            accounts={accounts}
            categories={categories}
            onAddTransaction={addTransaction}
            privacyMode={privacyMode}
            enabledWidgets={enabledWidgets}
            onToggleWidget={toggleWidget}
            onReorderWidgets={setWidgets}
          />
        );
      case 'wallet':
        return (
          <WalletComponent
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
          />
        );
      case 'statistics':
        return (
          <Statistics
            transactions={transactions}
            accounts={accounts}
            categories={categories}
            privacyMode={privacyMode}
          />
        );
      default:
        return (
          <Dashboard
            transactions={transactions}
            accounts={accounts}
            categories={categories}
            onAddTransaction={addTransaction}
            privacyMode={privacyMode}
            enabledWidgets={enabledWidgets}
            onToggleWidget={toggleWidget}
            onReorderWidgets={setWidgets}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-cream text-ink font-sans pb-24 md:pb-12">
      {/* Header */}
      <header className="sticky top-0 bg-cream/95 backdrop-blur-sm border-b-2 border-ink z-40">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => setActiveTab('dashboard')}
              className="flex items-center gap-2 shrink-0 focus:outline-none"
            >
              <span
                aria-hidden="true"
                className="w-10 h-10 rounded-xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center font-display font-bold text-xl leading-none text-ink shrink-0"
              >
                M
              </span>
              <span className="font-display text-xl font-bold tracking-tight text-ink">
                Mirko
              </span>
            </button>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1.5 ml-4" aria-label="Ana menü">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border-2 text-sm font-semibold transition-all ${
                      isActive
                        ? 'bg-lime border-ink shadow-brutal-sm text-ink'
                        : 'bg-transparent border-transparent text-ink/70 hover:text-ink hover:bg-card hover:border-ink'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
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
              className="nb-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] sm:text-xs bg-lime text-ink hover:bg-lime/80 whitespace-nowrap"
              title="Demo verilerini yükle"
            >
              <Database className="h-3.5 w-3.5 shrink-0" />
              <span>Verileri Yükle</span>
            </button>
            <button
              type="button"
              onClick={handleResetData}
              className="nb-btn inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[11px] sm:text-xs bg-coral text-ink hover:bg-coral/85 whitespace-nowrap"
              title="Tüm verileri sıfırla"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" />
              <span>Verileri Sıfırla</span>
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
        <div className="max-w-md mx-auto flex justify-around items-center h-16 px-2 gap-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center flex-1 py-1.5 rounded-xl border-2 transition-colors ${
                  isActive
                    ? 'bg-lime border-ink text-ink shadow-brutal-sm'
                    : 'border-transparent text-ink/65 hover:text-ink'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="text-[11px] font-semibold mt-0.5">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default App;
