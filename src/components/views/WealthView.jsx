import React, { useState } from 'react';
import { LayoutDashboard, Wallet, BarChart3 } from 'lucide-react';
import Dashboard from '../Dashboard';
import WalletComponent from '../Wallet';
import Statistics from '../Statistics';

const WEALTH_SUBTABS = [
  { id: 'overview', label: 'Özet', icon: LayoutDashboard },
  { id: 'wallet', label: 'Cüzdan', icon: Wallet },
  { id: 'statistics', label: 'Analiz', icon: BarChart3 },
];

const WealthView = ({
  transactions,
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  accounts,
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
  categories,
  privacyMode,
  enabledWidgets,
  onToggleWidget,
  onReorderWidgets,
}) => {
  const [subTab, setSubTab] = useState('overview');

  return (
    <div className="space-y-5">
      {/* Sub-navigation bar preserving all existing budgeting screens */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-card border-2 border-ink shadow-brutal-sm"
          role="tablist"
          aria-label="Finans bölümleri"
        >
          {WEALTH_SUBTABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSubTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-colors ${
                  isActive
                    ? 'bg-lime border-ink text-ink shadow-brutal-sm'
                    : 'bg-transparent border-transparent text-ink/70 hover:text-ink hover:bg-cream'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Existing budgeting screens kept intact */}
      {subTab === 'overview' && (
        <Dashboard
          transactions={transactions}
          accounts={accounts}
          categories={categories}
          onAddTransaction={onAddTransaction}
          privacyMode={privacyMode}
          enabledWidgets={enabledWidgets}
          onToggleWidget={onToggleWidget}
          onReorderWidgets={onReorderWidgets}
        />
      )}

      {subTab === 'wallet' && (
        <WalletComponent
          transactions={transactions}
          onAddTransaction={onAddTransaction}
          onUpdateTransaction={onUpdateTransaction}
          onDeleteTransaction={onDeleteTransaction}
          accounts={accounts}
          onAddAccount={onAddAccount}
          onUpdateAccount={onUpdateAccount}
          onDeleteAccount={onDeleteAccount}
          categories={categories}
          privacyMode={privacyMode}
        />
      )}

      {subTab === 'statistics' && (
        <Statistics
          transactions={transactions}
          accounts={accounts}
          categories={categories}
          privacyMode={privacyMode}
        />
      )}
    </div>
  );
};

export default WealthView;
