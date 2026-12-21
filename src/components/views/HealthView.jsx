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
  Sparkles,
  Clock,
  BarChart3,
  Minus,
  Plus,
} from 'lucide-react';
import { useRpg } from '../../rpg/RpgContext';
import { toLocalDateKey, formatActivityTime } from '../../rpg/rpgDemoData';
import {
  WATER_DAILY_GOAL_ML,
  WATER_GOAL_MIN_ML,
  WATER_GOAL_MAX_ML,
  WATER_GOAL_STEP_ML,
  HEALTH_ACTIVITY_TAGS,
  HEALTH_TAG_MAP,
  EXERCISE_QUICK_SUGGESTIONS,
  NUTRITION_MEAL_OPTIONS,
  clampWaterGoal,
  getLastSevenDays,
} from '../../data/healthData';
import { useReducedMotion } from '../../utils/motion';

const TAG_ICON_MAP = {
  Dumbbell,
  Salad,
};

const SLEEP_PRESETS = [6, 7, 8];

const formatHours = (value) =>
  Number(value).toLocaleString('tr-TR', { maximumFractionDigits: 1 });

const HealthChartTooltip = ({ active, payload, label, mode }) => {
  if (!active || !payload || !payload.length) return null;
  const value = payload[0].value ?? 0;
  return (
    <div className="nb-card-sm bg-card px-3 py-2 text-xs font-semibold text-ink">
      <div className="font-display font-bold mb-0.5">{label}</div>
      <div>
        {mode === 'water'
          ? `Su: ${value.toLocaleString('tr-TR')} ml`
          : mode === 'sleep'
          ? `Uyku: ${formatHours(value)} sa`
          : `Egzersiz: ${value.toLocaleString('tr-TR')} dk`}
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
  const { statProgress } = useRpg();
  const healthStat = statProgress.health;
  const reducedMotion = useReducedMotion();

  const [sleepHours, setSleepHours] = useState('');
  const [sleepNote, setSleepNote] = useState('');
  const [sleepError, setSleepError] = useState('');

  const [activityTag, setActivityTag] = useState('exercise');
  const [activityTitle, setActivityTitle] = useState('');
  const [activityDuration, setActivityDuration] = useState('30');
  const [mealType, setMealType] = useState(NUTRITION_MEAL_OPTIONS[0]);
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
  const waterGoalReached = todayWaterMl >= waterGoalMl;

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
    return days.map(({ dateKey, dayLabel, isToday }) => {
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

      return {
        dateKey,
        dayLabel: isToday ? 'Bugün' : dayLabel,
        waterMl,
        activityMin,
        sleepHrs,
      };
    });
  }, [healthData]);

  const handleAdjustWaterGoal = (delta) => {
    if (!onUpdateWaterGoal) return;
    onUpdateWaterGoal(clampWaterGoal(waterGoalMl + delta));
  };

  const handleSleepSubmit = (e) => {
    e.preventDefault();
    const hours = Number(String(sleepHours).replace(',', '.'));
    if (!Number.isFinite(hours) || hours < 1 || hours > 16) {
      setSleepError('Lütfen 1 ile 16 saat arasında geçerli bir süre gir (ör. 6,5).');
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
    setActivityTag(nextTag);
    setActivityError('');
  };

  const handleActivitySubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = activityTitle.trim();

    if (activityTag === 'nutrition') {
      if (!trimmedTitle) {
        setActivityError('Lütfen ne yediğini kısaca yaz.');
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
      setActivityError('Lütfen bir aktivite adı gir.');
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0 || duration > 600) {
      setActivityError('Lütfen geçerli bir süre (dk) gir.');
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
            Fiziksel Gelişim
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Sağlık</h1>
          <p className="text-sm text-ink/70 font-medium mt-0.5">
            Günlük su, uyku ve hareket alışkanlıklarını takip et.
          </p>
        </div>

        <div className="nb-card-sm px-3.5 py-2 bg-coral/35 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-ink self-start sm:self-auto shrink-0 tabular-nums">
          <HeartPulse className="w-4 h-4 shrink-0" />
          <span>
            Sağlık Sv. {healthStat.level} · {healthStat.xp} XP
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
                    Su Takibi
                  </h2>
                  <p className="text-xs font-medium text-ink/65 tabular-nums">
                    Günlük hedef: {waterGoalMl.toLocaleString('tr-TR')} ml
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0 tabular-nums">
                <Sparkles className="w-3 h-3 shrink-0" />
                {waterGoalReached ? 'Hedef Tamam' : '+20 XP'}
              </span>
            </div>

            <div className="nb-card-sm p-3.5 bg-cream space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
                  {todayWaterMl.toLocaleString('tr-TR')} ml
                  <span className="text-sm font-semibold text-ink/60">
                    {' '}
                    / {waterGoalMl.toLocaleString('tr-TR')} ml
                  </span>
                </div>
                <span className="font-display text-xs font-bold px-2 py-0.5 rounded-lg bg-card border-2 border-ink text-ink tabular-nums">
                  %{waterPercent}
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
                  Günlük Hedef
                </span>
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={waterGoalMl <= WATER_GOAL_MIN_ML}
                    onClick={() => handleAdjustWaterGoal(-WATER_GOAL_STEP_ML)}
                    className="w-7 h-7 rounded-lg border-2 border-ink bg-card hover:bg-sun disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-ink transition-colors"
                    aria-label="Günlük su hedefini 250 ml azalt"
                    title="250 ml azalt"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="min-w-[74px] text-center font-display text-xs font-bold text-ink tabular-nums">
                    {waterGoalMl.toLocaleString('tr-TR')} ml
                  </span>
                  <button
                    type="button"
                    disabled={waterGoalMl >= WATER_GOAL_MAX_ML}
                    onClick={() => handleAdjustWaterGoal(WATER_GOAL_STEP_ML)}
                    className="w-7 h-7 rounded-lg border-2 border-ink bg-card hover:bg-lime disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center text-ink transition-colors"
                    aria-label="Günlük su hedefini 250 ml artır"
                    title="250 ml artır"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {waterGoalReached && (
                <div className="inline-flex items-center gap-1 text-xs font-bold text-ink pt-0.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Günlük su hedefini tamamladın!</span>
                </div>
              )}
            </div>

            {/* Dynamic Glass Visualization (wraps cleanly for high goals up to 5000 ml / 20 glasses) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-ink/70 tabular-nums">
                <span className="uppercase tracking-wider">Günlük Bardak Takibi</span>
                <span>
                  {waterGlassesFilled} / {totalGlasses} bardak
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {Array.from({ length: totalGlasses }, (_, idx) => {
                  const filled = idx < waterGlassesFilled;
                  return (
                    <div
                      key={idx}
                      title={`${idx + 1}. bardak (${((idx + 1) * WATER_GOAL_STEP_ML).toLocaleString('tr-TR')} ml) — ${
                        filled ? 'Tamamlandı' : 'Bekliyor'
                      }`}
                      className={`w-8 h-8 sm:w-9 sm:h-9 rounded-lg border-2 flex items-center justify-center transition-colors shrink-0 ${
                        filled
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
                  className="nb-btn py-2.5 px-3 bg-coral hover:opacity-90 inline-flex items-center justify-center gap-1.5 text-sm text-ink"
                >
                  <Droplets className="w-4 h-4 shrink-0" />
                  <span>+250 ml</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLogWater(500)}
                  className="nb-btn py-2.5 px-3 bg-sun hover:bg-sun/85 inline-flex items-center justify-center gap-1.5 text-sm text-ink"
                >
                  <Droplets className="w-4 h-4 shrink-0" />
                  <span>+500 ml</span>
                </button>
              </div>
              <p className="text-[11px] font-medium text-ink/60">
                Bugün sekmesindeki “+250 ml Su” hızlı aksiyonu bu hedef ve sayaçla senkronizedir.
              </p>
            </div>

            {todayWaterLogs.length > 0 ? (
              <div className="pt-2 border-t-2 border-ink/10 space-y-1.5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink/60">
                  Bugünkü Su Kayıtları
                </div>
                <ul className="space-y-1.5 max-h-36 overflow-y-auto pr-0.5">
                  {todayWaterLogs.slice(0, 4).map((log) => (
                    <li
                      key={log.id}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-cream border border-ink/30 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-display font-bold text-ink tabular-nums">
                          +{log.amountMl} ml
                        </span>
                        <span className="text-[10px] text-ink/55 ml-1.5">
                          {formatActivityTime(log.timestamp)}
                        </span>
                      </div>
                      {onDeleteWater && (
                        <button
                          type="button"
                          onClick={() => onDeleteWater(log.id)}
                          className="p-1 rounded-lg hover:bg-coral/40 text-ink/60 hover:text-ink shrink-0"
                          aria-label="Su kaydını sil"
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
                Bugün henüz su kaydı yok.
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
                    Uyku Takibi
                  </h2>
                  <p className="text-xs font-medium text-ink/65 tabular-nums">
                    {latestSleep
                      ? `Son: ${formatHours(latestSleep.hours)} sa · Ort: ${formatHours(
                          averageSleepHours
                        )} sa`
                      : 'Düzenli uyku enerjini korur'}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
                <Sparkles className="w-3 h-3 shrink-0" />
                +25 XP
              </span>
            </div>

            {/* Quick Presets (6 sa, 7 sa, 8 sa) */}
            <div className="grid grid-cols-3 gap-2">
              {SLEEP_PRESETS.map((hours) => (
                <button
                  key={hours}
                  type="button"
                  onClick={() => handleSleepPreset(hours)}
                  className="nb-btn py-2 px-2 bg-cream hover:bg-sun text-xs sm:text-sm text-ink tabular-nums"
                >
                  {hours} sa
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
                  placeholder="Ör. 6.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  className="nb-input flex-1 min-w-0 text-xs sm:text-sm tabular-nums"
                  aria-label="Uyku süresi (saat)"
                />
                <button
                  type="submit"
                  className="nb-btn px-4 py-2 bg-lime hover:bg-lime/85 text-sm text-ink shrink-0"
                >
                  Ekle
                </button>
              </div>

              <input
                type="text"
                placeholder="Kısa not (isteğe bağlı)"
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
                <span>Son Uyku Kayıtları</span>
                {averageSleepHours !== null && (
                  <span className="tabular-nums">Ort: {formatHours(averageSleepHours)} sa</span>
                )}
              </div>
              <ul className="space-y-1.5">
                {recentSleepLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-cream border border-ink/30 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-display font-bold text-ink tabular-nums">
                        {formatHours(log.hours)} sa
                      </span>
                      {log.note && (
                        <span className="text-ink/70 font-medium"> · {log.note}</span>
                      )}
                      <div className="text-[10px] text-ink/55">
                        {formatActivityTime(log.timestamp)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteSleep(log.id)}
                      className="p-1 rounded-lg hover:bg-coral/40 text-ink/60 hover:text-ink shrink-0"
                      aria-label="Uyku kaydını sil"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Bottom Row: Smart Category Activity Log + Weekly Recharts Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Activity & Habit Log */}
        <section className="nb-card p-4 sm:p-5 bg-card lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Aktivite &amp; Alışkanlık Günlüğü
              </h2>
              <p className="text-xs text-ink/70 font-medium">
                Egzersiz veya sağlıklı beslenme kaydını hızlıca ekle.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
              <Sparkles className="w-3 h-3 shrink-0" />
              +30 XP
            </span>
          </div>

          <form onSubmit={handleActivitySubmit} className="nb-card-sm p-3.5 bg-cream space-y-3">
            {/* Two clear categories: Egzersiz & Sağlıklı Beslenme */}
            <div className="flex flex-wrap gap-1.5">
              {HEALTH_ACTIVITY_TAGS.map((tag) => {
                const Icon = TAG_ICON_MAP[tag.icon] || Dumbbell;
                const active = activityTag === tag.key;
                return (
                  <button
                    key={tag.key}
                    type="button"
                    onClick={() => handleSwitchActivityTag(tag.key)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-xs font-bold transition-colors ${
                      active
                        ? `${tag.bgClass} border-ink shadow-brutal-sm text-ink`
                        : 'bg-card border-ink/30 text-ink/75 hover:border-ink'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{tag.label}</span>
                  </button>
                );
              })}
            </div>

            {isNutritionMode ? (
              <div className="space-y-2.5">
                {/* Meal Selector (Öğün) */}
                <div className="space-y-1">
                  <div className="text-[11px] font-bold uppercase tracking-[0.06em] text-ink/65">
                    Öğün
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {NUTRITION_MEAL_OPTIONS.map((meal) => {
                      const active = mealType === meal;
                      return (
                        <button
                          key={meal}
                          type="button"
                          onClick={() => setMealType(meal)}
                          className={`px-2.5 py-1 rounded-lg border-2 text-xs font-bold transition-colors ${
                            active
                              ? 'bg-sun border-ink shadow-brutal-sm text-ink'
                              : 'bg-card border-ink/25 text-ink/70 hover:border-ink'
                          }`}
                        >
                          {meal}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Short description (Ne yedin? / Kısa not) — no duration field */}
                <input
                  type="text"
                  placeholder="Ör. Yulaf, yoğurt ve meyve"
                  value={activityTitle}
                  onChange={(e) => setActivityTitle(e.target.value)}
                  className="nb-input w-full text-xs sm:text-sm"
                  maxLength={90}
                  aria-label="Ne yedin? / Kısa not"
                />
              </div>
            ) : (
              <div className="space-y-2.5">
                {/* Quick-fill exercise suggestion chips */}
                <div className="flex flex-wrap gap-1.5">
                  {EXERCISE_QUICK_SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        setActivityTitle(suggestion);
                        setActivityError('');
                      }}
                      className={`px-2.5 py-1 rounded-lg border-2 text-xs font-bold transition-colors ${
                        activityTitle === suggestion
                          ? 'bg-coral/60 border-ink text-ink'
                          : 'bg-card border-ink/25 text-ink/75 hover:border-ink'
                      }`}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    placeholder="Aktivite Adı"
                    value={activityTitle}
                    onChange={(e) => setActivityTitle(e.target.value)}
                    className="nb-input w-full sm:col-span-2 text-xs sm:text-sm"
                    maxLength={70}
                  />
                  <input
                    type="number"
                    min="1"
                    max="600"
                    placeholder="Süre (dk)"
                    value={activityDuration}
                    onChange={(e) => setActivityDuration(e.target.value)}
                    className="nb-input w-full text-xs sm:text-sm tabular-nums"
                  />
                  <input
                    type="text"
                    placeholder="Not (isteğe bağlı)"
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
              className={`nb-btn w-full sm:w-auto px-5 py-2 text-sm text-ink ${
                isNutritionMode ? 'bg-sun hover:bg-sun/85' : 'bg-coral hover:opacity-90'
              }`}
            >
              {isNutritionMode ? 'Öğünü Kaydet (+30 XP)' : 'Aktiviteyi Kaydet (+30 XP)'}
            </button>
          </form>

          {/* Recent Entries */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-ink">Son Kayıtlar</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-cream border border-ink text-ink tabular-nums">
                {recentActivities.length} kayıt
              </span>
            </div>

            {recentActivities.length === 0 ? (
              <div className="py-6 px-4 rounded-xl bg-cream border-2 border-dashed border-ink/25 text-center text-xs sm:text-sm font-medium text-ink/65">
                Henüz sağlık aktivitesi kaydı yok. Yukarıdaki formdan ilk kaydını ekle.
              </div>
            ) : (
              <ul className="divide-y-2 divide-ink/10">
                {recentActivities.map((entry) => {
                  const isNutrition = entry.tag === 'nutrition';
                  const tagMeta = HEALTH_TAG_MAP[entry.tag] || HEALTH_ACTIVITY_TAGS[0];
                  const TagIcon = TAG_ICON_MAP[tagMeta.icon] || Dumbbell;
                  const headingText = isNutrition
                    ? `${entry.mealType ? `${entry.mealType} · ` : ''}${entry.title}`
                    : `${entry.title}${
                        Number(entry.durationMin) > 0 ? ` · ${entry.durationMin} dk` : ''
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
                              {tagMeta.label}
                            </span>
                          </div>
                          {!isNutrition && entry.note && (
                            <p className="text-xs text-ink/70 font-medium break-words">
                              {entry.note}
                            </p>
                          )}
                          <div className="flex items-center gap-1 text-[11px] text-ink/55 font-medium mt-0.5">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span>{formatActivityTime(entry.timestamp)}</span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteActivity(entry.id)}
                        className="p-1.5 rounded-lg border-2 border-transparent hover:border-ink hover:bg-coral/40 text-ink/60 hover:text-ink transition-colors shrink-0"
                        aria-label={`${entry.title} kaydını sil`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Weekly Health Chart (Su / Egzersiz / Uyku) */}
        <section className="nb-card p-4 sm:p-5 bg-card lg:col-span-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-ink shrink-0" />
              <h2 className="font-display text-lg font-bold text-ink">Haftalık Sağlık</h2>
            </div>

            <div className="inline-flex flex-wrap rounded-xl border-2 border-ink bg-cream p-0.5 gap-0.5">
              <button
                type="button"
                onClick={() => setChartMode('water')}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  chartMode === 'water' ? 'bg-coral border border-ink text-ink' : 'text-ink/70'
                }`}
              >
                Su (ml)
              </button>
              <button
                type="button"
                onClick={() => setChartMode('activity')}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  chartMode === 'activity' ? 'bg-lime border border-ink text-ink' : 'text-ink/70'
                }`}
              >
                Egzersiz (dk)
              </button>
              <button
                type="button"
                onClick={() => setChartMode('sleep')}
                className={`px-2 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  chartMode === 'sleep' ? 'bg-sun border border-ink text-ink' : 'text-ink/70'
                }`}
              >
                Uyku (sa)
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
                  content={<HealthChartTooltip mode={chartMode} />}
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
              ? `Son 7 gündeki toplam su tüketimin (ml). Hedef: günde ${waterGoalMl.toLocaleString('tr-TR')} ml.`
              : chartMode === 'sleep'
              ? 'Son 7 gündeki günlük ortalama uyku süren (sa).'
              : 'Son 7 gündeki toplam egzersiz süren (dk).'}
          </p>
        </section>
      </div>
    </div>
  );
};

export default HealthView;
