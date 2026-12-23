import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  HeartPulse,
  Droplets,
  Moon,
  Dumbbell,
  Salad,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Clock,
  BarChart3,
  Minus,
  Plus,
} from 'lucide-react';
import { useRpg } from '../../rpg/RpgContext';
import { toLocalDateKey } from '../../rpg/rpgDemoData';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  formatPercentLocalized,
  formatActivityTimeLocalized,
  formatHoursLocalized,
  resolveMealLabel,
  resolveSleepNote,
  resolveHealthActivityDisplay,
} from '../../i18n/formatters';
import {
  WATER_DAILY_GOAL_ML,
  WATER_GOAL_MIN_ML,
  WATER_GOAL_MAX_ML,
  WATER_GOAL_STEP_ML,
  HEALTH_ACTIVITY_TAGS,
  HEALTH_TAG_MAP,
  EXERCISE_SUGGESTION_KEYS,
  NUTRITION_MEAL_KEYS,
  clampWaterGoal,
  getMaxDailyWaterMl,
  getLastSevenDays,
} from '../../data/healthData';
import { useReducedMotion } from '../../utils/motion';

const TAG_ICON_MAP = {
  Dumbbell,
  Salad,
};

const SLEEP_PRESETS = [6, 7, 8];

const HealthChartTooltip = ({ active, payload, label, mode, t, locale }) => {
  if (!active || !payload || !payload.length) return null;
  const value = payload[0].value ?? 0;
  return (
    <div className="nb-card-sm bg-card px-3 py-2 text-xs font-semibold text-ink">
      <div className="font-display font-bold mb-0.5">{label}</div>
      <div>
        {mode === 'water'
          ? t('health.chart.tooltipWater', { value: value.toLocaleString(locale) })
          : mode === 'sleep'
            ? t('health.chart.tooltipSleep', { value: formatHoursLocalized(value, locale) })
            : t('health.chart.tooltipActivity', { value: value.toLocaleString(locale) })}
      </div>
    </div>
  );
};

const HealthView = ({
  healthData,
  onUpdateWaterGoal,
  onLogWater,
  onDeleteWater,
  onLogSleep,
  onDeleteSleep,
  onAddActivity,
  onDeleteActivity,
}) => {
  const { lang, locale, t } = useLanguage();
  const { statProgress } = useRpg();
  const healthStat = statProgress.health;
  const reducedMotion = useReducedMotion();

  const [sleepHours, setSleepHours] = useState('');
  const [sleepNote, setSleepNote] = useState('');
  const [sleepError, setSleepError] = useState('');

  const [activityTag, setActivityTag] = useState('exercise');
  const [activityTitle, setActivityTitle] = useState('');
  const [activityDuration, setActivityDuration] = useState('30');
  const [mealType, setMealType] = useState(NUTRITION_MEAL_KEYS[0]);
  const [activityNote, setActivityNote] = useState('');
  const [activityError, setActivityError] = useState('');

  const [chartMode, setChartMode] = useState('water');

  const todayKey = toLocalDateKey();
  const waterGoalMl = clampWaterGoal(healthData?.waterGoalMl ?? WATER_DAILY_GOAL_ML);

  const todayWaterLogs = useMemo(() => {
    return (healthData?.waterLogs || [])
      .filter((item) => item.dateKey === todayKey)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [healthData, todayKey]);

  const todayWaterMl = useMemo(() => {
    return todayWaterLogs.reduce((sum, item) => sum + (Number(item.amountMl) || 0), 0);
  }, [todayWaterLogs]);

  const totalGlasses = Math.ceil(waterGoalMl / WATER_GOAL_STEP_ML);
  const waterGlassesFilled = Math.min(totalGlasses, Math.floor(todayWaterMl / WATER_GOAL_STEP_ML));
  const waterPercent = Math.min(100, Math.round((todayWaterMl / waterGoalMl) * 100));
  const maxWaterMl = getMaxDailyWaterMl(waterGoalMl);
  const waterGoalReached = todayWaterMl >= waterGoalMl;
  const waterLimitReached = todayWaterMl >= maxWaterMl;

  const allSleepLogs = useMemo(() => {
    return [...(healthData?.sleepLogs || [])].sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );
  }, [healthData]);

  const recentSleepLogs = useMemo(() => allSleepLogs.slice(0, 4), [allSleepLogs]);
  const latestSleep = recentSleepLogs[0] || null;
  const averageSleepHours = useMemo(() => {
    if (allSleepLogs.length === 0) return null;
    const sum = allSleepLogs.reduce((acc, log) => acc + (Number(log.hours) || 0), 0);
    return Math.round((sum / allSleepLogs.length) * 10) / 10;
  }, [allSleepLogs]);

  const recentActivities = useMemo(() => {
    return [...(healthData?.activityLogs || [])].sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );
  }, [healthData]);

  const weeklyChartData = useMemo(() => {
    const days = getLastSevenDays();
    const daysShort = t('daysShort');
    return days.map(({ dateKey, dayIndex, dayLabel, isToday }) => {
      const waterMl = (healthData?.waterLogs || [])
        .filter((item) => item.dateKey === dateKey)
        .reduce((sum, item) => sum + (Number(item.amountMl) || 0), 0);

      const activityMin = (healthData?.activityLogs || [])
        .filter(
          (item) =>
            item.dateKey === dateKey &&
            item.tag !== 'nutrition' &&
            Number(item.durationMin) > 0
        )
        .reduce((sum, item) => sum + (Number(item.durationMin) || 0), 0);

      const daySleepLogs = (healthData?.sleepLogs || []).filter(
        (item) => item.dateKey === dateKey
      );
      const sleepHrs =
        daySleepLogs.length > 0
          ? Math.round(
            (daySleepLogs.reduce((sum, item) => sum + (Number(item.hours) || 0), 0) /
              daySleepLogs.length) *
            10
          ) / 10
          : 0;

      const localizedDay = Array.isArray(daysShort) && daysShort[dayIndex] ? daysShort[dayIndex] : dayLabel;

      return {
        dateKey,
        dayLabel: isToday ? t('time.today') : localizedDay,
        waterMl,
        activityMin,
        sleepHrs,
      };
    });
  }, [healthData, t]);

  const handleAdjustWaterGoal = (delta) => {
    if (!onUpdateWaterGoal) return;
    onUpdateWaterGoal(clampWaterGoal(waterGoalMl + delta));
  };

  const handleSleepSubmit = (e) => {
    e.preventDefault();
    const hours = Number(String(sleepHours).replace(',', '.'));
    if (!Number.isFinite(hours) || hours < 1 || hours > 16) {
      setSleepError(t('health.sleep.errorInvalid'));
      return;
    }
    onLogSleep({ hours: Math.round(hours * 2) / 2, note: sleepNote.trim() });
    setSleepHours('');
    setSleepNote('');
    setSleepError('');
  };

  const handleSleepPreset = (hours) => {
    setSleepError('');
    onLogSleep({ hours, note: '' });
  };

  const handleSwitchActivityTag = (nextTag) => {
    if (nextTag === activityTag) return;
    setActivityTag(nextTag);
    setActivityTitle('');
    setActivityNote('');
    setActivityError('');
  };

  const handleActivitySubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = activityTitle.trim();

    if (activityTag === 'nutrition') {
      if (!trimmedTitle) {
        setActivityError(t('health.activity.errorNutritionEmpty'));
        return;
      }
      onAddActivity({
        tag: 'nutrition',
        mealType,
        title: trimmedTitle,
        note: '',
      });
      setActivityTitle('');
      setActivityError('');
      return;
    }

    const duration = Math.round(Number(activityDuration));
    if (!trimmedTitle) {
      setActivityError(t('health.activity.errorTitleEmpty'));
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0 || duration > 600) {
      setActivityError(t('health.activity.errorDurationInvalid'));
      return;
    }

    onAddActivity({
      tag: 'exercise',
      title: trimmedTitle,
      durationMin: duration,
      note: activityNote.trim(),
    });
    setActivityTitle('');
    setActivityDuration('30');
    setActivityNote('');
    setActivityError('');
  };

  const isNutritionMode = activityTag === 'nutrition';

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-coral border-2 border-ink mb-1.5">
            {t('health.pill')}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            {t('health.heading')}
          </h1>
          <p className="text-sm text-ink/70 font-medium mt-0.5">
            {t('health.subtitle')}
          </p>
        </div>

        <div className="nb-card-sm px-3.5 py-2 bg-coral/35 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-ink self-start sm:self-auto shrink-0 tabular-nums">
          <HeartPulse className="w-4 h-4 shrink-0" />
          <span>
            {t('health.statBadge', { level: healthStat.level, xp: healthStat.xp })}
          </span>
        </div>
      </div>

      {/* Top Row: Water Tracker + Sleep Logger */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-stretch">
        {/* Water Tracker */}
        <section className="nb-card p-4 sm:p-5 bg-card flex flex-col gap-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-coral border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5 text-ink" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-ink leading-tight">
                    {t('health.water.title')}
                  </h2>
                  <p className="text-xs font-medium text-ink/65 tabular-nums">
                    {t('health.water.goalSubtitle', { goal: waterGoalMl.toLocaleString(locale) })}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-ink text-[11px] font-bold text-ink shrink-0 tabular-nums ${
                  waterLimitReached ? 'bg-coral' : 'bg-lime'
                }`}
              >
                {waterLimitReached ? (
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                ) : (
                  <Sparkles className="w-3 h-3 shrink-0" />
                )}
                {waterLimitReached
                  ? t('health.water.limitReachedBadge')
                  : waterGoalReached
                  ? t('health.water.goalReachedBadge')
                  : '+20 XP'}
              </span>
            </div>

            <div className="nb-card-sm p-3.5 bg-cream space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  {todayWaterMl.toLocaleString(locale)} ml
                  <span className="text-sm font-semibold text-ink/60">
                    {' '}
                    / {waterGoalMl.toLocaleString(locale)} ml
                  </span>
                </div>
                <span className="font-display text-xs font-bold px-2 py-0.5 rounded-lg bg-card border-2 border-ink text-ink tabular-nums">
                  {formatPercentLocalized(waterPercent, lang)}
                </span>
              </div>

              <div className="w-full h-4 rounded-full bg-card border-2 border-ink overflow-hidden">
                <div
                  className={`h-full ${waterGoalReached ? 'bg-lime' : 'bg-coral'}`}
                  style={{ width: `${waterPercent}%` }}
                />
              </div>

              {/* Inline Daily Goal Adjuster (1000 - 5000 ml in 250 ml steps) */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink/65">
                  {t('health.water.goalLabel')}
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={waterGoalMl <= WATER_GOAL_MIN_ML}
                    onClick={() => handleAdjustWaterGoal(-WATER_GOAL_STEP_ML)}
                    className="w-7 h-7 rounded-lg border-2 border-ink bg-card hover:bg-sun disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-ink transition-colors"
                    aria-label={t('health.water.decreaseGoalAria')}
                    title={t('health.water.decreaseGoalTitle')}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="min-w-[74px] text-center font-display text-xs font-bold text-ink tabular-nums">
                    {waterGoalMl.toLocaleString(locale)} ml
                  </span>
                  <button
                    type="button"
                    disabled={waterGoalMl >= WATER_GOAL_MAX_ML}
                    onClick={() => handleAdjustWaterGoal(WATER_GOAL_STEP_ML)}
                    className="w-7 h-7 rounded-lg border-2 border-ink bg-card hover:bg-lime disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-ink transition-colors"
                    aria-label={t('health.water.increaseGoalAria')}
                    title={t('health.water.increaseGoalTitle')}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {waterLimitReached ? (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-coral/40 border border-ink text-xs font-bold text-ink w-full">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    {t('health.water.limitReachedWarning', {
                      max: maxWaterMl.toLocaleString(locale),
                    })}
                  </span>
                </div>
              ) : (
                waterGoalReached && (
                  <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-ink pt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>{t('health.water.goalReachedMessage')}</span>
                    </span>
                    <span className="text-[11px] font-semibold text-ink/65 tabular-nums">
                      {t('health.water.maxLimitHint', {
                        max: maxWaterMl.toLocaleString(locale),
                      })}
                    </span>
                  </div>
                )
              )}
            </div>

            {/* Dynamic Glass Visualization (wraps cleanly for high goals up to 5000 ml / 20 glasses) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-ink/70 tabular-nums">
                <span className="uppercase tracking-wider">{t('health.water.glassesLabel')}</span>
                <span>
                  {t('health.water.glassesCount', {
                    filled: waterGlassesFilled,
                    total: totalGlasses,
                  })}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: totalGlasses }, (_, idx) => {
                  const filled = idx < waterGlassesFilled;
                  return (
                    <div
                      key={idx}
                      title={t('health.water.glassTooltip', {
                        num: idx + 1,
                        ml: ((idx + 1) * WATER_GOAL_STEP_ML).toLocaleString(locale),
                        status: filled ? t('health.water.glassDone') : t('health.water.glassPending'),
                      })}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border-2 flex items-center justify-center transition-colors shrink-0 ${filled
                        ? 'bg-coral border-ink shadow-brutal-sm'
                        : 'bg-cream border-ink/25'
                        }`}
                    >
                      <Droplets
                        className={`w-3.5 h-3.5 ${filled ? 'text-ink' : 'text-ink/30'}`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="space-y-2">
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onLogWater(250)}
                  className={`nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5 text-sm text-ink ${
                    waterLimitReached ? 'bg-coral/45 hover:bg-coral/55' : 'bg-coral hover:opacity-90'
                  }`}
                >
                  <Droplets className="w-4 h-4 shrink-0" />
                  <span>+250 ml</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLogWater(500)}
                  className={`nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5 text-sm text-ink ${
                    waterLimitReached ? 'bg-sun/45 hover:bg-sun/55' : 'bg-sun hover:bg-sun/85'
                  }`}
                >
                  <Droplets className="w-4 h-4 shrink-0" />
                  <span>+500 ml</span>
                </button>
              </div>
              <p className="text-[11px] font-medium text-ink/60">
                {t('health.water.syncNote')}
              </p>
            </div>

            {todayWaterLogs.length > 0 ? (
              <div className="pt-2 border-t-2 border-ink/10 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink/60">
                  {t('health.water.todayLogsTitle')}
                </div>
                <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                  {todayWaterLogs.slice(0, 4).map((log) => (
                    <li
                      key={log.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-cream border border-ink/30 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-display font-bold text-ink tabular-nums">
                          +{Number(log.amountMl).toLocaleString(locale)} ml
                        </span>
                        <span className="text-[10px] text-ink/55 ml-1.5">
                          {formatActivityTimeLocalized(log.timestamp, locale, t)}
                        </span>
                      </div>
                      {onDeleteWater && (
                        <button
                          type="button"
                          onClick={() => onDeleteWater(log.id)}
                          className="p-1 rounded-lg hover:bg-coral/40 text-ink/60 hover:text-ink shrink-0"
                          aria-label={t('health.water.deleteAria')}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="px-3 py-2.5 rounded-xl bg-cream border-2 border-dashed border-ink/25 text-center text-xs font-medium text-ink/65">
                {t('health.water.emptyToday')}
              </div>
            )}
          </div>
        </section>

        {/* Sleep Logger */}
        <section className="nb-card p-4 sm:p-5 bg-card flex flex-col gap-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                  <Moon className="w-5 h-5 text-ink" />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold text-ink leading-tight">
                    {t('health.sleep.title')}
                  </h2>
                  <p className="text-xs font-medium text-ink/65 tabular-nums">
                    {latestSleep
                      ? t('health.sleep.summaryWithData', {
                        last: formatHoursLocalized(latestSleep.hours, locale),
                        avg: formatHoursLocalized(averageSleepHours, locale),
                      })
                      : t('health.sleep.summaryEmpty')}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
                <Sparkles className="w-3 h-3 shrink-0" />
                +25 XP
              </span>
            </div>

            {/* Quick Presets (6, 7, 8 h) */}
            <div className="grid grid-cols-3 gap-2">
              {SLEEP_PRESETS.map((hours) => (
                <button
                  key={hours}
                  type="button"
                  onClick={() => handleSleepPreset(hours)}
                  className="nb-btn py-2 px-2 bg-cream hover:bg-sun text-xs sm:text-sm text-ink tabular-nums"
                >
                  {t('health.sleep.presetLabel', { hours })}
                </button>
              ))}
            </div>

            {/* Manual decimal-hour entry row */}
            <form onSubmit={handleSleepSubmit} className="space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="1"
                  max="16"
                  step="0.5"
                  placeholder={t('health.sleep.hoursPlaceholder')}
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  className="nb-input flex-1 min-w-0 text-xs sm:text-sm tabular-nums"
                  aria-label={t('health.sleep.hoursAria')}
                />
                <button
                  type="submit"
                  className="nb-btn px-4 py-2 bg-lime hover:bg-lime/85 text-sm text-ink shrink-0"
                >
                  {t('health.sleep.addButton')}
                </button>
              </div>

              <input
                type="text"
                placeholder={t('health.sleep.notePlaceholder')}
                value={sleepNote}
                onChange={(e) => setSleepNote(e.target.value)}
                className="nb-input w-full text-xs sm:text-sm"
                maxLength={80}
              />

              {sleepError && (
                <p className="text-xs font-bold text-ink bg-coral/40 border border-ink rounded-lg px-2.5 py-1.5">
                  {sleepError}
                </p>
              )}
            </form>
          </div>

          {recentSleepLogs.length > 0 && (
            <div className="pt-2 border-t-2 border-ink/10 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-ink/60">
                <span>{t('health.sleep.recentTitle')}</span>
                {averageSleepHours !== null && (
                  <span className="tabular-nums">
                    {t('health.sleep.avgLabel', {
                      avg: formatHoursLocalized(averageSleepHours, locale),
                    })}
                  </span>
                )}
              </div>
              <ul className="space-y-1.5">
                {recentSleepLogs.map((log) => {
                  const localizedNote = resolveSleepNote(log, t);
                  return (
                    <li
                      key={log.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-cream border border-ink/30 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-display font-bold text-ink tabular-nums">
                          {t('health.sleep.presetLabel', {
                            hours: formatHoursLocalized(log.hours, locale),
                          })}
                        </span>
                        {localizedNote && (
                          <span className="text-ink/70 font-medium"> · {localizedNote}</span>
                        )}
                        <div className="text-[10px] text-ink/55">
                          {formatActivityTimeLocalized(log.timestamp, locale, t)}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteSleep(log.id)}
                        className="p-1 rounded-lg hover:bg-coral/40 text-ink/60 hover:text-ink shrink-0"
                        aria-label={t('health.sleep.deleteAria')}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Middle Row: Full-width Activity & Habit Journal (form left, list right) */}
      <section className="nb-card p-4 sm:p-5 bg-card space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-ink">
              {t('health.activity.title')}
            </h2>
            <p className="text-xs text-ink/70 font-medium">
              {t('health.activity.subtitle')}
            </p>
          </div>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
            <Sparkles className="w-3 h-3 shrink-0" />
            +30 XP
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <form onSubmit={handleActivitySubmit} className="nb-card-sm p-3.5 bg-cream space-y-3">
            {/* Two clear categories: Exercise & Nutrition */}
            <div className="flex flex-wrap gap-1.5">
              {HEALTH_ACTIVITY_TAGS.map((tag) => {
                const Icon = TAG_ICON_MAP[tag.icon] || Dumbbell;
                const active = activityTag === tag.key;
                return (
                  <button
                    key={tag.key}
                    type="button"
                    onClick={() => handleSwitchActivityTag(tag.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-xs font-bold transition-colors ${active
                      ? `${tag.bgClass} border-ink shadow-brutal-sm text-ink`
                      : 'bg-card border-ink/30 text-ink/75 hover:border-ink'
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{t(`health.tags.${tag.key}`)}</span>
                  </button>
                );
              })}
            </div>

            {isNutritionMode ? (
              <div className="space-y-2.5">
                {/* Meal Selector */}
                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink/65">
                    {t('health.activity.mealLabel')}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {NUTRITION_MEAL_KEYS.map((mealKey) => {
                      const active = mealType === mealKey;
                      return (
                        <button
                          key={mealKey}
                          type="button"
                          onClick={() => setMealType(mealKey)}
                          className={`px-2.5 py-1 rounded-lg border-2 text-xs font-bold transition-colors ${active
                            ? 'bg-sun border-ink shadow-brutal-sm text-ink'
                            : 'bg-card border-ink/25 text-ink/70 hover:border-ink'
                            }`}
                        >
                          {t(`health.meals.${mealKey}`)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Short description — no duration field */}
                <input
                  type="text"
                  placeholder={t('health.activity.nutritionPlaceholder')}
                  value={activityTitle}
                  onChange={(e) => setActivityTitle(e.target.value)}
                  className="nb-input w-full text-xs sm:text-sm"
                  maxLength={90}
                  aria-label={t('health.activity.nutritionAria')}
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                {/* Quick-fill exercise suggestion chips */}
                <div className="flex flex-wrap gap-1.5">
                  {EXERCISE_SUGGESTION_KEYS.map((chipKey) => {
                    const chipLabel = t(`health.exerciseChips.${chipKey}`);
                    return (
                      <button
                        key={chipKey}
                        type="button"
                        onClick={() => {
                          setActivityTitle(chipLabel);
                          setActivityError('');
                        }}
                        className={`px-2.5 py-1 rounded-lg border-2 text-xs font-bold transition-colors ${activityTitle === chipLabel
                          ? 'bg-coral/60 border-ink text-ink'
                          : 'bg-card border-ink/25 text-ink/75 hover:border-ink'
                          }`}
                      >
                        {chipLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder={t('health.activity.exerciseTitlePlaceholder')}
                    value={activityTitle}
                    onChange={(e) => setActivityTitle(e.target.value)}
                    className="nb-input w-full sm:col-span-2 text-xs sm:text-sm"
                    maxLength={70}
                  />
                  <input
                    type="number"
                    min="1"
                    max="600"
                    placeholder={t('health.activity.durationPlaceholder')}
                    value={activityDuration}
                    onChange={(e) => setActivityDuration(e.target.value)}
                    className="nb-input w-full text-xs sm:text-sm tabular-nums"
                  />
                  <input
                    type="text"
                    placeholder={t('health.activity.notePlaceholder')}
                    value={activityNote}
                    onChange={(e) => setActivityNote(e.target.value)}
                    className="nb-input w-full sm:col-span-3 text-xs sm:text-sm"
                    maxLength={100}
                  />
                </div>
              </div>
            )}

            {activityError && (
              <p className="text-xs font-bold text-ink bg-coral/40 border border-ink rounded-lg px-2.5 py-1.5">
                {activityError}
              </p>
            )}

            <button
              type="submit"
              className={`nb-btn w-full sm:w-auto px-5 py-2 text-sm text-ink ${isNutritionMode ? 'bg-sun hover:bg-sun/85' : 'bg-coral hover:opacity-90'
                }`}
            >
              {isNutritionMode
                ? t('health.activity.submitNutrition')
                : t('health.activity.submitExercise')}
            </button>
          </form>

          {/* Recent Entries */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-ink">
                {t('health.activity.recentTitle')}
              </h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-cream border border-ink text-ink tabular-nums">
                {t('health.activity.countLabel', { count: recentActivities.length })}
              </span>
            </div>

            {recentActivities.length === 0 ? (
              <div className="py-6 px-4 rounded-xl bg-cream border-2 border-dashed border-ink/25 text-center text-xs sm:text-sm font-medium text-ink/65">
                {t('health.activity.empty')}
              </div>
            ) : (
              <ul className="divide-y-2 divide-ink/10">
                {recentActivities.map((entry) => {
                  const isNutrition = entry.tag === 'nutrition';
                  const tagMeta = HEALTH_TAG_MAP[entry.tag] || HEALTH_ACTIVITY_TAGS[0];
                  const TagIcon = TAG_ICON_MAP[tagMeta.icon] || Dumbbell;
                  const localized = resolveHealthActivityDisplay(entry, t);
                  const mealLabel = isNutrition ? resolveMealLabel(entry.mealType, t) : '';
                  const headingText = isNutrition
                    ? `${mealLabel ? `${mealLabel} · ` : ''}${localized.title}`
                    : `${localized.title}${Number(entry.durationMin) > 0
                      ? ` · ${t('health.activity.durationValue', { value: entry.durationMin })}`
                      : ''
                    }`;

                  return (
                    <li
                      key={entry.id}
                      className="py-2.5 first:pt-1 last:pb-1 flex items-start justify-between gap-2.5"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl border-2 border-ink flex items-center justify-center shrink-0 mt-0.5 ${tagMeta.bgClass}`}
                        >
                          <TagIcon className="w-4 h-4 text-ink" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-display text-sm font-bold text-ink break-words">
                              {headingText}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-cream border border-ink/40 text-ink">
                              {t(`health.tags.${tagMeta.key}`)}
                            </span>
                          </div>
                          {!isNutrition && localized.note && (
                            <p className="text-xs text-ink/70 font-medium break-words">
                              {localized.note}
                            </p>
                          )}
                          <div className="flex items-center gap-1 text-[11px] text-ink/55 font-medium mt-0.5">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>{formatActivityTimeLocalized(entry.timestamp, locale, t)}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteActivity(entry.id)}
                        className="p-1.5 rounded-lg border-2 border-transparent hover:border-ink hover:bg-coral/40 text-ink/60 hover:text-ink transition-colors shrink-0"
                        aria-label={t('health.activity.deleteAria', { title: localized.title })}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Bottom Row: Full-width Weekly Health Chart */}
      <section className="nb-card p-4 sm:p-5 bg-card space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-ink shrink-0" />
              <h2 className="font-display text-lg font-bold text-ink">
                {t('health.chart.title')}
              </h2>
            </div>

            <div className="inline-flex flex-wrap rounded-xl border-2 border-ink bg-cream p-0.5 gap-0.5">
              <button
                type="button"
                onClick={() => setChartMode('water')}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${chartMode === 'water' ? 'bg-coral border border-ink text-ink' : 'text-ink/70'
                  }`}
              >
                {t('health.chart.tabWater')}
              </button>
              <button
                type="button"
                onClick={() => setChartMode('activity')}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${chartMode === 'activity' ? 'bg-lime border border-ink text-ink' : 'text-ink/70'
                  }`}
              >
                {t('health.chart.tabActivity')}
              </button>
              <button
                type="button"
                onClick={() => setChartMode('sleep')}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${chartMode === 'sleep' ? 'bg-sun border border-ink text-ink' : 'text-ink/70'
                  }`}
              >
                {t('health.chart.tabSleep')}
              </button>
            </div>
          </div>

          <div className="h-64 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={weeklyChartData}
                margin={{ top: 10, right: 6, left: -12, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#202020" strokeOpacity={0.14} />
                <XAxis
                  dataKey="dayLabel"
                  tick={{ fill: '#202020', fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: '#202020', strokeWidth: 2 }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#202020', fontSize: 11, fontWeight: 600 }}
                  axisLine={{ stroke: '#202020', strokeWidth: 2 }}
                  tickLine={false}
                />
                <Tooltip
                  content={<HealthChartTooltip mode={chartMode} t={t} locale={locale} />}
                  cursor={{ fill: '#FFD65A', fillOpacity: 0.25 }}
                />
                <Bar
                  dataKey={
                    chartMode === 'water'
                      ? 'waterMl'
                      : chartMode === 'sleep'
                        ? 'sleepHrs'
                        : 'activityMin'
                  }
                  fill={
                    chartMode === 'water'
                      ? '#FF8B70'
                      : chartMode === 'sleep'
                        ? '#FFD65A'
                        : '#B8F36B'
                  }
                  stroke="#202020"
                  strokeWidth={2}
                  radius={[8, 8, 0, 0]}
                  isAnimationActive={!reducedMotion}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs font-medium text-ink/65">
            {chartMode === 'water'
              ? t('health.chart.captionWater', { goal: waterGoalMl.toLocaleString(locale) })
              : chartMode === 'sleep'
                ? t('health.chart.captionSleep')
                : t('health.chart.captionActivity')}
          </p>
      </section>
    </div>
  );
};

export default HealthView;
