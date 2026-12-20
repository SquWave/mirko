import React, { useState } from 'react';
import { Calendar, History } from 'lucide-react';

const CALENDAR_FILTERS = [
  { id: 'today', label: 'Bugün' },
  { id: 'week', label: 'Bu Hafta' },
  { id: 'month', label: 'Bu Ay' },
  { id: 'year', label: 'Bu Yıl' },
  { id: 'custom', label: 'Özel' },
];

const ROLLING_FILTERS = [
  { id: '7days', label: '7 Gün' },
  { id: '30days', label: '30 Gün' },
  { id: '3months', label: '3 Ay' },
  { id: '6months', label: '6 Ay' },
  { id: '1year', label: '1 Yıl' },
];

const DateFilter = ({ filter, onFilterChange }) => {
  const [activeGroup, setActiveGroup] = useState(() =>
    ROLLING_FILTERS.some((f) => f.id === filter) ? 'rolling' : 'calendar'
  );

  const currentFilters = activeGroup === 'calendar' ? CALENDAR_FILTERS : ROLLING_FILTERS;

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
          <span>Takvim</span>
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
          <span>Geçmiş</span>
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {currentFilters.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => onFilterChange(f.id)}
            className={`px-3.5 py-1.5 rounded-xl border-2 border-ink text-xs font-bold whitespace-nowrap transition-all ${
              filter === f.id
                ? 'bg-lime text-ink shadow-brutal-sm'
                : 'bg-cream text-ink/75 hover:bg-card hover:text-ink'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default DateFilter;
