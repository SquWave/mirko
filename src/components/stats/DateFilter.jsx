import React, { useState } from 'react';
import { Calendar, History } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';

const CALENDAR_FILTER_IDS = ['today', 'week', 'month', 'year', 'custom'];
const ROLLING_FILTER_IDS = ['7days', '30days', '3months', '6months', '1year'];

const DateFilter = ({ filter, onFilterChange }) => {
  const { t } = useLanguage();
  const [activeGroup, setActiveGroup] = useState(() =>
    ROLLING_FILTER_IDS.includes(filter) ? 'rolling' : 'calendar'
  );

  const currentFilterIds = activeGroup === 'calendar' ? CALENDAR_FILTER_IDS : ROLLING_FILTER_IDS;

  return (
    <div className="nb-card p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      {/* Group Tabs */}
      <div className="inline-flex p-1 bg-cream rounded-xl border-2 border-ink w-fit">
        <button
          type="button"
          onClick={() => setActiveGroup('calendar')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
            activeGroup === 'calendar'
              ? 'bg-sun border-2 border-ink text-ink shadow-brutal-sm'
              : 'border-2 border-transparent text-ink/70 hover:text-ink'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>{t('wealth.analytics.calendarGroup')}</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveGroup('rolling')}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
            activeGroup === 'rolling'
              ? 'bg-sun border-2 border-ink text-ink shadow-brutal-sm'
              : 'border-2 border-transparent text-ink/70 hover:text-ink'
          }`}
        >
          <History className="w-3.5 h-3.5" />
          <span>{t('wealth.analytics.rollingGroup')}</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {currentFilterIds.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => onFilterChange(id)}
            className={`px-3.5 py-1.5 rounded-xl border-2 border-ink text-xs font-bold whitespace-nowrap transition-all ${
              filter === id
                ? 'bg-lime text-ink shadow-brutal-sm'
                : 'bg-cream text-ink/75 hover:bg-card hover:text-ink'
            }`}
          >
            {t(`wealth.analytics.filters.${id}`)}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DateFilter;
