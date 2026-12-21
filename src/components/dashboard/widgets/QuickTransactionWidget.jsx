import React, { useState } from 'react';
import { Plus, ArrowUpCircle, ArrowDownCircle, ArrowRightCircle, ArrowRight, X } from 'lucide-react';
import { formatCurrency, formatDateForInput } from '../../../utils/formatters';
import { getCategoryName, getSubcategoryName } from '../../../data/defaultCategories';
import { useLanguage } from '../../../i18n/LanguageContext';
import { resolveAccountName, resolveTransactionDescription } from '../../../i18n/formatters';

/**
 * Quick Transaction Widget
 * Shows quick add form + last 5 transactions
 */
const QuickTransactionWidget = ({
  transactions = [],
  accounts = [],
  categories = [],
  onAddTransaction,
  privacyMode = false,
}) => {
  const { lang, locale, t } = useLanguage();
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    type: 'income',
    amount: '',
    description: '',
    category: '',
    accountId: '',
    toAccountId: '',
    date: formatDateForInput(),
    postponeToNextStatement: false,
    includeInPreviousStatement: false,
  });

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 5);

  const expenseCategories = categories.filter((c) => c.type === 'expense');
  const incomeCategories = categories.filter((c) => c.type === 'income');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.amount || !formData.accountId) return;
    if (formData.type === 'transfer' && !formData.toAccountId) return;

    const transactionData = {
      id: Date.now(),
      amount: Number(formData.amount),
      description:
        formData.description || (formData.type === 'transfer' ? 'Transfer' : 'Hızlı İşlem'),
      category:
        formData.type === 'transfer'
          ? 'Transfer'
          : formData.category || (formData.type === 'expense' ? 'Diğer' : 'Gelir'),
      type: formData.type,
      date: new Date(formData.date).toISOString(),
      accountId: formData.accountId,
    };

    if (formData.type === 'transfer') {
      transactionData.toAccountId = formData.toAccountId;
    }

    const selectedAccount = accounts.find((a) => a.id === formData.accountId);
    if (selectedAccount?.type === 'credit_card') {
      if (formData.type === 'income' && formData.includeInPreviousStatement) {
        transactionData.includeInPreviousStatement = true;
      } else if (formData.postponeToNextStatement) {
        transactionData.postponeToNextStatement = true;
      }
    }

    onAddTransaction(transactionData);

    setFormData({
      type: 'income',
      amount: '',
      description: '',
      category: '',
      accountId: '',
      toAccountId: '',
      date: formatDateForInput(),
      postponeToNextStatement: false,
      includeInPreviousStatement: false,
    });
    setShowForm(false);
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'income':
        return (
          <div className="p-1.5 rounded-lg border-2 border-ink bg-lime shrink-0">
            <ArrowUpCircle className="w-4 h-4 text-ink" />
          </div>
        );
      case 'expense':
        return (
          <div className="p-1.5 rounded-lg border-2 border-ink bg-coral shrink-0">
            <ArrowDownCircle className="w-4 h-4 text-ink" />
          </div>
        );
      case 'transfer':
        return (
          <div className="p-1.5 rounded-lg border-2 border-ink bg-sun shrink-0">
            <ArrowRightCircle className="w-4 h-4 text-ink" />
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="nb-card overflow-hidden h-full flex flex-col">
      {/* Header */}
      <div className="p-4 flex justify-between items-center border-b-2 border-ink bg-cream">
        <h3 className="font-display text-base font-bold text-ink">
          {t('wealth.quickTx.title')}
        </h3>
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className={`nb-btn p-2 ${showForm ? 'bg-coral text-ink' : 'bg-lime text-ink hover:bg-lime/85'}`}
          aria-label={showForm ? t('wealth.quickTx.closeAria') : t('wealth.quickTx.openAria')}
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </button>
      </div>

      {/* Quick Add Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="p-4 border-b-2 border-ink bg-cream/60 space-y-2.5">
          {/* Type Toggle */}
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setFormData((f) => ({ ...f, type: 'income', category: '', toAccountId: '' }))}
              className={`py-2 text-xs font-bold rounded-xl border-2 border-ink transition-colors ${
                formData.type === 'income' ? 'bg-lime shadow-brutal-sm' : 'bg-card text-ink/70'
              }`}
            >
              {t('wealth.quickTx.income')}
            </button>
            <button
              type="button"
              onClick={() =>
                setFormData((f) => ({
                  ...f,
                  type: 'expense',
                  category: '',
                  toAccountId: '',
                  includeInPreviousStatement: false,
                }))
              }
              className={`py-2 text-xs font-bold rounded-xl border-2 border-ink transition-colors ${
                formData.type === 'expense' ? 'bg-coral shadow-brutal-sm' : 'bg-card text-ink/70'
              }`}
            >
              {t('wealth.quickTx.expense')}
            </button>
            <button
              type="button"
              onClick={() =>
                setFormData((f) => ({
                  ...f,
                  type: 'transfer',
                  category: '',
                  includeInPreviousStatement: false,
                  postponeToNextStatement: false,
                }))
              }
              className={`py-2 text-xs font-bold rounded-xl border-2 border-ink transition-colors ${
                formData.type === 'transfer' ? 'bg-sun shadow-brutal-sm' : 'bg-card text-ink/70'
              }`}
            >
              {t('wealth.quickTx.transfer')}
            </button>
          </div>

          {/* Date & Amount */}
          <div className="flex gap-2 min-w-0">
            <input
              type="datetime-local"
              value={formData.date}
              onChange={(e) => setFormData((f) => ({ ...f, date: e.target.value }))}
              className="nb-input flex-1 min-w-0"
            />
            <input
              type="number"
              placeholder={t('wealth.quickTx.amountPlaceholder')}
              value={formData.amount}
              onChange={(e) => setFormData((f) => ({ ...f, amount: e.target.value }))}
              className="nb-input flex-1 min-w-0"
              required
            />
          </div>

          {/* Account Selection */}
          {formData.type === 'transfer' ? (
            <div className="flex items-center gap-2">
              <select
                value={formData.accountId}
                onChange={(e) => setFormData((f) => ({ ...f, accountId: e.target.value }))}
                className="nb-input flex-1 min-w-0"
                required
              >
                <option value="">{t('wealth.quickTx.sourceAccount')}</option>
                {accounts
                  .filter((acc) => acc.id !== formData.toAccountId && acc.type !== 'credit_card')
                  .map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {resolveAccountName(acc, t)}
                    </option>
                  ))}
              </select>
              <ArrowRight className="w-4 h-4 text-ink shrink-0" />
              <select
                value={formData.toAccountId}
                onChange={(e) => setFormData((f) => ({ ...f, toAccountId: e.target.value }))}
                className="nb-input flex-1 min-w-0"
                required
              >
                <option value="">{t('wealth.quickTx.targetAccount')}</option>
                {accounts
                  .filter((acc) => acc.id !== formData.accountId && acc.type !== 'credit_card')
                  .map((acc) => (
                    <option key={acc.id} value={acc.id}>
                      {resolveAccountName(acc, t)}
                    </option>
                  ))}
              </select>
            </div>
          ) : (
            <select
              value={formData.accountId}
              onChange={(e) => setFormData((f) => ({ ...f, accountId: e.target.value }))}
              className="nb-input w-full"
              required
            >
              <option value="">{t('wealth.quickTx.selectAccount')}</option>
              {accounts.map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {resolveAccountName(acc, t)}
                </option>
              ))}
            </select>
          )}

          {/* Category */}
          {formData.type !== 'transfer' && (
            <select
              value={formData.category}
              onChange={(e) => setFormData((f) => ({ ...f, category: e.target.value }))}
              className="nb-input w-full"
            >
              <option value="">{t('wealth.quickTx.selectCategory')}</option>
              {(formData.type === 'expense' ? expenseCategories : incomeCategories).map((cat) => (
                <optgroup key={cat.id} label={getCategoryName(cat, lang)}>
                  {cat.subcategories?.map((sub) => (
                    <option key={sub} value={sub}>
                      {getSubcategoryName(sub, lang)}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          )}

          {/* Description */}
          <input
            type="text"
            placeholder={t('wealth.quickTx.descriptionPlaceholder')}
            value={formData.description}
            onChange={(e) => setFormData((f) => ({ ...f, description: e.target.value }))}
            className="nb-input w-full"
          />

          {/* Credit card statement shift options */}
          {formData.type !== 'transfer' &&
            (() => {
              const selAcc = accounts.find((a) => a.id === formData.accountId);
              return selAcc && selAcc.type === 'credit_card';
            })() && (
              <div className="space-y-1.5">
                {formData.type === 'income' && (
                  <label className="flex items-center gap-2 cursor-pointer p-2 bg-card border-2 border-ink rounded-xl text-xs font-medium text-ink">
                    <input
                      type="checkbox"
                      checked={formData.includeInPreviousStatement || false}
                      onChange={(e) =>
                        setFormData((f) => ({
                          ...f,
                          includeInPreviousStatement: e.target.checked,
                          postponeToNextStatement: e.target.checked
                            ? false
                            : f.postponeToNextStatement,
                        }))
                      }
                      className="w-4 h-4 accent-ink shrink-0"
                    />
                    <span>{t('wealth.quickTx.includePrevLabel')}</span>
                  </label>
                )}
                <label className="flex items-center gap-2 cursor-pointer p-2 bg-card border-2 border-ink rounded-xl text-xs font-medium text-ink">
                  <input
                    type="checkbox"
                    checked={formData.postponeToNextStatement || false}
                    onChange={(e) =>
                      setFormData((f) => ({
                        ...f,
                        postponeToNextStatement: e.target.checked,
                        includeInPreviousStatement: e.target.checked
                          ? false
                          : f.includeInPreviousStatement,
                      }))
                    }
                    className="w-4 h-4 accent-ink shrink-0"
                  />
                  <span>{t('wealth.quickTx.postponeNextLabel')}</span>
                </label>
              </div>
            )}

          <button type="submit" className="nb-btn w-full py-2.5 bg-lime text-ink text-sm font-display">
            {t('wealth.quickTx.save')}
          </button>
        </form>
      )}

      {/* Recent Transactions */}
      <div className="divide-y-2 divide-ink/15">
        {recentTransactions.length === 0 ? (
          <div className="p-6 text-center text-ink/60 text-sm font-medium">
            {t('wealth.quickTx.empty')}
          </div>
        ) : (
          recentTransactions.map((tx) => {
            const localizedDesc = resolveTransactionDescription(tx, t);
            const localizedCat = getSubcategoryName(tx.category, lang);
            return (
              <div key={tx.id} className="p-3.5 flex items-center gap-3 hover:bg-cream/60 transition-colors">
                {getTypeIcon(tx.type)}
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-ink truncate flex items-center gap-1.5">
                    <span className="truncate">{localizedDesc || localizedCat}</span>
                    {tx.postponeToNextStatement && (
                      <span className="px-1.5 py-0.5 text-[10px] rounded border border-ink font-bold bg-sun text-ink shrink-0">
                        {t('wealth.quickTx.nextStatement')}
                      </span>
                    )}
                    {tx.includeInPreviousStatement && (
                      <span className="px-1.5 py-0.5 text-[10px] rounded border border-ink font-bold bg-cream text-ink shrink-0">
                        {t('wealth.quickTx.prevStatement')}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-ink/65 font-medium">
                    {localizedCat} • {new Date(tx.date).toLocaleDateString(locale)}
                  </div>
                </div>
                <div
                  className={`font-display text-sm font-bold px-2 py-0.5 rounded-lg border-2 border-ink shrink-0 tabular-nums ${
                    tx.type === 'income'
                      ? 'bg-lime text-ink'
                      : tx.type === 'expense'
                      ? 'bg-coral text-ink'
                      : 'bg-sun text-ink'
                  }`}
                >
                  {privacyMode
                    ? '₺***'
                    : `${tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}${formatCurrency(
                        tx.amount,
                        false,
                        locale
                      )}`}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default QuickTransactionWidget;
