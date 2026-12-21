import React, { useState, useMemo } from 'react';
import { Wallet, Building2, CreditCard, LayoutGrid, Plus } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';
import { computeAccountBalances } from '../utils/accountUtils';
import { useLanguage } from '../i18n/LanguageContext';
import { resolveAccountName } from '../i18n/formatters';
import WidgetSelector from './dashboard/WidgetSelector';

import BalanceTrendWidget from './dashboard/widgets/BalanceTrendWidget';
import CashFlowWidget from './dashboard/widgets/CashFlowWidget';
import SpendingDistributionWidget from './dashboard/widgets/SpendingDistributionWidget';
import QuickTransactionWidget from './dashboard/widgets/QuickTransactionWidget';
import CreditCardStatementsWidget from './dashboard/widgets/CreditCardStatementsWidget';

const Dashboard = ({
  transactions = [],
  accounts = [],
  categories = [],
  onAddTransaction,
  privacyMode = false,
  enabledWidgets = [],
  onToggleWidget,
  onReorderWidgets,
}) => {
  const { locale, t } = useLanguage();
  const [showWidgetSelector, setShowWidgetSelector] = useState(false);

  const displayValue = (value, prefix = '') => {
    if (privacyMode) return `${prefix}₺***`;
    return `${prefix}${formatCurrency(value, false, locale)}`;
  };

  const accountBalances = useMemo(
    () => computeAccountBalances(accounts, transactions),
    [accounts, transactions]
  );

  const totalCash = useMemo(
    () =>
      accounts
        .filter((acc) => acc.type !== 'credit_card')
        .reduce((sum, acc) => sum + (accountBalances[acc.id] || 0), 0),
    [accounts, accountBalances]
  );

  const renderAccountIcon = (type) => {
    if (type === 'bank') return <Building2 className="w-4 h-4 text-ink" />;
    if (type === 'credit_card') return <CreditCard className="w-4 h-4 text-ink" />;
    return <Wallet className="w-4 h-4 text-ink" />;
  };

  const getAccountTypeLabel = (type) => {
    if (type === 'bank') return t('wealth.overview.accountTypes.bank');
    if (type === 'credit_card') return t('wealth.overview.accountTypes.credit_card');
    return t('wealth.overview.accountTypes.cash');
  };

  const renderWidget = (widgetId) => {
    switch (widgetId) {
      case 'balance_trend':
        return (
          <BalanceTrendWidget
            key={widgetId}
            transactions={transactions}
            accounts={accounts}
            currentBalance={totalCash}
            privacyMode={privacyMode}
          />
        );
      case 'cash_flow':
        return (
          <CashFlowWidget
            key={widgetId}
            transactions={transactions}
            privacyMode={privacyMode}
          />
        );
      case 'spending_distribution':
        return (
          <SpendingDistributionWidget
            key={widgetId}
            transactions={transactions}
            categories={categories}
            privacyMode={privacyMode}
          />
        );
      case 'quick_transaction':
        return (
          <QuickTransactionWidget
            key={widgetId}
            transactions={transactions}
            accounts={accounts}
            categories={categories}
            onAddTransaction={onAddTransaction}
            privacyMode={privacyMode}
          />
        );
      case 'credit_card_statements':
        return (
          <div key={widgetId} className="md:col-span-2">
            <CreditCardStatementsWidget
              transactions={transactions}
              accounts={accounts}
              privacyMode={privacyMode}
            />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Page Title & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-sun border-2 border-ink mb-1.5">
            {t('wealth.overview.pill')}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            {t('wealth.overview.heading')}
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowWidgetSelector(true)}
          className="nb-btn inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-card hover:bg-sun text-sm text-ink self-start sm:self-auto"
        >
          <LayoutGrid className="w-4 h-4" />
          <span>{t('wealth.overview.manageWidgets')}</span>
        </button>
      </div>

      {/* Balance Summary Hero Card */}
      <div className="nb-card p-5 sm:p-6 bg-lime">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-ink/75 mb-1">
            {t('wealth.overview.totalBalanceLabel')}
          </div>
          <div className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight tabular-nums">
            {displayValue(totalCash)}
          </div>
        </div>

        {/* Individual Accounts Breakdown */}
        {accounts.length > 0 && (
          <div className="mt-4 pt-4 border-t-2 border-ink/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {accounts.map((acc) => {
              const balance = accountBalances[acc.id] || 0;
              const badgeColor =
                acc.type === 'bank' ? 'bg-sun' : acc.type === 'credit_card' ? 'bg-coral' : 'bg-lime';

              return (
                <div
                  key={acc.id}
                  className="nb-card-sm px-3.5 py-2.5 bg-card flex items-center justify-between gap-2.5 min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className={`p-1.5 rounded-lg border-2 border-ink shrink-0 ${badgeColor}`}>
                      {renderAccountIcon(acc.type)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-sm font-bold text-ink truncate">
                        {resolveAccountName(acc, t)}
                      </div>
                      <div className="text-[11px] font-semibold text-ink/65">
                        {getAccountTypeLabel(acc.type)}
                      </div>
                    </div>
                  </div>
                  <div className="font-display text-sm font-bold text-ink shrink-0 tabular-nums">
                    {displayValue(balance)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Widgets Grid */}
      {enabledWidgets.length === 0 ? (
        <div className="nb-card p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center mx-auto">
            <Plus className="w-6 h-6 text-ink" />
          </div>
          <h2 className="font-display text-lg font-bold text-ink">
            {t('wealth.overview.emptyTitle')}
          </h2>
          <p className="text-sm text-ink/75 max-w-md mx-auto">
            {t('wealth.overview.emptyDescription')}
          </p>
          <button
            type="button"
            onClick={() => setShowWidgetSelector(true)}
            className="nb-btn inline-flex items-center gap-2 px-4 py-2 bg-lime text-sm text-ink"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>{t('wealth.overview.selectWidgets')}</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          {enabledWidgets.map((widgetId) => renderWidget(widgetId))}
        </div>
      )}

      {/* Widget Selector Modal */}
      <WidgetSelector
        isOpen={showWidgetSelector}
        onClose={() => setShowWidgetSelector(false)}
        enabledWidgets={enabledWidgets}
        onToggleWidget={onToggleWidget}
        onReorderWidgets={onReorderWidgets}
      />
    </div>
  );
};

export default Dashboard;
