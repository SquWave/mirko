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

import { formatCurrency } from '../../utils/formatters';
import { useLanguage } from '../../i18n/LanguageContext';

const safeNumber = (val) => {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const strVal = String(val);
  if (strVal.includes(',') && !strVal.includes('.')) {
    return Number(strVal.replace(',', '.'));
  }
  return Number(strVal) || 0;
};

const TrendTooltip = ({ active, payload, privacyMode, locale }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const date = item.rawDate.toLocaleDateString(locale);
    const value = formatCurrency(item.balance, privacyMode, locale);

    return (
      <div className="nb-card-sm px-3 py-2 bg-card">
        <p className="font-display font-bold text-sm text-ink tabular-nums">{value}</p>
        <p className="text-[11px] font-medium text-ink/70">{date}</p>
      </div>
    );
  }
  return null;
};

const TrendChart = ({
  transactions = [],
  accounts = [],
  currentBalance = 0,
  privacyMode = false,
}) => {
  const { lang, locale, t } = useLanguage();
  const data = useMemo(() => {
    if (transactions.length === 0) return [];

    const currentTotalBalance = safeNumber(currentBalance);
    const sortedTransactions = [...transactions].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    if (sortedTransactions.length === 0) return [];

    const today = new Date();
    today.setHours(23, 59, 59, 999);

    const earliestDate = new Date(sortedTransactions[sortedTransactions.length - 1].date);
    earliestDate.setHours(0, 0, 0, 0);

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
    let safetyCounter = 0;

    while (currentDate >= earliestDate && safetyCounter < 3660) {
      const dateKey = currentDate.toISOString().split('T')[0];
      const dayStats = transactionsByDate[dateKey] || { income: 0, expense: 0 };

      trendData.push({
        date: currentDate.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' }),
        rawDate: new Date(currentDate),
        balance: runningBalance,
      });

      runningBalance = runningBalance - dayStats.income + dayStats.expense;
      currentDate.setDate(currentDate.getDate() - 1);
      safetyCounter++;
    }

    return trendData.sort((a, b) => a.rawDate - b.rawDate);
  }, [transactions, accounts, currentBalance, locale]);

  const totalChange = useMemo(() => {
    if (data.length === 0) return 0;
    return data[data.length - 1].balance - data[0].balance;
  }, [data]);

  const percentageChange = useMemo(() => {
    if (data.length === 0 || data[0].balance === 0) return 0;
    return Math.round((totalChange / Math.abs(data[0].balance)) * 1000) / 10;
  }, [data, totalChange]);

  const pctBadgeText = useMemo(() => {
    if (privacyMode) return '***';
    const sign = totalChange >= 0 ? '+' : '-';
    const absText = Math.abs(percentageChange).toLocaleString(locale, {
      minimumFractionDigits: 1,
      maximumFractionDigits: 1,
    });
    return lang === 'tr' ? `${sign}%${absText}` : `${sign}${absText}%`;
  }, [privacyMode, totalChange, percentageChange, locale, lang]);

  if (data.length === 0) {
    return (
      <div className="nb-card p-6 h-80 flex flex-col justify-between">
        <h3 className="font-display text-lg font-bold text-ink">
          {t('wealth.analytics.trendTitle')}
        </h3>
        <div className="flex-1 flex items-center justify-center text-sm font-medium text-ink/60">
          {t('wealth.analytics.trendEmpty')}
        </div>
      </div>
    );
  }

  return (
    <div className="nb-card p-5 sm:p-6">
      <div className="flex justify-between items-start gap-3 mb-5">
        <div>
          <h3 className="font-display text-lg font-bold text-ink">
            {t('wealth.analytics.trendTitle')}
          </h3>
          <p className="text-xs font-medium text-ink/65">
            {t('wealth.analytics.trendSubtitle')}
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="font-display text-xl font-bold text-ink tabular-nums">
            {formatCurrency(currentBalance, privacyMode, locale)}
          </div>
          <div
            className={`text-xs font-bold px-2 py-0.5 rounded-lg border-2 border-ink inline-block mt-1 tabular-nums ${
              totalChange >= 0 ? 'bg-lime text-ink' : 'bg-coral text-ink'
            }`}
          >
            {pctBadgeText}
          </div>
        </div>
      </div>

      <div style={{ width: '100%', height: 240, minHeight: 240, minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={240}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorBalanceStats" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#B8F36B" stopOpacity={0.75} />
                <stop offset="95%" stopColor="#B8F36B" stopOpacity={0.08} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#202020" strokeOpacity={0.15} vertical={false} />
            <XAxis
              dataKey="date"
              stroke="#202020"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              minTickGap={30}
            />
            <YAxis
              stroke="#202020"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(value) =>
                privacyMode
                  ? '***'
                  : new Intl.NumberFormat(locale, {
                      notation: 'compact',
                      compactDisplay: 'short',
                    }).format(value)
              }
            />
            <Tooltip
              content={<TrendTooltip privacyMode={privacyMode} locale={locale} />}
              cursor={{ stroke: '#202020', strokeWidth: 1.5 }}
            />
            <Area
              type="monotone"
              dataKey="balance"
              stroke="#202020"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorBalanceStats)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default TrendChart;
