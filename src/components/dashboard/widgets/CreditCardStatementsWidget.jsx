import React, { useMemo, useState } from 'react';
import { CreditCard, ChevronDown, ChevronRight } from 'lucide-react';
import { formatCurrency } from '../../../utils/formatters';
import {
  getPeriodForDate,
  getPeriodBounds,
  getTransactionPeriod,
  isTransactionInPeriod,
  getInstallmentContribution,
} from '../../../utils/creditCardUtils';
import { useLanguage } from '../../../i18n/LanguageContext';
import { formatPercentLocalized, resolveAccountName } from '../../../i18n/formatters';

const CreditCardStatementsWidget = ({ transactions = [], accounts = [], privacyMode = false }) => {
  const { lang, locale, t } = useLanguage();
  const [expandedCard, setExpandedCard] = useState(null);

  const creditCards = accounts.filter((a) => a.type === 'credit_card');

  const cardData = useMemo(() => {
    const result = {};
    const today = new Date();

    creditCards.forEach((card) => {
      const statementDay = parseInt(card.statementDay) || 1;
      const limit = Number(card.creditLimit) || 0;
      const cardTxs = transactions.filter((t) => t.accountId === card.id && t.type === 'expense');

      const currentPeriodDef = getPeriodForDate(today, statementDay);
      const currentBounds = getPeriodBounds(currentPeriodDef, statementDay);

      const singleTotal = cardTxs
        .filter(
          (t) =>
            (Number(t.installmentCount) || 1) <= 1 &&
            isTransactionInPeriod(t, currentPeriodDef, statementDay)
        )
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const installmentTotal = cardTxs
        .filter((t) => (Number(t.installmentCount) || 1) > 1)
        .reduce((sum, t) => sum + getInstallmentContribution(t, currentPeriodDef, statementDay), 0);

      const currentIncome = transactions
        .filter(
          (t) =>
            t.accountId === card.id &&
            t.type === 'income' &&
            isTransactionInPeriod(t, currentPeriodDef, statementDay)
        )
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const currentTotal = Math.round((singleTotal + installmentTotal - currentIncome) * 100) / 100;

      let prevM = currentPeriodDef.month - 1;
      let prevY = currentPeriodDef.year;
      if (prevM < 0) {
        prevM = 11;
        prevY--;
      }
      const prevPeriodDef = { month: prevM, year: prevY };

      const prevSingle = cardTxs
        .filter(
          (t) =>
            (Number(t.installmentCount) || 1) <= 1 &&
            isTransactionInPeriod(t, prevPeriodDef, statementDay)
        )
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const prevInstallment = cardTxs
        .filter((t) => (Number(t.installmentCount) || 1) > 1)
        .reduce((sum, t) => sum + getInstallmentContribution(t, prevPeriodDef, statementDay), 0);

      const prevIncome = transactions
        .filter(
          (t) =>
            t.accountId === card.id &&
            t.type === 'income' &&
            isTransactionInPeriod(t, prevPeriodDef, statementDay)
        )
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const prevTotal = Math.round((prevSingle + prevInstallment - prevIncome) * 100) / 100;

      const startStr = currentBounds.start.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
      });
      const endStr = currentBounds.end.toLocaleDateString(locale, {
        day: 'numeric',
        month: 'short',
      });

      let totalRemainingDebt = 0;
      let currentPeriodIncome = 0;

      transactions
        .filter((t) => t.accountId === card.id && t.type === 'income')
        .forEach((t) => {
          if (isTransactionInPeriod(t, currentPeriodDef, statementDay)) {
            currentPeriodIncome += Number(t.amount);
          }
        });

      cardTxs
        .filter((t) => (Number(t.installmentCount) || 1) > 1)
        .forEach((t) => {
          const iCount = Number(t.installmentCount) || 1;
          const totalAmt = Number(t.totalWithInterest) || Number(t.amount);
          const perInst = Number(t.installmentAmount) || totalAmt / iCount;

          const txPeriodDef = getTransactionPeriod(t, statementDay);
          const paidMonths =
            (currentPeriodDef.year - txPeriodDef.year) * 12 +
            (currentPeriodDef.month - txPeriodDef.month);
          const paid = Math.min(Math.max(paidMonths, 0), iCount);
          totalRemainingDebt += Math.max(totalAmt - paid * perInst, 0);
        });

      const availableLimit = limit - totalRemainingDebt - singleTotal + currentPeriodIncome;

      result[card.id] = {
        currentTotal,
        prevTotal,
        limit,
        availableLimit: Math.round(availableLimit * 100) / 100,
        periodLabel: `${startStr} – ${endStr}`,
        utilizationPercent: limit > 0 ? Math.round(((limit - availableLimit) / limit) * 100) : 0,
        txCount: cardTxs.filter((t) => isTransactionInPeriod(t, currentPeriodDef, statementDay))
          .length,
      };
    });

    return result;
  }, [creditCards, transactions, locale]);

  if (creditCards.length === 0) return null;

  const displayValue = (val) => formatCurrency(val, privacyMode, locale);

  return (
    <div className="nb-card overflow-hidden">
      <div className="p-4 border-b-2 border-ink bg-sun flex items-center gap-2.5">
        <div className="p-1.5 rounded-lg border-2 border-ink bg-card">
          <CreditCard className="w-4 h-4 text-ink" />
        </div>
        <h3 className="font-display font-bold text-base text-ink">
          {t('wealth.statements.title')}
        </h3>
      </div>

      <div className="divide-y-2 divide-ink/15">
        {creditCards.map((card) => {
          const data = cardData[card.id];
          if (!data) return null;
          const isExpanded = expandedCard === card.id;
          const changePercent =
            data.prevTotal > 0
              ? Math.round(((data.currentTotal - data.prevTotal) / data.prevTotal) * 100)
              : 0;

          return (
            <div key={card.id} className="p-4">
              <button
                type="button"
                onClick={() => setExpandedCard(isExpanded ? null : card.id)}
                className="w-full text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {isExpanded ? (
                      <ChevronDown className="w-4 h-4 text-ink shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-ink shrink-0" />
                    )}
                    <span className="font-display font-bold text-ink text-sm truncate">
                      {resolveAccountName(card, t)}
                    </span>
                  </div>
                  <span className="font-display text-base font-bold text-ink shrink-0 tabular-nums">
                    {displayValue(data.currentTotal)}
                  </span>
                </div>
              </button>

              {/* Progress bar */}
              <div className="mt-2.5 ml-6">
                <div className="flex justify-between text-[11px] font-semibold text-ink/70 mb-1 tabular-nums">
                  <span>{data.periodLabel}</span>
                  <span>
                    {t('wealth.statements.utilization', {
                      percent: formatPercentLocalized(data.utilizationPercent, lang),
                    })}
                  </span>
                </div>
                <div className="h-2.5 bg-cream border-2 border-ink rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      data.utilizationPercent > 80
                        ? 'bg-coral'
                        : data.utilizationPercent > 50
                        ? 'bg-sun'
                        : 'bg-lime'
                    }`}
                    style={{ width: `${Math.min(Math.max(data.utilizationPercent, 0), 100)}%` }}
                  />
                </div>
              </div>

              {/* Expanded details */}
              {isExpanded && (
                <div className="mt-3 ml-6 p-3 rounded-xl border-2 border-ink bg-cream space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink/70 font-medium">
                      {t('wealth.statements.periodTxLabel')}
                    </span>
                    <span className="font-bold text-ink tabular-nums">
                      {t('wealth.statements.txCount', { count: data.txCount })}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-ink/70 font-medium">
                      {t('wealth.statements.availableLimit')}
                    </span>
                    <span className="font-bold text-ink tabular-nums">
                      {displayValue(data.availableLimit)}
                    </span>
                  </div>
                  {data.prevTotal > 0 && (
                    <div className="flex justify-between text-xs items-center">
                      <span className="text-ink/70 font-medium">
                        {t('wealth.statements.prevPeriod')}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-ink tabular-nums">
                          {displayValue(data.prevTotal)}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-1.5 py-0.5 rounded border border-ink tabular-nums ${
                            changePercent > 0
                              ? 'bg-coral text-ink'
                              : changePercent < 0
                              ? 'bg-lime text-ink'
                              : 'bg-card text-ink'
                          }`}
                        >
                          {changePercent > 0 ? '+' : ''}
                          {changePercent}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CreditCardStatementsWidget;
