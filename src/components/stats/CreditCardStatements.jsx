import React, { useMemo, useState } from 'react';
import {
  CreditCard,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Minus,
} from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';
import {
  getPeriodForDate,
  getPeriodBounds,
  getTransactionPeriod,
  isTransactionInPeriod,
  getInstallmentContribution,
} from '../../utils/creditCardUtils';
import EmptyState from '../common/EmptyState';
import { getSubcategoryName } from '../../data/defaultCategories';
import { useLanguage } from '../../i18n/LanguageContext';
import { resolveAccountName, resolveTransactionDescription } from '../../i18n/formatters';

const CreditCardStatements = ({ transactions = [], accounts = [], privacyMode = false }) => {
  const { lang, locale, t } = useLanguage();
  const [expandedCard, setExpandedCard] = useState(null);
  const [expandedPeriods, setExpandedPeriods] = useState(new Set());

  const togglePeriod = (periodKey) => {
    setExpandedPeriods((prev) => {
      const next = new Set(prev);
      if (next.has(periodKey)) {
        next.delete(periodKey);
      } else {
        next.add(periodKey);
      }
      return next;
    });
  };

  const creditCards = useMemo(
    () => accounts.filter((a) => a.type === 'credit_card'),
    [accounts]
  );

  const getMaxFuturePeriods = (cardTxs, currentPeriodDef, statementDay) => {
    let maxFuture = 0;

    cardTxs.forEach((t) => {
      const iCount = Number(t.installmentCount) || 1;
      if (iCount <= 1) return;

      const txPeriodDef = getTransactionPeriod(t, statementDay);
      const monthsSinceTx =
        (currentPeriodDef.year - txPeriodDef.year) * 12 +
        (currentPeriodDef.month - txPeriodDef.month);

      const remaining = iCount - monthsSinceTx - 1;
      if (remaining > maxFuture) {
        maxFuture = remaining;
      }
    });
    return Math.min(maxFuture, 12);
  };

  const cardData = useMemo(() => {
    const result = {};
    const today = new Date();

    creditCards.forEach((card) => {
      const statementDay = parseInt(card.statementDay) || 1;
      const limit = Number(card.creditLimit) || 0;
      const cardTxs = transactions.filter((t) => t.accountId === card.id && t.type === 'expense');

      const currentPeriodDef = getPeriodForDate(today, statementDay);
      const futurePeriodCount = getMaxFuturePeriods(cardTxs, currentPeriodDef, statementDay);

      const allPeriods = [];

      for (let i = futurePeriodCount; i >= 1; i--) {
        let fMonth = currentPeriodDef.month + i;
        let fYear = currentPeriodDef.year;
        while (fMonth > 11) {
          fMonth -= 12;
          fYear++;
        }
        const pDef = { month: fMonth, year: fYear };
        const bounds = getPeriodBounds(pDef, statementDay);
        allPeriods.push({ start: bounds.start, end: bounds.end, periodDef: pDef, type: 'future' });
      }

      const currentBounds = getPeriodBounds(currentPeriodDef, statementDay);
      allPeriods.push({
        start: currentBounds.start,
        end: currentBounds.end,
        periodDef: currentPeriodDef,
        type: 'current',
      });

      for (let i = 1; i <= 12; i++) {
        let pMonth = currentPeriodDef.month - i;
        let pYear = currentPeriodDef.year;
        while (pMonth < 0) {
          pMonth += 12;
          pYear--;
        }
        const pDef = { month: pMonth, year: pYear };
        const bounds = getPeriodBounds(pDef, statementDay);
        allPeriods.push({ start: bounds.start, end: bounds.end, periodDef: pDef, type: 'past' });
      }

      const periodData = allPeriods.map((period) => {
        const singleTxs = cardTxs.filter(
          (t) =>
            (Number(t.installmentCount) || 1) <= 1 &&
            isTransactionInPeriod(t, period.periodDef, statementDay)
        );
        const singleTotal = singleTxs.reduce((sum, t) => sum + Number(t.amount), 0);

        const installmentItems = [];
        let installmentTotal = 0;
        cardTxs.forEach((t) => {
          const iCount = Number(t.installmentCount) || 1;
          if (iCount > 1) {
            const contrib = getInstallmentContribution(t, period.periodDef, statementDay);
            if (contrib > 0) {
              installmentTotal += contrib;
              const txPeriodDef = getTransactionPeriod(t, statementDay);
              const monthsDiff =
                (period.periodDef.year - txPeriodDef.year) * 12 +
                (period.periodDef.month - txPeriodDef.month);
              installmentItems.push({
                ...t,
                periodAmount: contrib,
                isInstallment: true,
                currentInstallment: monthsDiff + 1,
                totalInstallments: iCount,
              });
            }
          }
        });

        const incomeTxs = transactions.filter(
          (t) =>
            t.accountId === card.id &&
            t.type === 'income' &&
            isTransactionInPeriod(t, period.periodDef, statementDay)
        );
        const periodIncome = incomeTxs.reduce((sum, t) => sum + Number(t.amount), 0);

        const periodTransactions = [
          ...singleTxs.map((t) => ({
            ...t,
            periodAmount: Number(t.amount),
            isInstallment: false,
          })),
          ...installmentItems,
          ...incomeTxs.map((t) => ({
            ...t,
            periodAmount: Number(t.amount),
            isInstallment: false,
          })),
        ];

        periodTransactions.sort((a, b) => new Date(b.date) - new Date(a.date));

        const total = Math.round((singleTotal + installmentTotal - periodIncome) * 100) / 100;
        const startStr = period.start.toLocaleDateString(locale, {
          day: 'numeric',
          month: 'short',
        });
        const endStr = period.end.toLocaleDateString(locale, {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        });
        const periodKey = `${card.id}-${period.periodDef.year}-${period.periodDef.month}`;

        return {
          ...period,
          key: periodKey,
          label: `${startStr} – ${endStr}`,
          total,
          singleTotal: Math.round(singleTotal * 100) / 100,
          installmentTotal: Math.round(installmentTotal * 100) / 100,
          incomeTotal: Math.round(periodIncome * 100) / 100,
          txCount: periodTransactions.length,
          transactions: periodTransactions,
          isCurrent: period.type === 'current',
          isFuture: period.type === 'future',
        };
      });

      const filtered = [];
      let emptyPastCount = 0;
      periodData.forEach((p) => {
        if (p.isCurrent || p.isFuture) {
          filtered.push(p);
        } else if (p.total > 0) {
          filtered.push(p);
          emptyPastCount = 0;
        } else {
          emptyPastCount++;
          if (emptyPastCount <= 2) filtered.push(p);
        }
      });

      const pastTotals = periodData
        .filter((p) => p.type === 'past' && p.total > 0)
        .map((p) => p.total);
      const avgSpending =
        pastTotals.length > 0 ? pastTotals.reduce((a, b) => a + b, 0) / pastTotals.length : 0;

      result[card.id] = { periods: filtered, avgSpending, limit };
    });

    return result;
  }, [creditCards, transactions, locale]);

  if (creditCards.length === 0) {
    return (
      <EmptyState
        icon={CreditCard}
        title={t('wealth.statements.emptyTitle')}
        description={t('wealth.statements.emptyDescription')}
      />
    );
  }

  const getTrendIcon = (current, avg) => {
    if (avg === 0 || current === 0) return <Minus className="w-3.5 h-3.5 text-ink/50" />;
    if (current > avg * 1.1) return <TrendingUp className="w-3.5 h-3.5 text-ink" />;
    if (current < avg * 0.9) return <TrendingDown className="w-3.5 h-3.5 text-ink" />;
    return <Minus className="w-3.5 h-3.5 text-ink/50" />;
  };

  return (
    <div className="nb-card overflow-hidden">
      <div className="p-4 border-b-2 border-ink bg-sun flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg border-2 border-ink bg-card">
          <CreditCard className="w-4 h-4 text-ink" />
        </div>
        <h3 className="font-display text-lg font-bold text-ink">
          {t('wealth.statements.title')}
        </h3>
      </div>

      <div className="divide-y-2 divide-ink/15">
        {creditCards.map((card) => {
          const data = cardData[card.id];
          if (!data) return null;
          const { periods, avgSpending, limit } = data;
          const isExpanded = expandedCard === card.id;
          const currentPeriod = periods.find((p) => p.isCurrent);

          return (
            <div key={card.id}>
              <button
                type="button"
                onClick={() => setExpandedCard(isExpanded ? null : card.id)}
                className="w-full flex items-center justify-between p-4 hover:bg-cream/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-ink shrink-0" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-ink shrink-0" />
                  )}
                  <div className="text-left min-w-0">
                    <div className="font-display font-bold text-sm text-ink truncate">
                      {resolveAccountName(card, t)}
                    </div>
                    <div className="text-[11px] font-medium text-ink/65 tabular-nums">
                      {t('wealth.statements.limitCutLabel', {
                        limit: formatCurrency(limit, privacyMode, locale),
                        day: card.statementDay,
                      })}
                    </div>
                  </div>
                </div>
                {currentPeriod && (
                  <div className="text-right shrink-0 ml-2">
                    <div className="font-display text-sm font-bold px-2 py-0.5 rounded-lg border-2 border-ink bg-coral text-ink tabular-nums">
                      {formatCurrency(currentPeriod.total, privacyMode, locale)}
                    </div>
                    <div className="text-[10px] font-semibold text-ink/65 mt-0.5">
                      {t('wealth.statements.thisPeriod')}
                    </div>
                  </div>
                )}
              </button>

              {isExpanded && (
                <div className="bg-cream border-t-2 border-ink/15">
                  {avgSpending > 0 && (
                    <div className="px-4 py-2 bg-card border-b border-ink/15 flex items-center justify-between">
                      <span className="text-xs font-medium text-ink/70">
                        {t('wealth.statements.avgSpending')}
                      </span>
                      <span className="font-display text-xs font-bold text-ink tabular-nums">
                        {formatCurrency(avgSpending, privacyMode, locale)}
                      </span>
                    </div>
                  )}

                  {periods.map((period, idx) => {
                    const barWidth = limit > 0 ? Math.min((period.total / limit) * 100, 100) : 0;
                    const isPeriodExpanded = expandedPeriods.has(period.key);

                    return (
                      <div key={period.key || idx} className="border-b border-ink/15 last:border-0">
                        <button
                          type="button"
                          onClick={() => togglePeriod(period.key)}
                          className={`w-full relative py-3 px-4 pl-6 text-left transition-colors hover:bg-card/80 flex items-center justify-between cursor-pointer ${
                            period.isCurrent ? 'bg-sun/25' : period.isFuture ? 'bg-lime/20' : ''
                          }`}
                        >
                          <div
                            className={`absolute left-0 top-0 bottom-0 opacity-20 pointer-events-none ${
                              period.isCurrent
                                ? 'bg-sun'
                                : period.isFuture
                                ? 'bg-lime'
                                : 'bg-coral'
                            }`}
                            style={{ width: `${barWidth}%` }}
                          />

                          <div className="relative flex items-center gap-2.5 min-w-0">
                            <div className="text-ink shrink-0">
                              {isPeriodExpanded ? (
                                <ChevronDown className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronRight className="w-3.5 h-3.5" />
                              )}
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                {period.isCurrent && (
                                  <span className="text-[10px] font-bold text-ink bg-sun border border-ink px-1.5 py-0.2 rounded">
                                    {t('wealth.statements.currentBadge')}
                                  </span>
                                )}
                                {period.isFuture && (
                                  <span className="text-[10px] font-bold text-ink bg-lime border border-ink px-1.5 py-0.2 rounded">
                                    {t('wealth.statements.futureBadge')}
                                  </span>
                                )}
                                <span className="text-sm font-bold text-ink">{period.label}</span>
                              </div>
                              <div className="flex items-center gap-2 mt-0.5 flex-wrap text-[11px] font-medium text-ink/70 tabular-nums">
                                <span>
                                  {period.txCount > 0
                                    ? t('wealth.statements.txCount', { count: period.txCount })
                                    : t('wealth.statements.noTx')}
                                </span>
                                {period.installmentTotal > 0 && (
                                  <span>
                                    •{' '}
                                    {t('wealth.statements.installmentShort', {
                                      amount: formatCurrency(
                                        period.installmentTotal,
                                        privacyMode,
                                        locale
                                      ),
                                    })}
                                  </span>
                                )}
                                {period.incomeTotal > 0 && (
                                  <span>
                                    •{' '}
                                    {t('wealth.statements.refundShort', {
                                      amount: formatCurrency(
                                        period.incomeTotal,
                                        privacyMode,
                                        locale
                                      ),
                                    })}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="relative flex items-center gap-2 shrink-0 ml-2">
                            {!period.isCurrent &&
                              !period.isFuture &&
                              getTrendIcon(period.total, avgSpending)}
                            <span className="font-display text-sm font-bold text-ink tabular-nums">
                              {period.total === 0
                                ? '–'
                                : formatCurrency(period.total, privacyMode, locale)}
                            </span>
                          </div>
                        </button>

                        {isPeriodExpanded && (
                          <div className="bg-card border-t border-ink/15 px-4 py-2">
                            {period.transactions.length === 0 ? (
                              <div className="text-xs text-ink/60 py-3 text-center font-medium">
                                {t('wealth.statements.emptyPeriod')}
                              </div>
                            ) : (
                              <div className="divide-y divide-ink/10">
                                {period.transactions.map((tx, txIdx) => {
                                  const localizedDesc = resolveTransactionDescription(tx, t);
                                  return (
                                    <div
                                      key={tx.id ? `${tx.id}-${txIdx}` : txIdx}
                                      className="py-2.5 flex items-center justify-between gap-3"
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-xs font-bold text-ink truncate">
                                            {tx.category
                                              ? getSubcategoryName(tx.category, lang)
                                              : tx.type === 'income'
                                              ? t('wealth.statements.fallbackIncome')
                                              : t('wealth.statements.fallbackExpense')}
                                          </span>
                                          {tx.isInstallment && (
                                            <span className="text-[10px] font-bold bg-sun border border-ink text-ink px-1.5 py-0.2 rounded">
                                              {t('wealth.statements.installmentBadge', {
                                                current: tx.currentInstallment,
                                                total: tx.totalInstallments,
                                              })}
                                            </span>
                                          )}
                                          {tx.postponeToNextStatement && (
                                            <span className="text-[10px] font-bold bg-cream border border-ink text-ink px-1.5 py-0.2 rounded">
                                              {t('wealth.quickTx.nextStatement')}
                                            </span>
                                          )}
                                          {tx.includeInPreviousStatement && (
                                            <span className="text-[10px] font-bold bg-lime border border-ink text-ink px-1.5 py-0.2 rounded">
                                              {t('wealth.quickTx.prevStatement')}
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex items-center gap-1.5 mt-0.5 text-[11px] font-medium text-ink/65">
                                          <span>
                                            {new Date(tx.date).toLocaleDateString(locale, {
                                              day: 'numeric',
                                              month: 'short',
                                              year: 'numeric',
                                            })}
                                          </span>
                                          {localizedDesc && (
                                            <>
                                              <span>•</span>
                                              <span className="truncate max-w-[200px] sm:max-w-xs">
                                                {localizedDesc}
                                              </span>
                                            </>
                                          )}
                                        </div>
                                      </div>

                                      <div className="text-right shrink-0">
                                        <div
                                          className={`text-xs font-bold px-1.5 py-0.5 rounded border border-ink tabular-nums ${
                                            tx.type === 'income'
                                              ? 'bg-lime text-ink'
                                              : 'bg-coral text-ink'
                                          }`}
                                        >
                                          {tx.type === 'income' ? '+' : '-'}
                                          {formatCurrency(tx.periodAmount, privacyMode, locale)}
                                        </div>
                                        {tx.isInstallment && (tx.totalWithInterest || tx.amount) && (
                                          <div className="text-[10px] font-medium text-ink/65 mt-0.5 tabular-nums">
                                            {t('wealth.statements.totalLabel', {
                                              amount: formatCurrency(
                                                tx.totalWithInterest || tx.amount,
                                                privacyMode,
                                                locale
                                              ),
                                            })}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CreditCardStatements;
