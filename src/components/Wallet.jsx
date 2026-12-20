import React, { useState, useMemo } from 'react';
import {
  Plus,
  Trash2,
  ArrowUpCircle,
  ArrowDownCircle,
  Wallet as WalletIcon,
  CreditCard,
  Building2,
  ArrowRightLeft,
  Pencil,
  X,
  HandCoins,
  Home,
  Utensils,
  Bus,
  Car,
  ShoppingBag,
  Film,
  HeartPulse,
  ChartNoAxesCombined,
  BanknoteArrowDown,
  IterationCw,
  ReceiptText,
  Filter,
  Search,
} from 'lucide-react';
import { formatDateForInput } from '../utils/formatters';
import {
  getPeriodForDate,
  getPeriodBounds,
  getTransactionPeriod,
  isTransactionInPeriod,
  getInstallmentContribution,
} from '../utils/creditCardUtils';
import EmptyState from './common/EmptyState';

const CATEGORY_ICONS = {
  Briefcase: HandCoins,
  TrendingUp: ChartNoAxesCombined,
  Gift: BanknoteArrowDown,
  RefreshCw: IterationCw,
  Home: Home,
  Utensils: Utensils,
  Bus: Bus,
  Car: Car,
  ShoppingBag: ShoppingBag,
  Film: Film,
  HeartPulse: HeartPulse,
  CreditCard: CreditCard,
  HandCoins: HandCoins,
  ChartNoAxesCombined: ChartNoAxesCombined,
  BanknoteArrowDown: BanknoteArrowDown,
  IterationCw: IterationCw,
  ReceiptText: ReceiptText,
};

const renderCategoryIcon = (iconName) => {
  const Icon = CATEGORY_ICONS[iconName] || WalletIcon;
  return <Icon className="w-4 h-4 text-ink" />;
};

const formatTRY = (val) =>
  new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(val);

const TransactionJournalRow = ({
  transaction: t,
  accounts,
  categories,
  privacyMode,
  showDate = true,
  onEdit,
  onDelete,
}) => {
  const account = accounts.find((a) => a.id === t.accountId);
  const toAccount = t.toAccountId ? accounts.find((a) => a.id === t.toAccountId) : null;

  let iconName = 'Wallet';
  if (t.type !== 'transfer') {
    const mainCat = categories.find(
      (c) => c.subcategories.includes(t.category) || c.name === t.category
    );
    if (mainCat) iconName = mainCat.icon;
  }

  const badgeBg =
    t.type === 'income' ? 'bg-lime' : t.type === 'transfer' ? 'bg-sun' : 'bg-coral';

  return (
    <div className="nb-card-sm p-3.5 sm:p-4 flex items-center justify-between gap-3 hover:bg-cream/60 transition-colors">
      <div className="flex items-center gap-3 min-w-0">
        <div className={`p-2 rounded-xl border-2 border-ink shrink-0 ${badgeBg}`}>
          {t.type === 'transfer' ? (
            <ArrowRightLeft className="w-4 h-4 text-ink" />
          ) : (
            renderCategoryIcon(iconName)
          )}
        </div>
        <div className="min-w-0">
          <div className="font-display font-bold text-sm text-ink truncate">
            {t.category || (t.type === 'transfer' ? 'Transfer' : 'İşlem')}
          </div>
          <div className="text-xs text-ink/70 font-medium truncate">
            {showDate && <span>{new Date(t.date).toLocaleDateString('tr-TR')}</span>}
            {account && (
              <span>
                {showDate ? ' • ' : ''}
                {account.name} {toAccount ? `→ ${toAccount.name}` : ''}
              </span>
            )}
          </div>
          {t.description && (
            <div className="text-xs text-ink/60 mt-0.5 truncate">{t.description}</div>
          )}
          <div className="flex flex-wrap gap-1.5 mt-1 empty:hidden">
            {t.installmentCount > 1 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-sun border border-ink text-ink">
                {t.installmentCount} Taksit •{' '}
                {privacyMode ? '₺***' : formatTRY(t.installmentAmount)}/ay
              </span>
            )}
            {t.postponeToNextStatement && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-cream border border-ink text-ink">
                Sonraki Ekstre
              </span>
            )}
            {t.includeInPreviousStatement && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-lime/60 border border-ink text-ink">
                Önceki Ekstre
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`font-display text-sm font-bold px-2.5 py-1 rounded-lg border-2 border-ink whitespace-nowrap ${badgeBg} text-ink`}
        >
          {t.type === 'income' ? '+' : t.type === 'transfer' ? '' : '-'}
          {privacyMode ? '₺***' : formatTRY(t.amount)}
        </span>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => onEdit(t)}
            className="p-1.5 rounded-lg border-2 border-transparent hover:border-ink hover:bg-sun text-ink/70 hover:text-ink transition-colors"
            aria-label="İşlemi düzenle"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirm('Bu işlemi silmek istediğinize emin misiniz?')) {
                onDelete(t.id);
              }
            }}
            className="p-1.5 rounded-lg border-2 border-transparent hover:border-ink hover:bg-coral text-ink/70 hover:text-ink transition-colors"
            aria-label="İşlemi sil"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

const Wallet = ({
  transactions = [],
  onAddTransaction,
  onUpdateTransaction,
  onDeleteTransaction,
  accounts = [],
  onAddAccount,
  onUpdateAccount,
  onDeleteAccount,
  categories = [],
  privacyMode = false,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [type, setType] = useState('income');
  const [date, setDate] = useState(formatDateForInput());
  const [selectedAccountId, setSelectedAccountId] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [editingTransaction, setEditingTransaction] = useState(null);
  const [installmentCount, setInstallmentCount] = useState('1');
  const [totalWithInterest, setTotalWithInterest] = useState('');
  const [useInterest, setUseInterest] = useState(false);
  const [postponeToNextStatement, setPostponeToNextStatement] = useState(false);
  const [includeInPreviousStatement, setIncludeInPreviousStatement] = useState(false);

  const [isAddingAccount, setIsAddingAccount] = useState(false);
  const [accountName, setAccountName] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const [accountType, setAccountType] = useState('cash');
  const [creditLimit, setCreditLimit] = useState('');
  const [statementDay, setStatementDay] = useState('1');
  const [editingAccount, setEditingAccount] = useState(null);
  const [selectedCreditCard, setSelectedCreditCard] = useState(null);

  const [showFilters, setShowFilters] = useState(false);
  const [filterCategory, setFilterCategory] = useState('');
  const [filterAccount, setFilterAccount] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const safeTransactions = useMemo(() => transactions || [], [transactions]);

  const getCreditCardPeriods = (acc) => {
    if (acc.type !== 'credit_card') return [];

    const periods = [];
    const today = new Date();
    const statDay = parseInt(acc.statementDay) || 1;
    const currentPeriodDef = getPeriodForDate(today, statDay);

    const cardTxs = safeTransactions.filter((t) => t.accountId === acc.id);
    let maxFuturePeriods = 0;

    cardTxs
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const iCount = Number(t.installmentCount) || 1;
        if (iCount > 1) {
          const txPeriodDef = getTransactionPeriod(t, statDay);
          const monthsSinceTx =
            (currentPeriodDef.year - txPeriodDef.year) * 12 +
            (currentPeriodDef.month - txPeriodDef.month);
          const remaining = iCount - monthsSinceTx - 1;
          if (remaining > maxFuturePeriods) {
            maxFuturePeriods = remaining;
          }
        }
      });

    maxFuturePeriods = Math.min(maxFuturePeriods, 12);

    const buildPeriodEntry = (periodDef, labelPrefix = '') => {
      const { start, end } = getPeriodBounds(periodDef, statDay);

      const singleTxs = cardTxs.filter(
        (t) =>
          t.type === 'expense' &&
          (Number(t.installmentCount) || 1) <= 1 &&
          isTransactionInPeriod(t, periodDef, statDay)
      );

      const installmentContribs = [];
      cardTxs
        .filter((t) => t.type === 'expense' && (Number(t.installmentCount) || 1) > 1)
        .forEach((t) => {
          const contrib = getInstallmentContribution(t, periodDef, statDay);
          if (contrib > 0) {
            installmentContribs.push({ ...t, installmentContrib: contrib });
          }
        });

      const incomeTxs = cardTxs.filter(
        (t) => t.type === 'income' && isTransactionInPeriod(t, periodDef, statDay)
      );

      const singleTotal = singleTxs.reduce((sum, t) => sum + Number(t.amount), 0);
      const installmentTotal = installmentContribs.reduce(
        (sum, t) => sum + t.installmentContrib,
        0
      );
      const incomeTotal = incomeTxs.reduce((sum, t) => sum + Number(t.amount), 0);
      const periodTotal = singleTotal + installmentTotal - incomeTotal;

      const label = labelPrefix
        ? labelPrefix
        : start.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });

      return {
        label,
        start,
        end,
        total: periodTotal,
        transactions: [...singleTxs, ...installmentContribs, ...incomeTxs],
      };
    };

    for (let i = maxFuturePeriods; i >= 1; i--) {
      let fMonth = currentPeriodDef.month + i;
      let fYear = currentPeriodDef.year;
      while (fMonth > 11) {
        fMonth -= 12;
        fYear++;
      }
      const pDef = { month: fMonth, year: fYear };
      const { start } = getPeriodBounds(pDef, statDay);
      const mName = start.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' });
      periods.push(buildPeriodEntry(pDef, `${mName} (Gelecek)`));
    }

    periods.push(buildPeriodEntry(currentPeriodDef, 'Güncel Dönem'));

    for (let i = 1; i <= 12; i++) {
      let pMonth = currentPeriodDef.month - i;
      let pYear = currentPeriodDef.year;
      while (pMonth < 0) {
        pMonth += 12;
        pYear--;
      }
      const pDef = { month: pMonth, year: pYear };
      const entry = buildPeriodEntry(pDef);
      if (entry.transactions.length > 0 || entry.total > 0) {
        periods.push(entry);
      }
    }

    return periods;
  };

  const getPaidInstallments = (tx, statDay) => {
    const today = new Date();
    const txPeriod = getTransactionPeriod(tx, statDay);
    const todayPeriod = getPeriodForDate(today, statDay);

    const monthsDiff =
      (todayPeriod.year - txPeriod.year) * 12 + (todayPeriod.month - txPeriod.month);
    return Math.max(0, monthsDiff);
  };

  const accountBalances = useMemo(() => {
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

        safeTransactions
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

    safeTransactions.forEach((t) => {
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
  }, [accounts, safeTransactions]);

  const totalBalance = Object.entries(accountBalances)
    .filter(([accId]) => {
      const acc = accounts.find((a) => a.id === accId);
      return acc && acc.type !== 'credit_card';
    })
    .reduce((sum, [, balance]) => sum + balance, 0);

  const availableCategories = useMemo(
    () => categories.filter((c) => c.type === type),
    [categories, type]
  );

  const filteredTransactions = useMemo(() => {
    return safeTransactions.filter((t) => {
      if (filterCategory) {
        const mainCat = categories.find((c) => c.id === filterCategory);
        if (!mainCat) return false;
        if (!mainCat.subcategories.includes(t.category) && mainCat.name !== t.category) return false;
      }
      if (filterAccount && t.accountId !== filterAccount) return false;
      if (filterStartDate) {
        const txDate = new Date(t.date);
        const startDate = new Date(filterStartDate);
        startDate.setHours(0, 0, 0, 0);
        if (txDate < startDate) return false;
      }
      if (filterEndDate) {
        const txDate = new Date(t.date);
        const endDate = new Date(filterEndDate);
        endDate.setHours(23, 59, 59, 999);
        if (txDate > endDate) return false;
      }
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const desc = t.description ? t.description.toLowerCase() : '';
        if (!desc.includes(query)) return false;
      }
      return true;
    });
  }, [
    safeTransactions,
    filterCategory,
    filterAccount,
    filterStartDate,
    filterEndDate,
    searchQuery,
    categories,
  ]);

  const hasActiveFilters =
    filterCategory || filterAccount || filterStartDate || filterEndDate || searchQuery;

  const clearFilters = () => {
    setFilterCategory('');
    setFilterAccount('');
    setFilterStartDate('');
    setFilterEndDate('');
    setSearchQuery('');
  };

  const handleAddAccount = (e) => {
    e.preventDefault();
    if (!accountName) return;

    if (accountType === 'credit_card' && !creditLimit) {
      alert('Kredi kartı için limit girmeniz zorunludur.');
      return;
    }

    const accountData = {
      id: Date.now().toString(),
      name: accountName,
      type: accountType,
    };

    if (accountType === 'credit_card') {
      accountData.creditLimit = Number(creditLimit) || 0;
      accountData.statementDay = parseInt(statementDay) || 1;
      accountData.initialBalance = 0;
    } else {
      accountData.initialBalance = Number(initialBalance) || 0;
    }

    onAddAccount(accountData);

    setAccountName('');
    setInitialBalance('');
    setCreditLimit('');
    setStatementDay('1');
    setAccountType('cash');
    setIsAddingAccount(false);
  };

  const handleEditAccount = (account) => {
    setEditingAccount({ ...account });
  };

  const handleSaveAccount = (e) => {
    e.preventDefault();
    if (!editingAccount || !editingAccount.name) return;

    if (editingAccount.type === 'credit_card' && !editingAccount.creditLimit) {
      alert('Kredi kartı için limit girmeniz zorunludur.');
      return;
    }

    const updatedAccount = { ...editingAccount };

    if (editingAccount.type === 'credit_card') {
      updatedAccount.creditLimit = Number(editingAccount.creditLimit) || 0;
      updatedAccount.statementDay = parseInt(editingAccount.statementDay) || 1;
      updatedAccount.initialBalance = 0;
    } else {
      updatedAccount.initialBalance = Number(editingAccount.initialBalance) || 0;
    }

    onUpdateAccount(updatedAccount);
    setEditingAccount(null);
  };

  const handleAddTransaction = (e) => {
    e.preventDefault();

    const numAmount = Number(amount);
    if (!amount || numAmount <= 0) {
      alert("Lütfen 0'dan büyük bir tutar girin.");
      return;
    }

    if (!selectedAccountId) {
      alert('Lütfen bir hesap seçin.');
      return;
    }

    if (type === 'transfer' && !toAccountId) {
      alert('Lütfen hedef hesabı seçin.');
      return;
    }

    if (type === 'transfer' && selectedAccountId === toAccountId) {
      alert('Aynı hesaba transfer yapamazsınız.');
      return;
    }

    if (type !== 'transfer' && !category) {
      alert('Lütfen bir kategori seçin.');
      return;
    }

    if (type === 'expense') {
      const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
      if (selectedAccount && selectedAccount.type === 'credit_card') {
        const remainingLimit = accountBalances[selectedAccountId] || 0;
        const effectiveTotal =
          useInterest && totalWithInterest ? Number(totalWithInterest) : numAmount;
        if (effectiveTotal > remainingLimit) {
          alert(
            `Kart limitiniz aşılıyor!\n\nKalan limit: ${formatTRY(
              remainingLimit
            )}\nHarcama tutarı: ${formatTRY(effectiveTotal)}`
          );
          return;
        }
      }
    }

    const selectedAccount = accounts.find((a) => a.id === selectedAccountId);
    const isCreditCard = selectedAccount && selectedAccount.type === 'credit_card';
    const iCount = isCreditCard ? Number(installmentCount) || 1 : 1;
    const effectiveTotal =
      isCreditCard && useInterest && totalWithInterest ? Number(totalWithInterest) : numAmount;
    const perInstallment =
      iCount > 1 ? Math.round((effectiveTotal / iCount) * 100) / 100 : numAmount;

    const isIncludePrev = isCreditCard && type === 'income' && includeInPreviousStatement;
    const isPostponeNext = isCreditCard && !isIncludePrev && postponeToNextStatement;

    onAddTransaction({
      id: Date.now(),
      amount: numAmount,
      description: description || (type === 'transfer' ? 'Transfer' : 'İşlem'),
      category: type === 'transfer' ? 'Transfer' : category,
      type,
      date: new Date(date).toISOString(),
      accountId: selectedAccountId,
      toAccountId: type === 'transfer' ? toAccountId : null,
      ...(isPostponeNext ? { postponeToNextStatement: true } : {}),
      ...(isIncludePrev ? { includeInPreviousStatement: true } : {}),
      ...(isCreditCard && iCount > 1
        ? {
            installmentCount: iCount,
            installmentAmount: perInstallment,
            totalWithInterest: useInterest ? effectiveTotal : null,
            installmentStartDate: new Date(date).toISOString(),
          }
        : {}),
    });

    setAmount('');
    setDescription('');
    setCategory('');
    setToAccountId('');
    setInstallmentCount('1');
    setTotalWithInterest('');
    setUseInterest(false);
    setPostponeToNextStatement(false);
    setIncludeInPreviousStatement(false);
    setType('income');
    setDate(formatDateForInput());
    setIsAdding(false);
  };

  const handleEditTransaction = (transaction) => {
    setEditingTransaction({
      ...transaction,
      date: formatDateForInput(transaction.date),
      postponeToNextStatement: !!transaction.postponeToNextStatement,
      includeInPreviousStatement: !!transaction.includeInPreviousStatement,
      useInterest: !!(
        transaction.totalWithInterest && Number(transaction.totalWithInterest) > 0
      ),
    });
  };

  const handleSaveTransaction = async (e) => {
    e.preventDefault();
    if (!editingTransaction || !editingTransaction.amount) return;

    const editAcc = accounts.find((a) => a.id === editingTransaction.accountId);
    const isEditCC = editAcc && editAcc.type === 'credit_card';
    const isEditCCExpense = isEditCC && editingTransaction.type === 'expense';
    const editICount = isEditCCExpense ? Number(editingTransaction.installmentCount) || 1 : 1;
    const editUseInterest = editingTransaction.useInterest || false;
    const editTotalInterest =
      editUseInterest && Number(editingTransaction.totalWithInterest) > 0
        ? Number(editingTransaction.totalWithInterest)
        : null;
    const editEffectiveTotal = editTotalInterest || Number(editingTransaction.amount);
    const editPerInstallment =
      editICount > 1
        ? Math.round((editEffectiveTotal / editICount) * 100) / 100
        : Number(editingTransaction.amount);

    const isEditIncludePrev =
      isEditCC && editingTransaction.type === 'income' && editingTransaction.includeInPreviousStatement;
    const isEditPostponeNext =
      isEditCC && !isEditIncludePrev && editingTransaction.postponeToNextStatement;

    const updatedTx = {
      ...editingTransaction,
      amount: Number(editingTransaction.amount),
      date: new Date(editingTransaction.date).toISOString(),
      postponeToNextStatement: isEditPostponeNext,
      includeInPreviousStatement: isEditIncludePrev,
      installmentCount: isEditCCExpense && editICount > 1 ? editICount : null,
      installmentAmount: isEditCCExpense && editICount > 1 ? editPerInstallment : null,
      totalWithInterest:
        isEditCCExpense && editICount > 1 && editTotalInterest ? editTotalInterest : null,
      installmentStartDate:
        isEditCCExpense && editICount > 1
          ? editingTransaction.installmentStartDate || new Date(editingTransaction.date).toISOString()
          : null,
    };

    delete updatedTx.useInterest;
    Object.keys(updatedTx).forEach((key) => {
      if (updatedTx[key] === undefined) delete updatedTx[key];
    });

    await onUpdateTransaction(updatedTx);
    setEditingTransaction(null);
  };

  const getAccountIcon = (accType) => {
    switch (accType) {
      case 'bank':
        return <Building2 className="w-5 h-5 text-ink" />;
      case 'credit_card':
        return <CreditCard className="w-5 h-5 text-ink" />;
      default:
        return <WalletIcon className="w-5 h-5 text-ink" />;
    }
  };

  return (
    <div className="pb-12 space-y-6">
      {/* Header & Total Balance */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-lime border-2 border-ink mb-1.5">
            Hesaplar &amp; Kayıtlar
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Cüzdan</h1>
          <div className="text-sm font-semibold text-ink/75 mt-0.5">
            Toplam Nakit &amp; Banka:{' '}
            <span className="font-display font-bold text-ink">
              {privacyMode ? '₺***' : formatTRY(totalBalance)}
            </span>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setIsAddingAccount(!isAddingAccount);
              setIsAdding(false);
            }}
            className={`nb-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm ${
              isAddingAccount ? 'bg-sun text-ink' : 'bg-card hover:bg-sun text-ink'
            }`}
          >
            <WalletIcon className="w-4 h-4" />
            <span>Hesap Ekle</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setIsAdding(!isAdding);
              setIsAddingAccount(false);
            }}
            className={`nb-btn inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm ${
              isAdding ? 'bg-coral text-ink' : 'bg-lime hover:bg-lime/85 text-ink'
            }`}
          >
            {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{isAdding ? 'Kapat' : 'İşlem Ekle'}</span>
          </button>
        </div>
      </div>

      {/* Add Account Form */}
      {isAddingAccount && (
        <form onSubmit={handleAddAccount} className="nb-card p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-ink">Yeni Hesap Ekle</h3>
            <button
              type="button"
              onClick={() => setIsAddingAccount(false)}
              className="nb-btn p-1 bg-cream hover:bg-coral text-ink"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'cash', label: 'Nakit' },
              { id: 'bank', label: 'Banka' },
              { id: 'credit_card', label: 'Kredi Kartı' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAccountType(item.id)}
                className={`py-2 rounded-xl text-xs sm:text-sm font-bold border-2 border-ink transition-colors ${
                  accountType === item.id ? 'bg-sun shadow-brutal-sm text-ink' : 'bg-cream text-ink/70'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <input
            type="text"
            placeholder={
              accountType === 'credit_card'
                ? 'Kart Adı (Örn: Kampüs Kredi Kartı)'
                : 'Hesap Adı (Örn: Nakit Cüzdan)'
            }
            value={accountName}
            onChange={(e) => setAccountName(e.target.value)}
            className="nb-input w-full"
            required
          />

          {accountType === 'credit_card' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="Kart Limiti (₺)"
                value={creditLimit}
                onChange={(e) => setCreditLimit(e.target.value)}
                className="nb-input w-full"
                required
              />
              <div>
                <select
                  value={statementDay}
                  onChange={(e) => setStatementDay(e.target.value)}
                  className="nb-input w-full"
                >
                  {[...Array(31)].map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      Ekstre Kesim: Ayın {i + 1}. günü
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <input
              type="number"
              placeholder="Başlangıç Bakiyesi (Opsiyonel)"
              value={initialBalance}
              onChange={(e) => setInitialBalance(e.target.value)}
              className="nb-input w-full"
            />
          )}

          <button type="submit" className="nb-btn w-full py-2.5 bg-lime text-ink font-display">
            Hesap Oluştur
          </button>
        </form>
      )}

      {/* Edit Account Modal */}
      {editingAccount && (
        <div className="fixed inset-0 bg-ink/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <form onSubmit={handleSaveAccount} className="nb-card p-6 w-full max-w-sm space-y-3">
            <h3 className="font-display text-lg font-bold text-ink">
              {editingAccount.type === 'credit_card' ? 'Kredi Kartını Düzenle' : 'Hesabı Düzenle'}
            </h3>
            <input
              type="text"
              placeholder={editingAccount.type === 'credit_card' ? 'Kart Adı' : 'Hesap Adı'}
              value={editingAccount.name}
              onChange={(e) => setEditingAccount({ ...editingAccount, name: e.target.value })}
              className="nb-input w-full"
              required
            />

            {editingAccount.type === 'credit_card' ? (
              <>
                <input
                  type="number"
                  placeholder="Kart Limiti (₺)"
                  value={editingAccount.creditLimit || ''}
                  onChange={(e) =>
                    setEditingAccount({ ...editingAccount, creditLimit: e.target.value })
                  }
                  className="nb-input w-full"
                  required
                />
                <div>
                  <label className="text-xs font-bold text-ink/75 block mb-1">
                    Ekstre Kesim Günü
                  </label>
                  <select
                    value={editingAccount.statementDay || 1}
                    onChange={(e) =>
                      setEditingAccount({ ...editingAccount, statementDay: e.target.value })
                    }
                    className="nb-input w-full"
                  >
                    {[...Array(31)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>
                        Her ayın {i + 1}. günü
                      </option>
                    ))}
                  </select>
                </div>
              </>
            ) : (
              <input
                type="number"
                placeholder="Başlangıç Bakiyesi"
                value={editingAccount.initialBalance}
                onChange={(e) =>
                  setEditingAccount({ ...editingAccount, initialBalance: e.target.value })
                }
                className="nb-input w-full"
              />
            )}

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingAccount(null)}
                className="nb-btn flex-1 py-2.5 bg-cream text-ink"
              >
                İptal
              </button>
              <button type="submit" className="nb-btn flex-1 py-2.5 bg-lime text-ink">
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Accounts Grid */}
      {accounts.length === 0 ? (
        <EmptyState
          icon={WalletIcon}
          title="Henüz Hesap Eklenmedi"
          description="Nakit cüzdanını, banka hesabını veya kredi kartını ekleyerek bütçe günlüğünü başlatabilirsin."
          action={
            <button
              type="button"
              onClick={() => setIsAddingAccount(true)}
              className="nb-btn inline-flex items-center gap-1.5 px-4 py-2 bg-lime text-sm text-ink"
            >
              <Plus className="w-4 h-4" />
              <span>İlk Hesabı Ekle</span>
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((acc) => {
            const balance = accountBalances[acc.id] || 0;
            const isCreditCard = acc.type === 'credit_card';
            const creditLimit = Number(acc.creditLimit) || 0;
            const usedAmount = isCreditCard ? creditLimit - balance : 0;
            const usagePercent =
              isCreditCard && creditLimit > 0
                ? Math.min(Math.max((usedAmount / creditLimit) * 100, 0), 100)
                : 0;

            const iconBg =
              acc.type === 'bank'
                ? 'bg-sun'
                : acc.type === 'credit_card'
                ? 'bg-coral'
                : 'bg-lime';

            return (
              <div
                key={acc.id}
                className={`nb-card p-4 relative ${
                  isCreditCard ? 'cursor-pointer hover:-translate-y-0.5 transition-transform' : ''
                }`}
                onClick={isCreditCard ? () => setSelectedCreditCard(acc) : undefined}
              >
                <div className="flex justify-between items-start mb-3">
                  <div className={`p-2 rounded-xl border-2 border-ink ${iconBg}`}>
                    {getAccountIcon(acc.type)}
                  </div>
                  <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleEditAccount(acc)}
                      className="p-1.5 rounded-lg border border-transparent hover:border-ink hover:bg-sun text-ink/70 hover:text-ink transition-colors"
                      aria-label="Hesabı düzenle"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (confirm('Bu hesabı silmek istediğinize emin misiniz?')) {
                          onDeleteAccount(acc.id);
                        }
                      }}
                      className="p-1.5 rounded-lg border border-transparent hover:border-ink hover:bg-coral text-ink/70 hover:text-ink transition-colors"
                      aria-label="Hesabı sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="font-display font-bold text-ink truncate mb-1">{acc.name}</div>

                {isCreditCard ? (
                  <>
                    <div className="font-display text-xl font-bold text-ink">
                      {privacyMode ? '₺***' : formatTRY(balance)}
                    </div>
                    <div className="text-xs font-medium text-ink/65">
                      Limit: {privacyMode ? '***' : formatTRY(creditLimit)}
                    </div>
                    <div className="mt-2.5 h-2.5 bg-cream border-2 border-ink rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          usagePercent > 80 ? 'bg-coral' : usagePercent > 50 ? 'bg-sun' : 'bg-lime'
                        }`}
                        style={{ width: `${usagePercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between items-center mt-1.5 text-[11px] font-semibold text-ink/70">
                      <span>{privacyMode ? '**%' : `%${usagePercent.toFixed(0)}`} kullanıldı</span>
                      <span>Kesim: {acc.statementDay || 1}</span>
                    </div>
                  </>
                ) : (
                  <div className="font-display text-xl font-bold text-ink">
                    {privacyMode ? '₺***' : formatTRY(balance)}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Credit Card Period History Modal */}
      {selectedCreditCard && (
        <div className="fixed inset-0 bg-ink/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="nb-card p-6 w-full max-w-md max-h-[82vh] overflow-y-auto space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="font-display text-lg font-bold text-ink">
                  {selectedCreditCard.name}
                </h3>
                <p className="text-xs font-semibold text-ink/65">Dönem Geçmişi</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCreditCard(null)}
                className="nb-btn p-1.5 bg-cream hover:bg-coral text-ink"
                aria-label="Kapat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-cream border-2 border-ink rounded-xl space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-ink/75">Kart Limiti</span>
                <span className="font-display font-bold text-ink">
                  {privacyMode ? '₺***' : formatTRY(selectedCreditCard.creditLimit || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-ink/75">Kalan Limit</span>
                <span className="font-display font-bold text-ink px-2 py-0.5 rounded bg-lime border border-ink">
                  {privacyMode ? '₺***' : formatTRY(accountBalances[selectedCreditCard.id] || 0)}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="font-medium text-ink/75">Ekstre Kesim Günü</span>
                <span className="font-bold text-ink">
                  Her ayın {selectedCreditCard.statementDay || 1}. günü
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {getCreditCardPeriods(selectedCreditCard).length === 0 ? (
                <div className="text-center py-6 text-ink/60 text-sm font-medium">
                  Henüz bu kartta işlem yok.
                </div>
              ) : (
                getCreditCardPeriods(selectedCreditCard).map((period, index) => (
                  <div
                    key={index}
                    className={`p-3 rounded-xl border-2 border-ink ${
                      index === 0 ? 'bg-sun/40' : 'bg-cream'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-display text-sm font-bold text-ink">{period.label}</span>
                      <span className="font-display text-sm font-bold px-2 py-0.5 rounded border border-ink bg-coral text-ink">
                        {privacyMode ? '₺***' : formatTRY(period.total)}
                      </span>
                    </div>
                    <div className="text-xs font-medium text-ink/70">
                      {period.start.toLocaleDateString('tr-TR')} –{' '}
                      {period.end.toLocaleDateString('tr-TR')} • {period.transactions.length} işlem
                    </div>
                  </div>
                ))
              )}
            </div>

            <button
              type="button"
              onClick={() => setSelectedCreditCard(null)}
              className="nb-btn w-full py-2.5 bg-lime text-ink font-display"
            >
              Kapat
            </button>
          </div>
        </div>
      )}

      {/* Add Transaction Form */}
      {isAdding && (
        <form onSubmit={handleAddTransaction} className="nb-card p-5 space-y-3 overflow-hidden">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-ink">Yeni İşlem Ekle</h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="nb-btn p-1 bg-cream hover:bg-coral text-ink"
              aria-label="Kapat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-2 rounded-xl text-xs sm:text-sm font-bold border-2 border-ink ${
                type === 'income' ? 'bg-lime shadow-brutal-sm text-ink' : 'bg-cream text-ink/70'
              }`}
            >
              Gelir
            </button>
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-2 rounded-xl text-xs sm:text-sm font-bold border-2 border-ink ${
                type === 'expense' ? 'bg-coral shadow-brutal-sm text-ink' : 'bg-cream text-ink/70'
              }`}
            >
              Gider
            </button>
            <button
              type="button"
              onClick={() => setType('transfer')}
              className={`py-2 rounded-xl text-xs sm:text-sm font-bold border-2 border-ink ${
                type === 'transfer' ? 'bg-sun shadow-brutal-sm text-ink' : 'bg-cream text-ink/70'
              }`}
            >
              Transfer
            </button>
          </div>

          <div className="space-y-3 min-w-0">
            {accounts.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-ink/75 block mb-1">
                    {type === 'transfer' ? 'Gönderen Hesap' : 'Hesap'}
                  </label>
                  <select
                    value={selectedAccountId}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    className="nb-input w-full"
                  >
                    <option value="">Seçiniz...</option>
                    {accounts
                      .filter((acc) => (type === 'transfer' ? acc.type !== 'credit_card' : true))
                      .map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name}
                        </option>
                      ))}
                  </select>
                </div>
                {type === 'transfer' && (
                  <div>
                    <label className="text-xs font-bold text-ink/75 block mb-1">Alıcı Hesap</label>
                    <select
                      value={toAccountId}
                      onChange={(e) => setToAccountId(e.target.value)}
                      className="nb-input w-full"
                    >
                      <option value="">Seçiniz...</option>
                      {accounts
                        .filter((a) => a.id !== selectedAccountId && a.type !== 'credit_card')
                        .map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name}
                          </option>
                        ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                inputMode="decimal"
                placeholder="Tutar (TL)"
                value={amount}
                onChange={(e) => {
                  const val = e.target.value.replace(',', '.');
                  if (val === '' || /^\d*\.?\d*$/.test(val)) setAmount(val);
                }}
                className="nb-input w-full"
                required
              />
              <input
                type="datetime-local"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="nb-input w-full"
                required
              />
            </div>

            {type === 'expense' &&
              (() => {
                const selAcc = accounts.find((a) => a.id === selectedAccountId);
                return selAcc && selAcc.type === 'credit_card';
              })() && (
                <div className="p-3.5 bg-cream rounded-xl border-2 border-ink space-y-2.5">
                  <div>
                    <label className="text-xs font-bold text-ink/75 block mb-1">
                      Taksit Sayısı
                    </label>
                    <select
                      value={installmentCount}
                      onChange={(e) => setInstallmentCount(e.target.value)}
                      className="nb-input w-full"
                    >
                      <option value="1">Tek Çekim</option>
                      {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                        <option key={n} value={n}>
                          {n} Taksit
                        </option>
                      ))}
                    </select>
                  </div>

                  {Number(installmentCount) > 1 && (
                    <>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={useInterest}
                          onChange={(e) => setUseInterest(e.target.checked)}
                          className="w-4 h-4 accent-ink"
                        />
                        <span className="text-xs font-semibold text-ink">Vade farklı</span>
                      </label>

                      {useInterest && (
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="Vade farklı toplam tutar (₺)"
                          value={totalWithInterest}
                          onChange={(e) => setTotalWithInterest(e.target.value)}
                          className="nb-input w-full"
                        />
                      )}

                      {amount && (
                        <div className="text-xs bg-card border-2 border-ink p-2.5 rounded-xl space-y-1">
                          {(() => {
                            const total =
                              useInterest && totalWithInterest
                                ? Number(totalWithInterest)
                                : Number(amount);
                            const per = Math.round((total / Number(installmentCount)) * 100) / 100;
                            return (
                              <>
                                <div className="flex justify-between">
                                  <span className="text-ink/75 font-medium">Taksit tutarı:</span>
                                  <span className="font-bold text-ink">{formatTRY(per)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-ink/75 font-medium">Toplam:</span>
                                  <span className="font-bold text-ink">{formatTRY(total)}</span>
                                </div>
                                {useInterest &&
                                  totalWithInterest &&
                                  Number(totalWithInterest) > Number(amount) && (
                                    <div className="flex justify-between font-bold text-ink">
                                      <span>Vade farkı:</span>
                                      <span>
                                        {formatTRY(Number(totalWithInterest) - Number(amount))}
                                      </span>
                                    </div>
                                  )}
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

            {(type === 'expense' || type === 'income') &&
              (() => {
                const selAcc = accounts.find((a) => a.id === selectedAccountId);
                return selAcc && selAcc.type === 'credit_card';
              })() && (
                <div className="space-y-2">
                  {type === 'income' && (
                    <label className="flex items-center gap-2.5 cursor-pointer p-3 bg-cream rounded-xl border-2 border-ink">
                      <input
                        type="checkbox"
                        checked={includeInPreviousStatement}
                        onChange={(e) => {
                          setIncludeInPreviousStatement(e.target.checked);
                          if (e.target.checked) setPostponeToNextStatement(false);
                        }}
                        className="w-4 h-4 accent-ink shrink-0"
                      />
                      <div className="flex-1">
                        <div className="text-xs font-bold text-ink">Önceki ekstreye dahil et</div>
                        <div className="text-[11px] text-ink/70">
                          Kesim sonrası borç ödenmeden gelen kazanım ve iadeler için
                        </div>
                      </div>
                    </label>
                  )}
                  <label className="flex items-center gap-2.5 cursor-pointer p-3 bg-cream rounded-xl border-2 border-ink">
                    <input
                      type="checkbox"
                      checked={postponeToNextStatement}
                      onChange={(e) => {
                        setPostponeToNextStatement(e.target.checked);
                        if (e.target.checked) setIncludeInPreviousStatement(false);
                      }}
                      className="w-4 h-4 accent-ink shrink-0"
                    />
                    <div className="flex-1">
                      <div className="text-xs font-bold text-ink">Sonraki ekstreye dahil et</div>
                      <div className="text-[11px] text-ink/70">
                        Provizyonda sarkan veya kesim saatinden sonra yapılan harcamalar için
                      </div>
                    </div>
                  </label>
                </div>
              )}

            <input
              type="text"
              placeholder="Açıklama"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="nb-input w-full"
            />

            {type !== 'transfer' && (
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="nb-input w-full appearance-none pr-9"
                  required
                >
                  <option value="">Kategori Seçiniz...</option>
                  {availableCategories.map((cat) => (
                    <optgroup key={cat.id} label={cat.name}>
                      {cat.subcategories.map((sub) => (
                        <option key={`${cat.id}-${sub}`} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-ink">
                  <ArrowDownCircle className="w-4 h-4" />
                </div>
              </div>
            )}

            <button type="submit" className="nb-btn w-full py-2.5 bg-lime text-ink font-display">
              Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Edit Transaction Modal */}
      {editingTransaction && (
        <div className="fixed inset-0 bg-ink/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <form
            onSubmit={handleSaveTransaction}
            className="nb-card p-6 w-full max-w-sm max-h-[88vh] overflow-y-auto space-y-3"
          >
            <h3 className="font-display text-lg font-bold text-ink">İşlemi Düzenle</h3>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'income', label: 'Gelir', active: 'bg-lime' },
                { id: 'expense', label: 'Gider', active: 'bg-coral' },
                { id: 'transfer', label: 'Transfer', active: 'bg-sun' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setEditingTransaction({ ...editingTransaction, type: item.id })}
                  className={`py-1.5 rounded-xl text-xs font-bold border-2 border-ink ${
                    editingTransaction.type === item.id
                      ? `${item.active} shadow-brutal-sm text-ink`
                      : 'bg-cream text-ink/70'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <input
              type="number"
              placeholder="Tutar"
              value={editingTransaction.amount}
              onChange={(e) =>
                setEditingTransaction({ ...editingTransaction, amount: e.target.value })
              }
              className="nb-input w-full"
              required
            />

            {editingTransaction.type === 'expense' &&
              (() => {
                const editAcc = accounts.find((a) => a.id === editingTransaction.accountId);
                return editAcc && editAcc.type === 'credit_card';
              })() && (
                <div className="p-3 bg-cream rounded-xl border-2 border-ink space-y-2.5">
                  <div>
                    <label className="text-xs font-bold text-ink/75 block mb-1">
                      Taksit Sayısı
                    </label>
                    <select
                      value={editingTransaction.installmentCount || 1}
                      onChange={(e) =>
                        setEditingTransaction({
                          ...editingTransaction,
                          installmentCount: Number(e.target.value),
                        })
                      }
                      className="nb-input w-full"
                    >
                      <option value="1">Tek Çekim</option>
                      {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((n) => (
                        <option key={n} value={n}>
                          {n} Taksit
                        </option>
                      ))}
                    </select>
                  </div>

                  {(editingTransaction.installmentCount || 1) > 1 && (
                    <>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingTransaction.useInterest || false}
                          onChange={(e) =>
                            setEditingTransaction({
                              ...editingTransaction,
                              useInterest: e.target.checked,
                            })
                          }
                          className="w-4 h-4 accent-ink"
                        />
                        <span className="text-xs font-semibold text-ink">Vade farklı</span>
                      </label>

                      {editingTransaction.useInterest && (
                        <input
                          type="number"
                          min="0.01"
                          step="0.01"
                          placeholder="Vade farklı toplam tutar (₺)"
                          value={editingTransaction.totalWithInterest || ''}
                          onChange={(e) =>
                            setEditingTransaction({
                              ...editingTransaction,
                              totalWithInterest: e.target.value,
                            })
                          }
                          className="nb-input w-full"
                        />
                      )}

                      {editingTransaction.amount && (
                        <div className="text-xs bg-card border-2 border-ink p-2.5 rounded-xl space-y-1">
                          {(() => {
                            const total =
                              editingTransaction.useInterest && editingTransaction.totalWithInterest
                                ? Number(editingTransaction.totalWithInterest)
                                : Number(editingTransaction.amount);
                            const per =
                              Math.round(
                                (total / Number(editingTransaction.installmentCount)) * 100
                              ) / 100;
                            return (
                              <>
                                <div className="flex justify-between">
                                  <span className="text-ink/75 font-medium">Taksit tutarı:</span>
                                  <span className="font-bold text-ink">{formatTRY(per)}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-ink/75 font-medium">Toplam:</span>
                                  <span className="font-bold text-ink">{formatTRY(total)}</span>
                                </div>
                              </>
                            );
                          })()}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

            {(editingTransaction.type === 'expense' || editingTransaction.type === 'income') &&
              (() => {
                const editAcc = accounts.find((a) => a.id === editingTransaction.accountId);
                return editAcc && editAcc.type === 'credit_card';
              })() && (
                <div className="space-y-2">
                  {editingTransaction.type === 'income' && (
                    <label className="flex items-center gap-2.5 cursor-pointer p-2.5 bg-cream rounded-xl border-2 border-ink">
                      <input
                        type="checkbox"
                        checked={editingTransaction.includeInPreviousStatement || false}
                        onChange={(e) =>
                          setEditingTransaction({
                            ...editingTransaction,
                            includeInPreviousStatement: e.target.checked,
                            ...(e.target.checked ? { postponeToNextStatement: false } : {}),
                          })
                        }
                        className="w-4 h-4 accent-ink shrink-0"
                      />
                      <div className="flex-1">
                        <div className="text-xs font-bold text-ink">Önceki ekstreye dahil et</div>
                      </div>
                    </label>
                  )}
                  <label className="flex items-center gap-2.5 cursor-pointer p-2.5 bg-cream rounded-xl border-2 border-ink">
                    <input
                      type="checkbox"
                      checked={editingTransaction.postponeToNextStatement || false}
                      onChange={(e) =>
                        setEditingTransaction({
                          ...editingTransaction,
                          postponeToNextStatement: e.target.checked,
                          ...(e.target.checked ? { includeInPreviousStatement: false } : {}),
                        })
                      }
                      className="w-4 h-4 accent-ink shrink-0"
                    />
                    <div className="flex-1">
                      <div className="text-xs font-bold text-ink">Sonraki ekstreye dahil et</div>
                    </div>
                  </label>
                </div>
              )}

            <input
              type="datetime-local"
              value={editingTransaction.date}
              onChange={(e) =>
                setEditingTransaction({ ...editingTransaction, date: e.target.value })
              }
              className="nb-input w-full"
              required
            />
            <input
              type="text"
              placeholder="Açıklama"
              value={editingTransaction.description}
              onChange={(e) =>
                setEditingTransaction({ ...editingTransaction, description: e.target.value })
              }
              className="nb-input w-full"
            />
            {editingTransaction.type !== 'transfer' && (
              <select
                value={editingTransaction.category}
                onChange={(e) =>
                  setEditingTransaction({ ...editingTransaction, category: e.target.value })
                }
                className="nb-input w-full"
              >
                <option value="">Kategori Seçiniz...</option>
                {categories
                  .filter((c) => c.type === editingTransaction.type)
                  .map((cat) => (
                    <optgroup key={cat.id} label={cat.name}>
                      {cat.subcategories.map((sub) => (
                        <option key={`${cat.id}-${sub}`} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </optgroup>
                  ))}
              </select>
            )}

            <div className="space-y-2">
              <div>
                <label className="text-xs font-bold text-ink/75 block mb-1">
                  {editingTransaction.type === 'transfer' ? 'Gönderen Hesap' : 'Hesap'}
                </label>
                <select
                  value={editingTransaction.accountId || ''}
                  onChange={(e) =>
                    setEditingTransaction({ ...editingTransaction, accountId: e.target.value })
                  }
                  className="nb-input w-full"
                >
                  <option value="">Seçiniz...</option>
                  {accounts
                    .filter((acc) =>
                      editingTransaction.type === 'transfer' ? acc.type !== 'credit_card' : true
                    )
                    .map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.name}
                      </option>
                    ))}
                </select>
              </div>
              {editingTransaction.type === 'transfer' && (
                <div>
                  <label className="text-xs font-bold text-ink/75 block mb-1">Alıcı Hesap</label>
                  <select
                    value={editingTransaction.toAccountId || ''}
                    onChange={(e) =>
                      setEditingTransaction({ ...editingTransaction, toAccountId: e.target.value })
                    }
                    className="nb-input w-full"
                  >
                    <option value="">Seçiniz...</option>
                    {accounts
                      .filter(
                        (a) => a.id !== editingTransaction.accountId && a.type !== 'credit_card'
                      )
                      .map((acc) => (
                        <option key={acc.id} value={acc.id}>
                          {acc.name}
                        </option>
                      ))}
                  </select>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingTransaction(null)}
                className="nb-btn flex-1 py-2.5 bg-cream text-ink"
              >
                İptal
              </button>
              <button type="submit" className="nb-btn flex-1 py-2.5 bg-lime text-ink">
                Kaydet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Journal Transactions List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-ink">Son İşlemler</h2>
          {safeTransactions.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAllTransactions(true)}
              className="nb-btn px-3 py-1.5 text-xs bg-card hover:bg-sun text-ink"
            >
              Tümünü Gör ({safeTransactions.length})
            </button>
          )}
        </div>

        {safeTransactions.length === 0 ? (
          <EmptyState
            icon={ReceiptText}
            title="Henüz İşlem Kaydı Yok"
            description="Gelir, gider veya transfer ekleyerek harcama günlüğünü tutmaya başlayabilirsin."
            action={
              <button
                type="button"
                onClick={() => setIsAdding(true)}
                className="nb-btn inline-flex items-center gap-1.5 px-4 py-2 bg-lime text-sm text-ink"
              >
                <Plus className="w-4 h-4" />
                <span>İşlem Ekle</span>
              </button>
            }
          />
        ) : (
          <div className="space-y-2.5">
            {[...safeTransactions]
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .slice(0, 5)
              .map((t) => (
                <TransactionJournalRow
                  key={t.id}
                  transaction={t}
                  accounts={accounts}
                  categories={categories}
                  privacyMode={privacyMode}
                  showDate={true}
                  onEdit={handleEditTransaction}
                  onDelete={onDeleteTransaction}
                />
              ))}

            {safeTransactions.length > 5 && (
              <button
                type="button"
                onClick={() => setShowAllTransactions(true)}
                className="nb-btn w-full py-3 bg-card hover:bg-sun text-ink text-sm font-display"
              >
                Daha fazla göster ({safeTransactions.length - 5} işlem daha)
              </button>
            )}
          </div>
        )}
      </div>

      {/* All Transactions Journal Modal */}
      {showAllTransactions && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div
            className="absolute inset-0 bg-ink/50 backdrop-blur-xs"
            onClick={() => setShowAllTransactions(false)}
          />
          <div className="relative nb-card w-full sm:max-w-xl h-[88vh] flex flex-col rounded-b-none sm:rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b-2 border-ink bg-sun">
              <h2 className="font-display text-lg font-bold text-ink">Tüm İşlemler</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSearch(!showSearch)}
                  className={`nb-btn flex items-center gap-1.5 px-3 py-1.5 text-xs ${
                    showSearch || searchQuery ? 'bg-lime text-ink' : 'bg-card text-ink'
                  }`}
                >
                  <Search className="w-3.5 h-3.5" />
                  <span>Ara</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowFilters(!showFilters)}
                  className={`nb-btn flex items-center gap-1.5 px-3 py-1.5 text-xs ${
                    showFilters || hasActiveFilters ? 'bg-lime text-ink' : 'bg-card text-ink'
                  }`}
                >
                  <Filter className="w-3.5 h-3.5" />
                  <span>Filtre</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAllTransactions(false)}
                  className="nb-btn p-1.5 bg-card hover:bg-coral text-ink"
                  aria-label="Kapat"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-cream">
              {showSearch && (
                <div className="nb-card-sm p-3 bg-card">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink/60" />
                    <input
                      type="text"
                      placeholder="Açıklamalarda ara..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="nb-input w-full pl-9"
                      autoFocus
                    />
                  </div>
                </div>
              )}

              {showFilters && (
                <div className="nb-card-sm p-4 bg-card space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-ink/75 block mb-1">Kategori</label>
                      <select
                        value={filterCategory}
                        onChange={(e) => setFilterCategory(e.target.value)}
                        className="nb-input w-full"
                      >
                        <option value="">Tüm Kategoriler</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-bold text-ink/75 block mb-1">Hesap</label>
                      <select
                        value={filterAccount}
                        onChange={(e) => setFilterAccount(e.target.value)}
                        className="nb-input w-full"
                      >
                        <option value="">Tüm Hesaplar</option>
                        {accounts.map((acc) => (
                          <option key={acc.id} value={acc.id}>
                            {acc.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="min-w-0">
                      <label className="text-xs font-bold text-ink/75 block mb-1">Başlangıç</label>
                      <input
                        type="date"
                        value={filterStartDate}
                        onChange={(e) => setFilterStartDate(e.target.value)}
                        className="nb-input w-full"
                      />
                    </div>
                    <div className="min-w-0">
                      <label className="text-xs font-bold text-ink/75 block mb-1">Bitiş</label>
                      <input
                        type="date"
                        value={filterEndDate}
                        onChange={(e) => setFilterEndDate(e.target.value)}
                        className="nb-input w-full"
                      />
                    </div>
                  </div>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="nb-btn w-full py-2 text-xs bg-coral text-ink"
                    >
                      Filtreleri Temizle
                    </button>
                  )}

                  <div className="text-xs font-semibold text-ink/65 text-center">
                    {filteredTransactions.length} / {safeTransactions.length} işlem gösteriliyor
                  </div>
                </div>
              )}

              {filteredTransactions.length === 0 ? (
                <div className="text-center py-10 text-ink/60 text-sm font-medium">
                  {hasActiveFilters ? 'Filtreye uygun işlem bulunamadı.' : 'Henüz işlem yok.'}
                </div>
              ) : (
                (() => {
                  const groupedTxs = {};
                  [...filteredTransactions]
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .forEach((t) => {
                      const dateStr = new Date(t.date).toLocaleDateString('tr-TR', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      });
                      if (!groupedTxs[dateStr]) groupedTxs[dateStr] = [];
                      groupedTxs[dateStr].push(t);
                    });

                  return Object.entries(groupedTxs).map(([dateLabel, txs]) => (
                    <div key={dateLabel} className="space-y-2.5">
                      <div className="pb-1 border-b-2 border-ink/20">
                        <h4 className="font-display text-xs font-bold uppercase tracking-wider text-ink/75">
                          {dateLabel}
                        </h4>
                      </div>
                      {txs.map((t) => (
                        <TransactionJournalRow
                          key={t.id}
                          transaction={t}
                          accounts={accounts}
                          categories={categories}
                          privacyMode={privacyMode}
                          showDate={false}
                          onEdit={(tx) => {
                            setShowAllTransactions(false);
                            handleEditTransaction(tx);
                          }}
                          onDelete={onDeleteTransaction}
                        />
                      ))}
                    </div>
                  ));
                })()
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Wallet;
