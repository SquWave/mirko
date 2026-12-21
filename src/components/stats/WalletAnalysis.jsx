import React, { useState, useMemo } from 'react';
import { BarChart3 } from 'lucide-react';
import DateFilter from './DateFilter';
import TrendChart from './TrendChart';
import SpendingCharts from './SpendingCharts';
import CashFlowComparison from './CashFlowComparison';
import DetailedReport from './DetailedReport';
import CreditCardStatements from './CreditCardStatements';
import EmptyState from '../common/EmptyState';
import { getDateRange, filterTransactionsByDateRange } from '../../utils/dateUtils';
import { useLanguage } from '../../i18n/LanguageContext';

const WalletAnalysis = ({
  transactions = [],
  categories = [],
  accounts = [],
  privacyMode = false,
}) => {
  const { t } = useLanguage();
  const [dateFilter, setDateFilter] = useState('30days');
  const [customRange, setCustomRange] = useState({ start: '', end: '' });

  const filteredTransactions = useMemo(() => {
    const { start, end } = getDateRange(dateFilter, customRange);
    return filterTransactionsByDateRange(transactions, start, end);
  }, [transactions, dateFilter, customRange]);

  const currentBalance = useMemo(() => {
    let total = accounts
      .filter((acc) => acc.type !== 'credit_card')
      .reduce((sum, acc) => sum + (Number(acc.initialBalance) || 0), 0);

    transactions.forEach((t) => {
      const isFromCC =
        t.accountId && accounts.find((a) => a.id === t.accountId)?.type === 'credit_card';
      const isToCC =
        t.toAccountId && accounts.find((a) => a.id === t.toAccountId)?.type === 'credit_card';

      if (t.type === 'income' && !isFromCC) total += Number(t.amount);
      else if (t.type === 'expense' && !isFromCC) total -= Number(t.amount);
      else if (t.type === 'transfer') {
        if (!isFromCC && isToCC) total -= Number(t.amount);
        else if (isFromCC && !isToCC) total += Number(t.amount);
      }
    });
    return total;
  }, [accounts, transactions]);

  if (transactions.length === 0 && accounts.length === 0) {
    return (
      <EmptyState
        icon={BarChart3}
        title={t('wealth.analytics.emptyTitle')}
        description={t('wealth.analytics.emptyDescription')}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Date Filter */}
      <DateFilter filter={dateFilter} onFilterChange={setDateFilter} />

      {/* Custom Date Range Inputs */}
      {dateFilter === 'custom' && (
        <div className="nb-card-sm p-3 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-card">
          <div>
            <label className="text-xs font-bold text-ink/75 block mb-1">
              {t('wealth.analytics.dateStart')}
            </label>
            <input
              type="date"
              value={customRange.start}
              onChange={(e) => setCustomRange({ ...customRange, start: e.target.value })}
              className="nb-input w-full"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-ink/75 block mb-1">
              {t('wealth.analytics.dateEnd')}
            </label>
            <input
              type="date"
              value={customRange.end}
              onChange={(e) => setCustomRange({ ...customRange, end: e.target.value })}
              className="nb-input w-full"
            />
          </div>
        </div>
      )}

      {/* Summary badge */}
      <div className="flex items-center justify-between px-1">
        <span className="text-xs font-bold uppercase tracking-wider text-ink/70">
          {t('wealth.analytics.periodSummary')}
        </span>
        <span className="text-xs font-bold px-2.5 py-1 rounded-lg border-2 border-ink bg-sun text-ink tabular-nums">
          {t('wealth.analytics.txCountLabel', { count: filteredTransactions.length })}
        </span>
      </div>

      {/* Charts & Reports */}
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <TrendChart
            transactions={filteredTransactions}
            accounts={accounts}
            currentBalance={currentBalance}
            privacyMode={privacyMode}
          />

          <SpendingCharts
            transactions={filteredTransactions}
            categories={categories}
            dateFilter={dateFilter}
            customRange={customRange}
            privacyMode={privacyMode}
          />
        </div>

        <CashFlowComparison
          transactions={transactions}
          dateFilter={dateFilter}
          customRange={customRange}
          privacyMode={privacyMode}
        />

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <DetailedReport
            transactions={filteredTransactions}
            categories={categories}
            privacyMode={privacyMode}
          />

          <CreditCardStatements
            transactions={transactions}
            accounts={accounts}
            privacyMode={privacyMode}
          />
        </div>
      </div>
    </div>
  );
};

export default WalletAnalysis;
