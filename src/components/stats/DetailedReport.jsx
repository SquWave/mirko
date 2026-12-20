import React, { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const DetailedReport = ({ transactions = [], categories = [], privacyMode = false }) => {
  const [expandedCategory, setExpandedCategory] = useState(null);
  const [expandedSubcategory, setExpandedSubcategory] = useState(null);
  const [reportType, setReportType] = useState('expense');

  const data = useMemo(() => {
    const filteredTx = transactions.filter(
      (t) =>
        t.type === reportType &&
        !(reportType === 'expense' && t.category === 'Kredi Kartı Ödemesi')
    );
    const catMap = {};

    filteredTx.forEach((t) => {
      const catName = t.category;
      const mainCat = categories.find(
        (c) => c.name === catName || c.subcategories.includes(catName)
      );

      if (mainCat) {
        if (!catMap[mainCat.id]) {
          catMap[mainCat.id] = {
            ...mainCat,
            total: 0,
            subcategoriesData: {},
          };
        }

        catMap[mainCat.id].total += Number(t.amount);
        const subName = mainCat.subcategories.includes(catName) ? catName : 'Genel';

        if (!catMap[mainCat.id].subcategoriesData[subName]) {
          catMap[mainCat.id].subcategoriesData[subName] = {
            name: subName,
            total: 0,
            transactions: [],
          };
        }

        catMap[mainCat.id].subcategoriesData[subName].total += Number(t.amount);
        catMap[mainCat.id].subcategoriesData[subName].transactions.push(t);
      } else {
        if (!catMap.uncategorized) {
          catMap.uncategorized = {
            id: 'uncategorized',
            name: 'Diğer / Kategorisiz',
            icon: 'Wallet',
            total: 0,
            subcategoriesData: {
              Genel: { name: 'Genel', total: 0, transactions: [] },
            },
          };
        }
        catMap.uncategorized.total += Number(t.amount);
        catMap.uncategorized.subcategoriesData.Genel.total += Number(t.amount);
        catMap.uncategorized.subcategoriesData.Genel.transactions.push(t);
      }
    });

    return Object.values(catMap).sort((a, b) => b.total - a.total);
  }, [transactions, categories, reportType]);

  const toggleCategory = (id) => {
    setExpandedCategory(expandedCategory === id ? null : id);
    setExpandedSubcategory(null);
  };

  const toggleSubcategory = (name) => {
    setExpandedSubcategory(expandedSubcategory === name ? null : name);
  };

  return (
    <div className="nb-card overflow-hidden">
      <div className="p-4 border-b-2 border-ink bg-cream flex items-center justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-ink">Detaylı Rapor</h3>
        <div className="inline-flex bg-card border-2 border-ink p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setReportType('expense')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
              reportType === 'expense'
                ? 'bg-coral border border-ink text-ink'
                : 'text-ink/70 hover:text-ink'
            }`}
          >
            Giderler
          </button>
          <button
            type="button"
            onClick={() => setReportType('income')}
            className={`px-3 py-1 text-xs font-bold rounded-lg transition-colors ${
              reportType === 'income'
                ? 'bg-lime border border-ink text-ink'
                : 'text-ink/70 hover:text-ink'
            }`}
          >
            Gelirler
          </button>
        </div>
      </div>

      <div className="divide-y-2 divide-ink/15">
        {data.length > 0 ? (
          data.map((cat) => (
            <div key={cat.id}>
              <button
                type="button"
                onClick={() => toggleCategory(cat.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-cream/70 transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {expandedCategory === cat.id ? (
                    <ChevronDown className="w-4 h-4 text-ink shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-ink shrink-0" />
                  )}
                  <span className="font-display font-bold text-sm text-ink truncate">
                    {cat.name}
                  </span>
                </div>
                <span
                  className={`font-display text-sm font-bold px-2 py-0.5 rounded-lg border-2 border-ink shrink-0 ${
                    reportType === 'income' ? 'bg-lime text-ink' : 'bg-coral text-ink'
                  }`}
                >
                  {privacyMode ? '₺***' : formatCurrency(cat.total)}
                </span>
              </button>

              {expandedCategory === cat.id && (
                <div className="bg-cream border-t-2 border-ink/15 divide-y divide-ink/15">
                  {Object.values(cat.subcategoriesData)
                    .sort((a, b) => b.total - a.total)
                    .map((sub) => (
                      <div key={sub.name}>
                        <button
                          type="button"
                          onClick={() => toggleSubcategory(sub.name)}
                          className="w-full flex items-center justify-between py-3 px-4 pl-10 hover:bg-sun/30 transition-colors"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {expandedSubcategory === sub.name ? (
                              <ChevronDown className="w-3.5 h-3.5 text-ink shrink-0" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-ink shrink-0" />
                            )}
                            <span className="text-sm font-semibold text-ink truncate">
                              {sub.name}
                            </span>
                          </div>
                          <span className="font-display text-sm font-bold text-ink shrink-0">
                            {privacyMode ? '₺***' : formatCurrency(sub.total)}
                          </span>
                        </button>

                        {expandedSubcategory === sub.name && (
                          <div className="bg-card border-t border-ink/15 py-1.5 divide-y divide-ink/10">
                            {sub.transactions.map((t) => (
                              <div
                                key={t.id}
                                className="flex justify-between items-center py-2 px-4 pl-14"
                              >
                                <div className="min-w-0 text-xs text-ink/70 font-medium truncate">
                                  <span>{new Date(t.date).toLocaleDateString('tr-TR')}</span>
                                  {t.description && <span> • {t.description}</span>}
                                </div>
                                <span
                                  className={`text-xs font-bold whitespace-nowrap ml-2 px-1.5 py-0.5 rounded border border-ink ${
                                    reportType === 'income' ? 'bg-lime text-ink' : 'bg-coral text-ink'
                                  }`}
                                >
                                  {privacyMode
                                    ? '₺***'
                                    : `${reportType === 'expense' ? '-' : '+'}${formatCurrency(
                                        t.amount
                                      )}`}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                </div>
              )}
            </div>
          ))
        ) : (
          <div className="p-8 text-center text-ink/60 text-sm font-medium">
            Bu dönem için {reportType === 'expense' ? 'gider' : 'gelir'} kaydı bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailedReport;
