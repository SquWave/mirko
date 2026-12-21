import React, { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  Cell,
  ReferenceLine,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { TrendingUp, TrendingDown, Handshake } from 'lucide-react';
import { getPeriodRanges, filterTransactionsByDateRange } from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/formatters';
import { useLanguage } from '../../i18n/LanguageContext';

const CashFlowTooltip = ({ active, payload, privacyMode, locale }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const date = new Date(data.fullDate).toLocaleDateString(locale);
    const value = formatCurrency(data.net, privacyMode, locale);

    return (
      <div className="nb-card-sm px-3 py-2 bg-card">
        <p className="font-display font-bold text-sm text-ink tabular-nums">{value}</p>
        <p className="text-[11px] font-medium text-ink/70">{date}</p>
      </div>
    );
  }
  return null;
};

const CashFlowComparison = ({
  transactions = [],
  dateFilter,
  customRange,
  privacyMode = false,
}) => {
  const { locale, t } = useLanguage();
  const periodData = useMemo(() => {
    const ranges = getPeriodRanges(dateFilter, customRange);
    if (!ranges) return null;

    const currentTx = filterTransactionsByDateRange(transactions, ranges.start, ranges.end);
    const prevTx = filterTransactionsByDateRange(transactions, ranges.prevStart, ranges.prevEnd);

    const calculateTotals = (txs) => {
      let income = 0;
      let expense = 0;
      txs.forEach((t) => {
        if (t.type === 'income') income += Number(t.amount);
        if (t.type === 'expense' && t.category !== 'Kredi Kartı Ödemesi')
          expense += Number(t.amount);
      });
      return { income, expense, net: income - expense };
    };

    return {
      current: calculateTotals(currentTx),
      previous: calculateTotals(prevTx),
      currentTx,
    };
  }, [transactions, dateFilter, customRange]);

  const chartData = useMemo(() => {
    if (!periodData || !periodData.currentTx) return [];

    const { currentTx } = periodData;
    const ranges = getPeriodRanges(dateFilter, customRange);
    if (!ranges) return [];

    const rawMap = {};
    let current = new Date(ranges.start);
    const end = new Date(ranges.end);

    let safety = 0;
    while (current <= end && safety < 1000) {
      let key;
      if (dateFilter === 'year') {
        key = new Date(current.getFullYear(), current.getMonth(), 1).getTime();
        current.setMonth(current.getMonth() + 1);
      } else {
        key = new Date(current.getFullYear(), current.getMonth(), current.getDate()).getTime();
        current.setDate(current.getDate() + 1);
      }

      if (!rawMap[key]) {
        rawMap[key] = { date: key, income: 0, expense: 0 };
      }
      safety++;
    }

    const formatDateKey = (date) => {
      const d = new Date(date);
      if (dateFilter === 'year') {
        return d.toLocaleDateString(locale, { month: 'short' });
      }
      return d.toLocaleDateString(locale, { day: '2-digit', month: '2-digit' });
    };

    currentTx.forEach((t) => {
      const d = new Date(t.date);
      const key =
        dateFilter === 'year'
          ? new Date(d.getFullYear(), d.getMonth(), 1).getTime()
          : new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

      if (rawMap[key]) {
        if (t.type === 'income') rawMap[key].income += Number(t.amount);
        if (t.type === 'expense' && t.category !== 'Kredi Kartı Ödemesi')
          rawMap[key].expense += Number(t.amount);
      }
    });

    return Object.values(rawMap)
      .sort((a, b) => a.date - b.date)
      .map((item) => ({
        name: formatDateKey(item.date),
        fullDate: item.date,
        income: item.income,
        expense: item.expense,
        net: item.income - item.expense,
      }));
  }, [periodData, dateFilter, customRange, locale]);

  if (!periodData) return null;

  const { current, previous } = periodData;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className={`nb-card p-4 flex items-center justify-between ${
            current.net >= 0 ? 'bg-lime' : 'bg-coral'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl border-2 border-ink bg-card">
              <Handshake className="w-4 h-4 text-ink" />
            </div>
            <span className="font-display font-bold text-sm text-ink">
              {t('wealth.analytics.cashFlow.netStatus')}
            </span>
          </div>
          <div className="text-right">
            <div className="font-display text-lg font-bold text-ink tabular-nums">
              {formatCurrency(current.net, privacyMode, locale)}
            </div>
            <div className="text-[11px] font-semibold text-ink/75 tabular-nums">
              {t('wealth.analytics.cashFlow.previous', {
                amount: formatCurrency(previous.net, privacyMode, locale),
              })}
            </div>
          </div>
        </div>

        <div className="nb-card p-4 flex items-center justify-between bg-card">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl border-2 border-ink bg-lime">
              <TrendingUp className="w-4 h-4 text-ink" />
            </div>
            <span className="font-display font-bold text-sm text-ink">
              {t('wealth.analytics.cashFlow.totalIncome')}
            </span>
          </div>
          <div className="text-right">
            <div className="font-display text-lg font-bold text-ink tabular-nums">
              {formatCurrency(current.income, privacyMode, locale)}
            </div>
            <div className="text-[11px] font-semibold text-ink/65 tabular-nums">
              {t('wealth.analytics.cashFlow.previous', {
                amount: formatCurrency(previous.income, privacyMode, locale),
              })}
            </div>
          </div>
        </div>

        <div className="nb-card p-4 flex items-center justify-between bg-card">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl border-2 border-ink bg-coral">
              <TrendingDown className="w-4 h-4 text-ink" />
            </div>
            <span className="font-display font-bold text-sm text-ink">
              {t('wealth.analytics.cashFlow.totalExpense')}
            </span>
          </div>
          <div className="text-right">
            <div className="font-display text-lg font-bold text-ink tabular-nums">
              {formatCurrency(current.expense, privacyMode, locale)}
            </div>
            <div className="text-[11px] font-semibold text-ink/65 tabular-nums">
              {t('wealth.analytics.cashFlow.previous', {
                amount: formatCurrency(previous.expense, privacyMode, locale),
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Comparison Chart */}
      <div className="nb-card p-5 sm:p-6">
        <h3 className="font-display text-lg font-bold text-ink mb-5">
          {t('wealth.analytics.cashFlow.trendTitle')}
        </h3>
        <div className="h-64 w-full" style={{ minHeight: 256, minWidth: 0 }}>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={256}>
              <ComposedChart data={chartData} stackOffset="sign">
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#202020"
                  strokeOpacity={0.15}
                  vertical={false}
                />
                <XAxis
                  dataKey="name"
                  stroke="#202020"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#202020"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => (privacyMode ? '***' : `${value}`)}
                />
                <Tooltip
                  content={<CashFlowTooltip privacyMode={privacyMode} locale={locale} />}
                  cursor={{ fill: '#FFD65A', opacity: 0.35 }}
                />

                <ReferenceLine y={0} stroke="#202020" strokeWidth={1.5} />
                <Bar
                  dataKey="net"
                  name={t('wealth.analytics.cashFlow.netFlowName')}
                  stroke="#202020"
                  strokeWidth={1.5}
                  radius={[4, 4, 4, 4]}
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.net >= 0 ? '#B8F36B' : '#FF8B70'} />
                  ))}
                </Bar>
                <Line
                  type="monotone"
                  dataKey="net"
                  name={t('wealth.analytics.cashFlow.trendName')}
                  stroke="#202020"
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 5, fill: '#FFD65A', stroke: '#202020', strokeWidth: 2 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-sm font-medium text-ink/60">
              {t('wealth.analytics.cashFlow.emptyData')}
            </div>
          )}
        </div>

        {chartData.length > 0 && (
          <div className="flex flex-wrap justify-center gap-5 mt-4 pt-3 border-t-2 border-ink/15">
            <div className="flex items-center gap-2">
              <div className="w-3.5 h-1.5 bg-ink rounded-full" />
              <span className="text-ink text-xs font-bold">
                {t('wealth.analytics.cashFlow.legendTrend')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-lime border border-ink rounded-sm" />
              <span className="text-ink text-xs font-bold">
                {t('wealth.analytics.cashFlow.legendPositive')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-coral border border-ink rounded-sm" />
              <span className="text-ink text-xs font-bold">
                {t('wealth.analytics.cashFlow.legendNegative')}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CashFlowComparison;
