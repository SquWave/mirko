import {
  getPeriodForDate,
  getTransactionPeriod,
  isTransactionInPeriod,
} from './creditCardUtils';

const getPaidInstallments = (tx, statementDay) => {
  const today = new Date();
  const txPeriod = getTransactionPeriod(tx, statementDay);
  const todayPeriod = getPeriodForDate(today, statementDay);
  const monthsDiff =
    (todayPeriod.year - txPeriod.year) * 12 + (todayPeriod.month - txPeriod.month);
  return Math.max(0, monthsDiff);
};

/**
 * Computes current balance (or remaining limit for credit cards) for each account.
 */
export const computeAccountBalances = (accounts = [], transactions = []) => {
  const balances = {};
  const today = new Date();

  accounts.forEach((acc) => {
    if (acc.type === 'credit_card') {
      const limit = Number(acc.creditLimit) || 0;
      const statDay = acc.statementDay || 1;
      const currentPeriodDef = getPeriodForDate(today, statDay);

      let totalRemainingDebt = 0;
      let currentPeriodNonInstallment = 0;
      let currentPeriodIncome = 0;

      transactions
        .filter((t) => t.accountId === acc.id)
        .forEach((t) => {
          if (t.type === 'expense') {
            const iCount = Number(t.installmentCount) || 1;
            if (iCount > 1) {
              const totalAmount = Number(t.totalWithInterest) || Number(t.amount);
              const perInstallment = Number(t.installmentAmount) || totalAmount / iCount;
              const paid = Math.min(getPaidInstallments(t, statDay), iCount);
              const remaining = totalAmount - paid * perInstallment;
              totalRemainingDebt += Math.max(remaining, 0);
            } else if (isTransactionInPeriod(t, currentPeriodDef, statDay)) {
              currentPeriodNonInstallment += Number(t.amount);
            }
          } else if (t.type === 'income' && isTransactionInPeriod(t, currentPeriodDef, statDay)) {
            currentPeriodIncome += Number(t.amount);
          }
        });

      balances[acc.id] =
        limit - totalRemainingDebt - currentPeriodNonInstallment + currentPeriodIncome;
    } else {
      balances[acc.id] = Number(acc.initialBalance) || 0;
    }
  });

  transactions.forEach((t) => {
    const acc = accounts.find((a) => a.id === t.accountId);
    if (
      t.accountId &&
      balances[t.accountId] !== undefined &&
      (!acc || acc.type !== 'credit_card')
    ) {
      if (t.type === 'income') {
        balances[t.accountId] += Number(t.amount);
      } else if (t.type === 'expense') {
        balances[t.accountId] -= Number(t.amount);
      } else if (t.type === 'transfer' && t.toAccountId) {
        balances[t.accountId] -= Number(t.amount);
        if (balances[t.toAccountId] !== undefined) {
          balances[t.toAccountId] += Number(t.amount);
        }
      }
    }
  });

  return balances;
};
