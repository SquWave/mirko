import React, { useMemo, useState, useCallback } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { ArrowLeft } from 'lucide-react';
import { formatCurrency } from '../../../utils/formatters';

const COLORS = [
  '#FF8B70', // Coral
  '#B8F36B', // Lime
  '#FFD65A', // Sun Yellow
  '#7CC6FE', // Sky Blue
  '#C4A7FF', // Soft Violet
  '#6FE3C1', // Mint
  '#FFB86C', // Apricot
  '#FF9ECF', // Bubblegum Pink
  '#A3E635', // Chartreuse
  '#202020', // Near Black
];

const DistributionTooltip = ({ active, payload, totalExpense, privacyMode }) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const percentage = totalExpense > 0 ? ((data.value / totalExpense) * 100).toFixed(1) : '0.0';
    return (
      <div className="nb-card-sm px-2.5 py-1.5 bg-card">
        <p className="font-display text-ink text-xs font-bold">{data.name}</p>
        <p className="text-ink/80 text-xs font-medium">
          {privacyMode ? '₺***' : formatCurrency(data.value)} ({percentage}%)
        </p>
      </div>
    );
  }
  return null;
};

/**
 * Spending Distribution Widget
 * Shows expense distribution by main category with drill-down for subcategories
 */
const SpendingDistributionWidget = ({
  transactions = [],
  categories = [],
  privacyMode = false,
}) => {
  const [drilldownCategory, setDrilldownCategory] = useState(null);

  const getMainCategory = useCallback(
    (transaction) => {
      const mainCat = categories.find(
        (c) => c.subcategories?.includes(transaction.category) || c.name === transaction.category
      );
      return mainCat?.name || 'Diğer';
    },
    [categories]
  );

  const filteredExpenses = useMemo(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date(today);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return transactions.filter((t) => {
      const txDate = new Date(t.date);
      return (
        t.type === 'expense' &&
        t.category !== 'Kredi Kartı Ödemesi' &&
        txDate >= thirtyDaysAgo &&
        txDate <= today
      );
    });
  }, [transactions]);

  const categoryData = useMemo(() => {
    const categoryTotals = {};
    filteredExpenses.forEach((t) => {
      const mainCat = getMainCategory(t);
      categoryTotals[mainCat] = (categoryTotals[mainCat] || 0) + Number(t.amount);
    });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredExpenses, getMainCategory]);

  const subcategoryData = useMemo(() => {
    if (!drilldownCategory) return [];

    const subcategoryTotals = {};
    filteredExpenses
      .filter((t) => getMainCategory(t) === drilldownCategory)
      .forEach((t) => {
        const subcat = t.category || 'Diğer';
        subcategoryTotals[subcat] = (subcategoryTotals[subcat] || 0) + Number(t.amount);
      });

    return Object.entries(subcategoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredExpenses, drilldownCategory, getMainCategory]);

  const chartData = drilldownCategory ? subcategoryData : categoryData;
  const totalExpense = chartData.reduce((sum, item) => sum + item.value, 0);

  const handleSliceClick = (data) => {
    if (!drilldownCategory) {
      setDrilldownCategory(data.name);
    }
  };

  if (categoryData.length === 0) {
    return (
      <div className="nb-card p-5 h-full min-h-[224px] flex flex-col justify-between">
        <h3 className="font-display text-base font-bold text-ink">Harcama Dağılımı</h3>
        <div className="flex-1 flex items-center justify-center text-sm font-medium text-ink/60">
          Son 30 günde harcama verisi yok
        </div>
      </div>
    );
  }

  return (
    <div className="nb-card p-4 sm:p-5 h-full flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2 min-w-0">
          {drilldownCategory && (
            <button
              type="button"
              onClick={() => setDrilldownCategory(null)}
              className="nb-btn p-1 bg-cream hover:bg-sun text-ink"
              aria-label="Geri dön"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h3 className="font-display text-base font-bold text-ink truncate">
            {drilldownCategory || 'Harcama Dağılımı'}
          </h3>
        </div>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md border-2 border-ink bg-coral text-ink shrink-0 tabular-nums">
          {privacyMode ? '₺***' : formatCurrency(totalExpense)}
        </span>
      </div>

      {/* Vertical layout: larger centered donut chart on top, category legend grid underneath */}
      <div className="flex-1 flex flex-col items-center justify-center gap-4">
        <div className="w-[200px] h-[200px] sm:w-[216px] sm:h-[216px] mx-auto shrink-0">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={84}
                paddingAngle={2}
                dataKey="value"
                stroke="#202020"
                strokeWidth={2}
                onClick={handleSliceClick}
                style={{ cursor: drilldownCategory ? 'default' : 'pointer' }}
              >
                {chartData.map((entry, index) => (
                  <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                content={
                  <DistributionTooltip totalExpense={totalExpense} privacyMode={privacyMode} />
                }
              />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {chartData.map((item, index) => (
            <button
              key={item.name}
              type="button"
              disabled={Boolean(drilldownCategory)}
              onClick={() => !drilldownCategory && setDrilldownCategory(item.name)}
              className={`w-full flex items-center justify-between gap-2 text-xs px-2.5 py-1.5 rounded-lg border border-ink/15 bg-cream/40 text-left min-w-0 ${
                !drilldownCategory ? 'hover:bg-cream hover:border-ink cursor-pointer' : 'cursor-default'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <div
                  className="w-3 h-3 rounded-sm border border-ink shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="font-medium text-ink truncate">{item.name}</span>
              </div>
              <span className="font-display font-bold text-ink shrink-0 tabular-nums">
                {privacyMode ? '***' : formatCurrency(item.value)}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SpendingDistributionWidget;
