import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { formatCurrency } from '../../../utils/formatters';
import { useLanguage } from '../../../i18n/LanguageContext';

const safeNumber = (val) => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const strVal = String(val);
  if (strVal.includes(',') && !strVal.includes('.')) {
    return Number(strVal.replace(',', '.'));
  }
  return Number(strVal) || 0;
};

const BalanceTooltip = ({ active, payload, privacyMode, locale }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const value = formatCurrency(item.balance, privacyMode, locale);
    const date = item.rawDate.toLocaleDateString(locale);

    return (
      <div className="nb-card-sm px-3 py-2 bg-card">
        <p className="font-display font-bold text-sm text-ink tabular-nums">{value}</p>
        <p className="text-[11px] font-medium text-ink/70">{date}</p>
      </div>
    );
  }
  return null;
};

/**
 * Balance Trend Widget
 * Shows last 30 days balance trend (compact version)
 */
const BalanceTrendWidget = ({
  transactions = [],
  accounts = [],
  currentBalance = 0,
  privacyMode = false,
}) => {
  const { locale, t } = useLanguage();
  const data = useMemo(() => {
    if (transactions.length === 0) return [];

    const currentTotalBalance = safeNumber(currentBalance);
    const sortedTransactions = [...transactions].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    if (sortedTransactions.length === 0) return [];

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    thirtyDaysAgo.setHours(0, 0, 0, 0);

    const transactionsByDate = {};
    sortedTransactions.forEach((t) => {
      const dateKey = new Date(t.date).toISOString().split('T')[0];
      if (!transactionsByDate[dateKey]) transactionsByDate[dateKey] = { income: 0, expense: 0 };

      const isFromCC =
        t.accountId && accounts.find((a) => a.id === t.accountId)?.type === 'credit_card';
      const isToCC =
        t.toAccountId && accounts.find((a) => a.id === t.toAccountId)?.type === 'credit_card';

      if (t.type === 'income' && !isFromCC) {
        transactionsByDate[dateKey].income += safeNumber(t.amount);
      } else if (t.type === 'expense' && !isFromCC) {
        transactionsByDate[dateKey].expense += safeNumber(t.amount);
      } else if (t.type === 'transfer') {
        if (!isFromCC && isToCC) {
          transactionsByDate[dateKey].expense += safeNumber(t.amount);
        } else if (isFromCC && !isToCC) {
          transactionsByDate[dateKey].income += safeNumber(t.amount);
        }
      }
    });

    const trendData = [];
    let runningBalance = currentTotalBalance;
    const currentDate = new Date(today);

    while (currentDate >= thirtyDaysAgo) {
      const dateKey = currentDate.toISOString().split('T')[0];
      const dayStats = transactionsByDate[dateKey] || { income: 0, expense: 0 };

      trendData.push({
        date: currentDate.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }),
        rawDate: new Date(currentDate),
        balance: runningBalance,
      });

      runningBalance = runningBalance - dayStats.income + dayStats.expense;
      currentDate.setDate(currentDate.getDate() - 1);
    }

    return trendData.sort((a, b) => a.rawDate - b.rawDate);
  }, [transactions, accounts, currentBalance, locale]);

  if (data.length === 0) {
    return (
      <div className="nb-card p-5 h-full min-h-[224px] flex flex-col justify-between">
        <h3 className="font-display text-base font-bold text-ink">
          {t('wealth.balanceTrend.title')}
        </h3>
        <div className="flex-1 flex items-center justify-center text-sm font-medium text-ink/60">
          {t('wealth.balanceTrend.empty')}
        </div>
      </div>
    );
  }

  return (
    <div className="nb-card p-4 sm:p-5 h-full flex flex-col">
      <div className="flex justify-between items-center mb-3 gap-2">
        <h3 className="font-display text-base font-bold text-ink">
          {t('wealth.balanceTrend.title')}
        </h3>
        <div className="font-display text-sm font-bold px-2.5 py-0.5 rounded-lg border-2 border-ink bg-lime text-ink tabular-nums">
          {formatCurrency(currentBalance, privacyMode, locale)}
        </div>
      </div>

      <div className="flex-1 min-h-[150px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorBalanceBrutal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#B8F36B" stopOpacity={0.75} />
                <stop offset="95%" stopColor="#B8F36B" stopOpacity={0.1} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#202020" strokeOpacity={0.15} vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#202020"
              fontSize={10}
              tickLine={false}
              axisLine={false}
              minTickGap={40}
            />
            <YAxis hide />
            <Tooltip
              content={<BalanceTooltip privacyMode={privacyMode} locale={locale} />}
              cursor={{ stroke: '#202020', strokeWidth: 1.5 }}
            />
            <Area
              type="monotone"
              dataKey="balance"
              stroke="#202020"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorBalanceBrutal)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default BalanceTrendWidget;
