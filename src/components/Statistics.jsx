import React from 'react';
import WalletAnalysis from './stats/WalletAnalysis';
import { useLanguage } from '../i18n/LanguageContext';

const Statistics = ({
  transactions = [],
  accounts = [],
  categories = [],
  privacyMode = false,
}) => {
  const { t } = useLanguage();
  return (
    <div className="pb-12 space-y-6">
      <div>
        <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-coral border-2 border-ink mb-1.5">
          {t('wealth.analytics.pill')}
        </span>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          {t('wealth.analytics.heading')}
        </h1>
      </div>

      <WalletAnalysis
        transactions={transactions}
        categories={categories}
        accounts={accounts}
        privacyMode={privacyMode}
      />
    </div>
  );
};

export default Statistics;
