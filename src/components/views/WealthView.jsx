import React, { useState, useRef } from 'react';
import { LayoutDashboard, Wallet, BarChart3, PiggyBank, Sparkles } from 'lucide-react';
import Dashboard from '../Dashboard';
import WalletComponent from '../Wallet';
import Statistics from '../Statistics';
import SavingsGoalsCard from '../wealth/SavingsGoalsCard';
import { useRpg } from '../../rpg/RpgContext';
import { useLanguage } from '../../i18n/LanguageContext';

const WEALTH_SUBTABS = [
  { id: 'overview', labelKey: 'wealth.subtabs.overview', icon: LayoutDashboard },
  { id: 'wallet', labelKey: 'wealth.subtabs.wallet', icon: Wallet },
  { id: 'statistics', labelKey: 'wealth.subtabs.statistics', icon: BarChart3 },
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
  savingsGoals,
  onAddGoal,
  onContributeGoal,
  onDeleteGoal,
}) => {
  const { t } = useLanguage();
  const [subTab, setSubTab] = useState('overview');
  const { statProgress } = useRpg();
  const wealthStat = statProgress.wealth;
  const goalsRef = useRef(null);

  const scrollToGoals = () => {
    if (subTab !== 'overview') {
      setSubTab('overview');
      setTimeout(() => {
        goalsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      goalsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-5 pb-8">
      {/* Sub-navigation bar + live Finans XP badge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-card border-2 border-ink shadow-brutal-sm self-start"
          role="tablist"
          aria-label={t('wealth.ariaTabs')}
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
                <span>{t(tab.labelKey)}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="nb-card-sm px-3 py-1.5 bg-lime/55 inline-flex items-center gap-1.5 text-xs font-bold text-ink tabular-nums">
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span>
              {t('wealth.statBadge', { level: wealthStat.level, xp: wealthStat.xp })}
            </span>
          </div>
          <button
            type="button"
            onClick={scrollToGoals}
            className="nb-btn px-3 py-1.5 bg-sun hover:bg-sun/85 inline-flex items-center gap-1.5 text-xs text-ink"
          >
            <PiggyBank className="w-3.5 h-3.5 shrink-0" />
            <span>{t('wealth.goalsBtn')}</span>
          </button>
        </div>
      </div>

      {/* Existing budgeting screens kept intact */}
      {subTab === 'overview' && (
        <div className="space-y-6">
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

          <div ref={goalsRef} className="scroll-mt-20">
            <SavingsGoalsCard
              goals={savingsGoals}
              onAddGoal={onAddGoal}
              onContributeGoal={onContributeGoal}
              onDeleteGoal={onDeleteGoal}
              privacyMode={privacyMode}
            />
          </div>
        </div>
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
