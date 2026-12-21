import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Tooltip,
} from 'recharts';
import {
  Lock,
  CheckCircle2,
  Calendar,
  Radar as RadarIcon,
  Flame,
  Trophy,
  Sparkles,
} from 'lucide-react';
import { BADGE_CATEGORIES, RPG_STAT_KEYS } from '../../rpg/rpgConfig';
import { toLocalDateKey, shiftDateKey } from '../../rpg/rpgDemoData';
import { useRpg } from '../../rpg/RpgContext';
import { getRpgIcon } from '../../rpg/badgeIcons';
import { MEDIA } from '../../data/media';
import { useReducedMotion } from '../../utils/motion';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  formatPercentLocalized,
  resolveBadgeText,
  formatLevelRemainingText,
} from '../../i18n/formatters';

const RadarTooltip = ({ active, payload, locale, t }) => {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;
  return (
    <div className="nb-card-sm bg-card px-3 py-2 text-xs font-semibold text-ink">
      <div className="font-display font-bold">{item.label}</div>
      <div>
        {t('profile.radar.tooltipValue', {
          level: item.level,
          xp: item.xp.toLocaleString(locale),
        })}
      </div>
    </div>
  );
};

const formatUnlockDate = (isoString, locale) => {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
};

const ProfileView = () => {
  const { lang, locale, t } = useLanguage();
  const {
    totalXp,
    levelProgress,
    statProgress,
    streak,
    activities,
    badgeStatuses,
    unlockedCount,
    totalBadgeCount,
  } = useRpg();
  const reducedMotion = useReducedMotion();

  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDayKey, setSelectedDayKey] = useState(() => toLocalDateKey());

  const isLowActivity = streak.current === 0 || activities.length === 0;
  const portraitSrc = isLowActivity ? MEDIA.mascot.tired : MEDIA.mascot.idle;

  const { radarData, radarMax } = useMemo(() => {
    const rawValues = RPG_STAT_KEYS.map((key) => statProgress[key].xp);
    const highest = Math.max(0, ...rawValues);
    const domainMax = Math.max(400, Math.ceil(highest / 100) * 100);

    const data = RPG_STAT_KEYS.map((key) => ({
      key,
      label: t(`stats.${key}`),
      xp: statProgress[key].xp,
      level: statProgress[key].level,
      fullMark: domainMax,
    }));

    return { radarData: data, radarMax: domainMax };
  }, [statProgress, t]);

  const streakActiveDates = streak.activeDates;
  const streakCurrent = streak.current;
  const daysShort = t('daysShort');

  const { calendarDays, activeIn30Days } = useMemo(() => {
    const todayKey = toLocalDateKey();
    const activeSet = new Set(streakActiveDates || []);

    const currentStreakSet = new Set();
    if (streakCurrent > 0) {
      let cursor = activeSet.has(todayKey) ? todayKey : shiftDateKey(todayKey, -1);
      for (let i = 0; i < streakCurrent; i += 1) {
        if (!activeSet.has(cursor)) break;
        currentStreakSet.add(cursor);
        cursor = shiftDateKey(cursor, -1);
      }
    }

    const days = Array.from({ length: 30 }, (_, idx) => {
      const offset = idx - 29;
      const dateKey = shiftDateKey(todayKey, offset);
      const [year, month, day] = dateKey.split('-').map(Number);
      const date = new Date(year, month - 1, day, 12, 0, 0, 0);
      const isToday = offset === 0;
      const isActive = activeSet.has(dateKey);
      const isInCurrentStreak = currentStreakSet.has(dateKey);
      const shortDate = date.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
      const dayShort = Array.isArray(daysShort) ? daysShort[date.getDay()] : '';

      const statusText = isInCurrentStreak
        ? t('profile.calendar.statusStreak')
        : isActive
          ? t('profile.calendar.statusActive')
          : isToday
            ? t('profile.calendar.statusTodayEmpty')
            : t('profile.calendar.statusEmpty');

      return {
        dateKey,
        dayNumber: day,
        dayShort,
        shortDate,
        isToday,
        isActive,
        isInCurrentStreak,
        tooltip: t('profile.calendar.tooltip', {
          date: shortDate,
          day: dayShort,
          status: statusText,
        }),
      };
    });

    const activeCount = days.filter((d) => d.isActive).length;
    return { calendarDays: days, activeIn30Days: activeCount };
  }, [streakActiveDates, streakCurrent, locale, daysShort, t]);

  const selectedDayInfo =
    calendarDays.find((d) => d.dateKey === selectedDayKey) ||
    calendarDays[calendarDays.length - 1];

  const categoryTabs = useMemo(
    () => [
      {
        key: 'all',
        label: t('profile.showcase.filterAll'),
        count: badgeStatuses.length,
        colorClass: 'bg-sun',
      },
      ...BADGE_CATEGORIES.map((cat) => ({
        key: cat.key,
        label: t(`badgeCategories.${cat.key}.label`),
        count: badgeStatuses.filter((b) => b.category === cat.key).length,
        colorClass: cat.colorClass,
      })),
    ],
    [badgeStatuses, t]
  );

  const visibleCategories = useMemo(() => {
    if (selectedCategory === 'all') return BADGE_CATEGORIES;
    return BADGE_CATEGORIES.filter((cat) => cat.key === selectedCategory);
  }, [selectedCategory]);

  const completionPercent = Math.round((unlockedCount / Math.max(1, totalBadgeCount)) * 100);

  return (
    <div className="space-y-6 pb-8">
      {/* Page Title */}
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
          {t('profile.heading')}
        </h1>
        <p className="text-sm text-ink/70 font-medium mt-0.5">
          {t('profile.subtitle')}
        </p>
      </div>

      {/* Summary Card */}
      <section className="nb-card p-4 sm:p-6 bg-card space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 min-w-0">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-card border-2 border-ink shadow-brutal-sm p-2 flex items-center justify-center shrink-0">
            <img
              src={portraitSrc}
              alt={isLowActivity ? t('profile.portraitAltTired') : t('profile.portraitAltIdle')}
              className="w-full h-full object-contain select-none pointer-events-none"
              draggable={false}
            />
          </div>

          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                {t('profile.levelValue', { level: levelProgress.level })}
              </h2>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sun border-2 border-ink text-xs font-bold text-ink tabular-nums">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                {totalXp.toLocaleString(locale)} XP
              </span>
            </div>

            <div className="space-y-1 flex-1 w-full">
              <div className="flex flex-wrap justify-between gap-1 text-xs font-bold text-ink/80 tabular-nums">
                <span>
                  {t('hub.xpProgress', {
                    current: levelProgress.currentLevelXp,
                    target: levelProgress.xpForNextLevel,
                  })}
                </span>
                <span>
                  {formatLevelRemainingText(
                    levelProgress.level + 1,
                    levelProgress.xpRemaining,
                    lang,
                    t
                  )}
                </span>
              </div>
              <div className="w-full h-3.5 rounded-full bg-cream border-2 border-ink overflow-hidden">
                <div
                  className="h-full bg-sun"
                  style={{ width: `${levelProgress.progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Stat Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t-2 border-ink/10">
          <div className="nb-card-sm p-3.5 bg-sun/80">
            <div className="text-[11px] font-bold uppercase text-ink/70">
              {t('profile.overallLevel')}
            </div>
            <div className="font-display text-2xl font-bold text-ink tabular-nums">
              {t('profile.shortLevel', { level: levelProgress.level })}
            </div>
          </div>
          <div className="nb-card-sm p-3.5 bg-lime/80">
            <div className="text-[11px] font-bold uppercase text-ink/70">
              {t('profile.totalXp')}
            </div>
            <div className="font-display text-2xl font-bold text-ink tabular-nums">
              {totalXp.toLocaleString(locale)}
            </div>
          </div>
          <div className="nb-card-sm p-3.5 bg-coral/80">
            <div className="text-[11px] font-bold uppercase text-ink/70">
              {t('profile.dailyStreak')}
            </div>
            <div className="font-display text-2xl font-bold text-ink tabular-nums">
              {t('hub.streakDays', { count: streak.current })}
            </div>
            <div className="text-[11px] font-semibold text-ink/80 tabular-nums">
              {t('profile.bestStreak', { count: streak.best })}
            </div>
          </div>
          <div className="nb-card-sm p-3.5 bg-cream">
            <div className="text-[11px] font-bold uppercase text-ink/70">
              {t('profile.badges')}
            </div>
            <div className="font-display text-2xl font-bold text-ink tabular-nums">
              {unlockedCount} / {totalBadgeCount}
            </div>
            <div className="text-[11px] font-semibold text-ink/70 tabular-nums">
              {t('profile.percentCompleted', {
                percent: formatPercentLocalized(completionPercent, lang),
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Radar Chart + 30-Day Streak Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* 3-Pillar Life Balance Radar Chart */}
        <section className="nb-card p-4 sm:p-5 bg-card lg:col-span-5 flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                <RadarIcon className="w-4 h-4 text-ink" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-ink leading-tight">
                  {t('profile.radar.title')}
                </h2>
                <p className="text-xs font-medium text-ink/65">
                  {t('profile.radar.subtitle')}
                </p>
              </div>
            </div>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="54%" outerRadius="68%" data={radarData}>
                <PolarGrid stroke="#202020" strokeOpacity={0.25} />
                <PolarAngleAxis
                  dataKey="label"
                  tick={{ fill: '#202020', fontSize: 12, fontWeight: 700 }}
                />
                <PolarRadiusAxis
                  angle={90}
                  domain={[0, radarMax]}
                  tick={false}
                  axisLine={false}
                />
                <Radar
                  name="XP"
                  dataKey="xp"
                  stroke="#202020"
                  strokeWidth={2.5}
                  fill="#B8F36B"
                  fillOpacity={0.62}
                  isAnimationActive={!reducedMotion}
                />
                <Tooltip content={<RadarTooltip locale={locale} t={t} />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {RPG_STAT_KEYS.map((key) => {
              const stat = statProgress[key];
              return (
                <div
                  key={key}
                  className="nb-card-sm p-2 bg-cream text-center min-w-0"
                >
                  <div className="text-[10px] font-bold uppercase text-ink/65 truncate">
                    {t(`stats.${key}`)}
                  </div>
                  <div className="font-display text-xs sm:text-sm font-bold text-ink tabular-nums">
                    {t('profile.shortLevel', { level: stat.level })}
                  </div>
                  <div className="text-[10px] font-semibold text-ink/75 tabular-nums">
                    {stat.xp} XP
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 30-Day Streak Calendar */}
        <section className="nb-card p-4 sm:p-5 bg-card lg:col-span-7 flex flex-col justify-between gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-coral border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                <Calendar className="w-4 h-4 text-ink" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-ink leading-tight">
                  {t('profile.calendar.title')}
                </h2>
                <p className="text-xs font-medium text-ink/65">
                  {t('profile.calendar.subtitle', { count: activeIn30Days })}
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-coral/45 border-2 border-ink text-xs font-bold text-ink tabular-nums">
              <Flame className="w-3.5 h-3.5 shrink-0" />
              <span>
                {t('profile.calendar.badgeSummary', {
                  current: streak.current,
                  best: streak.best,
                })}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {calendarDays.map((day) => {
              const isSelected = selectedDayInfo?.dateKey === day.dateKey;
              let bgClass = 'bg-cream border-ink/25 text-ink/55';
              if (day.isInCurrentStreak) {
                bgClass = 'bg-lime border-ink text-ink shadow-brutal-sm';
              } else if (day.isActive) {
                bgClass = 'bg-sun/75 border-ink text-ink';
              }

              return (
                <button
                  key={day.dateKey}
                  type="button"
                  title={day.tooltip}
                  aria-label={day.tooltip}
                  onClick={() => setSelectedDayKey(day.dateKey)}
                  className={`relative aspect-square rounded-xl border-2 flex flex-col items-center justify-center transition-colors focus:outline-none ${bgClass} ${
                    day.isToday ? 'ring-2 ring-ink ring-offset-1 ring-offset-card' : ''
                  } ${isSelected ? 'scale-[1.03]' : ''}`}
                >
                  <span className="font-display text-xs sm:text-sm font-bold leading-none tabular-nums">
                    {day.dayNumber}
                  </span>
                  <span className="text-[9px] font-semibold mt-0.5 leading-none opacity-80">
                    {day.dayShort}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="space-y-2.5 pt-2 border-t-2 border-ink/10">
            {selectedDayInfo && (
              <div className="nb-card-sm px-3 py-2 bg-cream text-xs font-semibold text-ink">
                {selectedDayInfo.tooltip}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-semibold text-ink/75">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-lime border-2 border-ink inline-block" />
                {t('profile.calendar.legendStreak')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-sun/75 border-2 border-ink inline-block" />
                {t('profile.calendar.legendActive')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-cream border-2 border-ink/30 inline-block" />
                {t('profile.calendar.legendEmpty')}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3.5 h-3.5 rounded bg-card border-2 border-ink ring-1 ring-ink inline-block" />
                {t('profile.calendar.legendToday')}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* 4-Category 16-Badge Showcase */}
      <section className="nb-card p-4 sm:p-5 bg-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
              <Trophy className="w-5 h-5 text-ink" />
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-ink leading-tight">
                {t('profile.showcase.title')}
              </h2>
              <p className="text-xs font-medium text-ink/65 tabular-nums">
                {t('profile.showcase.subtitle', {
                  unlocked: unlockedCount,
                  total: totalBadgeCount,
                })}
              </p>
            </div>
          </div>

          <div
            className="flex flex-wrap gap-1.5"
            role="tablist"
            aria-label={t('profile.showcase.ariaTabs')}
          >
            {categoryTabs.map((tab) => {
              const active = selectedCategory === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(tab.key)}
                  className={`px-2.5 py-1.5 rounded-xl border-2 text-xs font-bold transition-colors whitespace-nowrap ${
                    active
                      ? `${tab.colorClass} border-ink shadow-brutal-sm text-ink`
                      : 'bg-cream border-ink/25 text-ink/70 hover:border-ink'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          {visibleCategories.map((category) => {
            const items = badgeStatuses.filter((badge) => badge.category === category.key);
            const categoryUnlocked = items.filter((b) => b.unlocked).length;

            return (
              <div key={category.key} className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-1.5 border-b-2 border-ink/10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg border-2 border-ink ${category.colorClass}`}
                    >
                      {t(`badgeCategories.${category.key}.label`)}
                    </span>
                    <span className="text-xs font-medium text-ink/65">
                      {t(`badgeCategories.${category.key}.description`)}
                    </span>
                  </div>
                  <span className="font-display text-xs font-bold text-ink tabular-nums">
                    {t('profile.showcase.categoryProgress', {
                      unlocked: categoryUnlocked,
                      total: items.length,
                    })}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {items.map((badge) => {
                    const Icon = getRpgIcon(badge.icon);
                    const badgeText = resolveBadgeText(badge.id, badge.progress.unit, t);
                    return (
                      <div
                        key={badge.id}
                        className={`rounded-2xl border-2 p-3.5 sm:p-4 flex items-start gap-3 transition-colors ${
                          badge.unlocked
                            ? 'bg-card border-ink shadow-brutal-sm'
                            : 'bg-cream/65 border-dashed border-ink/35'
                        }`}
                      >
                        <div
                          className={`w-11 h-11 rounded-xl border-2 flex items-center justify-center shrink-0 ${
                            badge.unlocked
                              ? `${category.colorClass} border-ink shadow-brutal-sm`
                              : 'bg-card border-ink/30 opacity-70'
                          }`}
                        >
                          <Icon className="w-5 h-5 text-ink" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <h3
                              className={`font-display text-sm font-bold leading-tight break-words ${
                                badge.unlocked ? 'text-ink' : 'text-ink/80'
                              }`}
                            >
                              {badgeText.title}
                            </h3>
                            {badge.unlocked ? (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-lime border border-ink text-ink shrink-0">
                                <CheckCircle2 className="w-3 h-3 shrink-0" />
                                {t('profile.showcase.unlocked')}
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-card border border-ink/40 text-ink/70 shrink-0">
                                <Lock className="w-3 h-3 shrink-0" />
                                {t('profile.showcase.locked')}
                              </span>
                            )}
                          </div>

                          <p className="text-xs text-ink/70 leading-snug break-words">
                            {badgeText.description}
                          </p>

                          {badge.unlocked ? (
                            <div className="text-[11px] font-semibold text-ink/60">
                              {badge.unlockedAt
                                ? t('profile.showcase.earnedWithDate', {
                                    date: formatUnlockDate(badge.unlockedAt, locale),
                                  })
                                : t('profile.showcase.earned')}
                            </div>
                          ) : (
                            <div className="space-y-1 pt-0.5">
                              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-semibold text-ink/65 tabular-nums">
                                <span>{badgeText.criteria}</span>
                                <span>
                                  {badge.progress.current} / {badge.progress.target}{' '}
                                  {badgeText.unit} ({formatPercentLocalized(badge.progressPercent, lang)})
                                </span>
                              </div>
                              <div className="w-full h-2 rounded-full bg-card border border-ink/40 overflow-hidden">
                                <div
                                  className={`h-full ${category.colorClass}`}
                                  style={{ width: `${badge.progressPercent}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

export default ProfileView;
