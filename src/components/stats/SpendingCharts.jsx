import React, { useMemo, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ArrowLeft } from 'lucide-react';
import { getDateRange } from '../../utils/dateUtils';
import { formatCurrency } from '../../utils/formatters';
import { getCategoryName, getSubcategoryName } from '../../data/defaultCategories';
import { useLanguage } from '../../i18n/LanguageContext';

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

const SpendingBarTooltip = ({ active, payload, privacyMode, locale }) => {
  if (active && payload && payload.length) {
    const item = payload[0].payload;
    const date = item.fullDate ? item.fullDate.toLocaleDateString(locale) : item.date;
    const value = formatCurrency(item.amount, privacyMode, locale);

    return (
      <div className="nb-card-sm px-3 py-2 bg-card">
        <p className="font-display font-bold text-sm text-ink tabular-nums">{value}</p>
        <p className="text-[11px] font-medium text-ink/70">{date}</p>
      </div>
    );
  }
  return null;
};

const SpendingCharts = ({
  transactions = [],
  categories = [],
  dateFilter,
  customRange,
  privacyMode = false,
}) => {
  const { lang, locale, t } = useLanguage();
  const [chartType, setChartType] = useState('pie');
  const [view, setView] = useState('main');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [focusedItem, setFocusedItem] = useState(null);

  const expenseTransactions = useMemo(() => {
    return transactions.filter(
      (t) => t.type === 'expense' && t.category !== 'Kredi Kartı Ödemesi'
    );
  }, [transactions]);

  const categoryData = useMemo(() => {
    const catMap = {};
    expenseTransactions.forEach((t) => {
      const catName = t.category;
      const mainCat = categories.find(
        (c) => c.name === catName || c.subcategories.includes(catName)
      );
      const key = mainCat ? mainCat.name : catName;

      if (!catMap[key]) catMap[key] = 0;
      catMap[key] += Number(t.amount);
    });

    return Object.keys(catMap)
      .map((name) => ({
        name,
        displayName: getCategoryName(name, lang),
        value: catMap[name],
      }))
      .sort((a, b) => b.value - a.value);
  }, [expenseTransactions, categories, lang]);

  const subCategoryData = useMemo(() => {
    if (!selectedCategory) return [];

    const subMap = {};
    const relevantTransactions = expenseTransactions.filter((t) => {
      const catName = t.category;
      const mainCat = categories.find(
        (c) => c.name === catName || c.subcategories.includes(catName)
      );
      return mainCat && mainCat.name === selectedCategory.name;
    });

    relevantTransactions.forEach((t) => {
      const subName = t.category;
      if (!subMap[subName]) subMap[subName] = 0;
      subMap[subName] += Number(t.amount);
    });

    return Object.keys(subMap)
      .map((name) => ({
        name,
        displayName: getSubcategoryName(name, lang),
        value: subMap[name],
      }))
      .sort((a, b) => b.value - a.value);
  }, [expenseTransactions, categories, selectedCategory, lang]);

  const dailyData = useMemo(() => {
    const range = getDateRange(dateFilter, customRange);
    const dayMap = {};

    if (range) {
      let current = new Date(range.start);
      const end = new Date(range.end);
      let safety = 0;
      while (current <= end && safety < 1000) {
        const day = String(current.getDate()).padStart(2, '0');
        const month = String(current.getMonth() + 1).padStart(2, '0');
        const dateKey = `${day}.${month}`;
        dayMap[dateKey] = { amount: 0, fullDate: new Date(current) };
        current.setDate(current.getDate() + 1);
        safety++;
      }
    }

    expenseTransactions.forEach((t) => {
      const txDate = new Date(t.date);
      const day = String(txDate.getDate()).padStart(2, '0');
      const month = String(txDate.getMonth() + 1).padStart(2, '0');
      const date = `${day}.${month}`;
      if (Object.prototype.hasOwnProperty.call(dayMap, date)) {
        dayMap[date].amount += Number(t.amount);
      }
    });

    return Object.keys(dayMap)
      .map((date) => ({
        date: dayMap[date].fullDate.toLocaleDateString(locale, {
          day: '2-digit',
          month: '2-digit',
        }),
        rawKey: date,
        amount: dayMap[date].amount,
        fullDate: dayMap[date].fullDate,
      }))
      .sort((a, b) => a.fullDate - b.fullDate);
  }, [expenseTransactions, dateFilter, customRange, locale]);

  const handleSliceClick = (data) => {
    if (view === 'main') {
      setSelectedCategory(data);
      setView('sub');
      setFocusedItem(null);
    } else {
      setFocusedItem(data);
    }
  };

  const handleBackClick = () => {
    setView('main');
    setSelectedCategory(null);
    setFocusedItem(null);
  };

  const activeData = view === 'main' ? categoryData : subCategoryData;
  const totalValue = activeData.reduce((sum, item) => sum + item.value, 0);
  const selectedDisplayName = selectedCategory ? getCategoryName(selectedCategory.name, lang) : '';
  const centerLabel = focusedItem
    ? focusedItem.displayName
    : view === 'main'
    ? t('wealth.spending.total')
    : selectedDisplayName;
  const centerValue = focusedItem ? focusedItem.value : totalValue;

  if (expenseTransactions.length === 0) {
    return (
      <div className="nb-card p-6 h-80 flex flex-col justify-between">
        <h3 className="font-display text-lg font-bold text-ink">
          {t('wealth.spending.title')}
        </h3>
        <div className="flex-1 flex items-center justify-center text-sm font-medium text-ink/60">
          {t('wealth.spending.emptyPeriod')}
        </div>
      </div>
    );
  }

  return (
    <div className="nb-card p-5 sm:p-6">
      <div className="flex flex-wrap justify-between items-center gap-2 mb-5">
        <div className="flex items-center gap-2 min-w-0">
          {view === 'sub' && (
            <button
              type="button"
              onClick={handleBackClick}
              className="nb-btn p-1.5 bg-cream hover:bg-sun text-ink"
              aria-label={t('wealth.spending.backAria')}
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <h3 className="font-display text-lg font-bold text-ink truncate">
            {view === 'main'
              ? t('wealth.spending.title')
              : t('wealth.spending.detailTitle', { name: selectedDisplayName })}
          </h3>
        </div>

        <div className="inline-flex bg-cream border-2 border-ink rounded-xl p-1 gap-1">
          {[
            { id: 'pie', labelKey: 'wealth.spending.tabPie' },
            { id: 'bar', labelKey: 'wealth.spending.tabBar' },
            { id: 'list', labelKey: 'wealth.spending.tabList' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setChartType(tab.id)}
              className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-colors ${
                chartType === tab.id
                  ? 'bg-sun border border-ink text-ink'
                  : 'text-ink/70 hover:text-ink'
              }`}
            >
              {t(tab.labelKey)}
            </button>
          ))}
        </div>
      </div>

      <div className="w-full" style={{ minHeight: '256px', minWidth: 0 }}>
        {chartType === 'pie' && (
          <div className="flex flex-col gap-3">
            <div className="relative h-48">
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={180}>
                <PieChart>
                  <Pie
                    data={activeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={74}
                    paddingAngle={3}
                    dataKey="value"
                    stroke="#202020"
                    strokeWidth={2}
                    onClick={handleSliceClick}
                    cursor="pointer"
                  >
                    {activeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-4 text-center">
                <div className="text-xs text-ink/70 font-bold mb-0.5 truncate max-w-[96px]">
                  {centerLabel}
                </div>
                <div className="font-display text-base font-bold text-ink tabular-nums">
                  {formatCurrency(centerValue, privacyMode, locale, {
                    maximumFractionDigits: 0,
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-2 pt-3 border-t-2 border-ink/15">
              {activeData.map((entry, index) => (
                <button
                  key={`legend-${index}`}
                  type="button"
                  onClick={() => handleSliceClick(entry)}
                  className="flex items-center gap-1.5 text-xs font-medium cursor-pointer bg-cream hover:bg-sun border border-ink px-2 py-1 rounded-lg transition-colors"
                >
                  <div
                    className="w-3 h-3 rounded-sm border border-ink shrink-0"
                    style={{ backgroundColor: COLORS[index % COLORS.length] }}
                  />
                  <span className="text-ink">{entry.displayName}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {chartType === 'bar' && (
          <div style={{ width: '100%', height: 256 }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={256}>
              <BarChart data={dailyData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#202020"
                  strokeOpacity={0.15}
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  stroke="#202020"
                  fontSize={10}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#202020"
                  fontSize={10}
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
                  content={<SpendingBarTooltip privacyMode={privacyMode} locale={locale} />}
                  cursor={{ fill: '#FFD65A', opacity: 0.35 }}
                />
                <Bar
                  dataKey="amount"
                  fill="#FF8B70"
                  stroke="#202020"
                  strokeWidth={1.5}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {chartType === 'list' && (
          <div className="max-h-64 overflow-y-auto pr-1 space-y-2.5">
            {activeData.map((cat, index) => (
              <button
                key={cat.name}
                type="button"
                onClick={() => handleSliceClick(cat)}
                className="w-full text-left p-2.5 rounded-xl border-2 border-ink bg-cream hover:bg-sun/40 transition-colors"
              >
                <div className="flex justify-between text-xs sm:text-sm mb-1.5">
                  <span className="font-display font-bold text-ink">{cat.displayName}</span>
                  <span className="font-bold text-ink tabular-nums">
                    {formatCurrency(cat.value, privacyMode, locale)}
                  </span>
                </div>
                <div className="h-2.5 bg-card border-2 border-ink rounded-full overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{
                      width: `${activeData[0].value > 0 ? (cat.value / activeData[0].value) * 100 : 0}%`,
                      backgroundColor: COLORS[index % COLORS.length],
                    }}
                  />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SpendingCharts;
