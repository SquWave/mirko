import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, Handshake } from 'lucide-react';
import { formatCurrency } from '../../../utils/formatters';
import { useLanguage } from '../../../i18n/LanguageContext';

/**
 * Cash Flow Widget
 * Shows net balance, total income, and total expense for last 30 days
 */
const CashFlowWidget = ({ transactions = [], privacyMode = false }) => {
  const { locale, t } = useLanguage();
  const { income, expense, net } = useMemo(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const filteredTransactions = transactions.filter((t) => {
      const txDate = new Date(t.date);
      return txDate >= thirtyDaysAgo && txDate <= today;
    });

    const totalIncome = filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpense = filteredTransactions
      .filter((t) => t.type === 'expense' && t.category !== 'Kredi Kartı Ödemesi')
      .reduce((sum, t) => sum + Number(t.amount), 0);

    return {
      income: totalIncome,
      expense: totalExpense,
      net: totalIncome - totalExpense,
    };
  }, [transactions]);

  const displayValue = (value, prefix = '') => {
    if (privacyMode) return `${prefix}₺***`;
    return `${prefix}${formatCurrency(value, false, locale)}`;
  };

  return (
    <div className="nb-card p-4 sm:p-5 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-base font-bold text-ink">
          {t('wealth.cashFlow.title')}
        </h3>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md border-2 border-ink bg-cream text-ink">
          {t('wealth.cashFlow.periodBadge')}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5 flex-1">
        {/* Net */}
        <div
          className={`p-3 rounded-xl border-2 border-ink text-center flex flex-col items-center justify-center ${
            net >= 0 ? 'bg-lime' : 'bg-coral'
          }`}
        >
          <div className="inline-flex p-1.5 rounded-lg border-2 border-ink bg-card mb-1.5">
            <Handshake className="w-4 h-4 text-ink" />
          </div>
          <div className="text-[11px] font-bold uppercase text-ink/75 mb-0.5">
            {t('wealth.cashFlow.net')}
          </div>
          <div className="font-display text-xs sm:text-sm font-bold text-ink truncate max-w-full tabular-nums">
            {displayValue(net, net >= 0 ? '+' : '')}
          </div>
        </div>

        {/* Income */}
        <div className="p-3 rounded-xl border-2 border-ink bg-cream text-center flex flex-col items-center justify-center">
          <div className="inline-flex p-1.5 rounded-lg border-2 border-ink bg-lime mb-1.5">
            <TrendingUp className="w-4 h-4 text-ink" />
          </div>
          <div className="text-[11px] font-bold uppercase text-ink/75 mb-0.5">
            {t('wealth.cashFlow.income')}
          </div>
          <div className="font-display text-xs sm:text-sm font-bold text-ink truncate max-w-full tabular-nums">
            {displayValue(income, '+')}
          </div>
        </div>

        {/* Expense */}
        <div className="p-3 rounded-xl border-2 border-ink bg-cream text-center flex flex-col items-center justify-center">
          <div className="inline-flex p-1.5 rounded-lg border-2 border-ink bg-coral mb-1.5">
            <TrendingDown className="w-4 h-4 text-ink" />
          </div>
          <div className="text-[11px] font-bold uppercase text-ink/75 mb-0.5">
            {t('wealth.cashFlow.expense')}
          </div>
          <div className="font-display text-xs sm:text-sm font-bold text-ink truncate max-w-full tabular-nums">
            {displayValue(expense, '-')}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CashFlowWidget;
