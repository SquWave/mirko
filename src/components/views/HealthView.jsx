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
  Footprints,
  Salad,
  Trash2,
  CheckCircle2,
  Sparkles,
  Clock,
  BarChart3,
} from 'lucide-react';
import { useRpg } from '../../rpg/RpgContext';
import { toLocalDateKey, formatActivityTime } from '../../rpg/rpgDemoData';
import {
  WATER_DAILY_GOAL_ML,
  HEALTH_ACTIVITY_TAGS,
  HEALTH_TAG_MAP,
  getLastSevenDays,
} from '../../data/healthData';
import { useReducedMotion } from '../../utils/motion';

const TAG_ICON_MAP = {
  Dumbbell,
  Footprints,
  Salad,
};

const SLEEP_PRESETS = [6, 7, 8];

const HealthChartTooltip = ({ active, payload, label, mode }) => {
  if (!active || !payload || !payload.length) return null;
  const value = payload[0].value ?? 0;
  const isWater = mode === 'water';
  return (
    <div className="nb-card-sm bg-card px-3 py-2 text-xs font-semibold text-ink">
      <div className="font-display font-bold mb-0.5">{label}</div>
      <div>
        {isWater
          ? `Su: ${value.toLocaleString('tr-TR')} ml`
          : `Aktivite: ${value.toLocaleString('tr-TR')} dk`}
      </div>
    </div>
  );
};

const HealthView = ({
  healthData,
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

  const [sleepHours, setSleepHours] = useState('7.5');
  const [sleepNote, setSleepNote] = useState('');
  const [sleepError, setSleepError] = useState('');

  const [activityTag, setActivityTag] = useState('exercise');
  const [activityTitle, setActivityTitle] = useState('');
  const [activityDuration, setActivityDuration] = useState('30');
  const [activityNote, setActivityNote] = useState('');
  const [activityError, setActivityError] = useState('');

  const [chartMode, setChartMode] = useState('water');

  const todayKey = toLocalDateKey();

  const todayWaterLogs = useMemo(() => {
    return (healthData?.waterLogs || [])
      .filter((item) => item.dateKey === todayKey)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [healthData, todayKey]);

  const todayWaterMl = useMemo(() => {
    return todayWaterLogs.reduce((sum, item) => sum + (Number(item.amountMl) || 0), 0);
  }, [todayWaterLogs]);

  const waterGlassesFilled = Math.min(8, Math.floor(todayWaterMl / 250));
  const waterPercent = Math.min(100, Math.round((todayWaterMl / WATER_DAILY_GOAL_ML) * 100));
  const waterGoalReached = todayWaterMl >= WATER_DAILY_GOAL_ML;

  const recentSleepLogs = useMemo(() => {
    return [...(healthData?.sleepLogs || [])]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 4);
  }, [healthData]);

  const latestSleep = recentSleepLogs[0] || null;

  const recentActivities = useMemo(() => {
    return [...(healthData?.activityLogs || [])]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [healthData]);

  const weeklyChartData = useMemo(() => {
    const days = getLastSevenDays();
    return days.map(({ dateKey, dayLabel, isToday }) => {
      const waterMl = (healthData?.waterLogs || [])
        .filter((item) => item.dateKey === dateKey)
        .reduce((sum, item) => sum + (Number(item.amountMl) || 0), 0);
      const activityMin = (healthData?.activityLogs || [])
        .filter((item) => item.dateKey === dateKey)
        .reduce((sum, item) => sum + (Number(item.durationMin) || 0), 0);

      return {
        dateKey,
        dayLabel: isToday ? 'Bugün' : dayLabel,
        waterMl,
        activityMin,
      };
    });
  }, [healthData]);

  const handleSleepSubmit = (e) => {
    e.preventDefault();
    const hours = Number(String(sleepHours).replace(',', '.'));
    if (!Number.isFinite(hours) || hours <= 0 || hours > 24) {
      setSleepError('Lütfen 0,5 ile 24 arasında geçerli bir uyku süresi gir.');
      return;
    }
    onLogSleep({ hours, note: sleepNote.trim() });
    setSleepNote('');
    setSleepError('');
  };

  const handleSleepPreset = (hours) => {
    setSleepHours(String(hours));
    setSleepError('');
    onLogSleep({ hours, note: '' });
  };

  const handleActivitySubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = activityTitle.trim();
    const duration = Math.round(Number(activityDuration));
    if (!trimmedTitle) {
      setActivityError('Lütfen bir aktivite başlığı gir.');
      return;
    }
    if (!Number.isFinite(duration) || duration <= 0 || duration > 600) {
      setActivityError('Lütfen geçerli bir süre (dk) gir.');
      return;
    }

    onAddActivity({
      tag: activityTag,
      title: trimmedTitle,
      durationMin: duration,
      note: activityNote.trim(),
    });
    setActivityTitle('');
    setActivityDuration('30');
    setActivityNote('');
    setActivityError('');
  };

  const formatHours = (value) =>
    Number(value).toLocaleString('tr-TR', { maximumFractionDigits: 1 });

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

        <div className="nb-card-sm px-3.5 py-2 bg-coral/35 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-ink self-start sm:self-auto shrink-0">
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
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-coral border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                  <Droplets className="w-5 h-5 text-ink" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-ink leading-tight">
                    Su Takibi
                  </h2>
                  <p className="text-xs font-medium text-ink/65">
                    Günlük hedef: {WATER_DAILY_GOAL_ML.toLocaleString('tr-TR')} ml
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
                <Sparkles className="w-3 h-3 shrink-0" />
                +20 XP
              </span>
            </div>

            <div className="nb-card-sm p-3.5 bg-cream space-y-2">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="font-display text-2xl sm:text-3xl font-bold text-ink">
                  {todayWaterMl.toLocaleString('tr-TR')} ml
                  <span className="text-sm font-semibold text-ink/60">
                    {' '}
                    / {WATER_DAILY_GOAL_ML.toLocaleString('tr-TR')} ml
                  </span>
                </div>
                <span className="font-display text-xs font-bold px-2 py-0.5 rounded-lg bg-card border-2 border-ink text-ink">
                  %{waterPercent}
                </span>
              </div>

              <div className="w-full h-4 rounded-full bg-card border-2 border-ink overflow-hidden">
                <div
                  className={`h-full ${waterGoalReached ? 'bg-lime' : 'bg-coral'}`}
                  style={{ width: `${waterPercent}%` }}
                />
              </div>

              {waterGoalReached && (
                <div className="inline-flex items-center gap-1 text-xs font-bold text-ink pt-0.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Günlük su hedefini tamamladın!</span>
                </div>
              )}
            </div>

            {/* 8-Glass Visual Indicator (250 ml x 8 = 2.000 ml) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-bold text-ink/70">
                <span className="uppercase tracking-wider">Günlük Bardak Takibi</span>
                <span>{waterGlassesFilled} / 8 bardak</span>
              </div>
              <div className="grid grid-cols-8 gap-1.5">
                {Array.from({ length: 8 }, (_, idx) => {
                  const filled = idx < waterGlassesFilled;
                  return (
                    <div
                      key={idx}
                      title={`${idx + 1}. bardak (${(idx + 1) * 250} ml) — ${
                        filled ? 'Tamamlandı' : 'Bekliyor'
                      }`}
                      className={`h-9 rounded-lg border-2 flex items-center justify-center transition-colors ${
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
                Bugün sekmesindeki “+250 ml Su” hızlı aksiyonu bu sayaçla senkronizedir.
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
                        <span className="font-display font-bold text-ink">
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
        <section className="nb-card p-4 sm:p-5 bg-card flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                  <Moon className="w-5 h-5 text-ink" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-ink leading-tight">
                    Uyku Kaydı
                  </h2>
                  <p className="text-xs font-medium text-ink/65">
                    {latestSleep
                      ? `Son kayıt: ${formatHours(latestSleep.hours)} saat`
                      : 'Düzenli uyku enerjini korur'}
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
                <Sparkles className="w-3 h-3 shrink-0" />
                +25 XP
              </span>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-3 gap-2">
              {SLEEP_PRESETS.map((hours) => (
                <button
                  key={hours}
                  type="button"
                  onClick={() => handleSleepPreset(hours)}
                  className="nb-btn py-2 px-2 bg-cream hover:bg-sun text-xs sm:text-sm text-ink"
                >
                  {hours}s kaydet
                </button>
              ))}
            </div>

            <form onSubmit={handleSleepSubmit} className="space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="number"
                  min="0.5"
                  max="24"
                  step="0.5"
                  placeholder="Saat"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  className="nb-input w-full text-xs sm:text-sm"
                />
                <input
                  type="text"
                  placeholder="Kısa not (isteğe bağlı)"
                  value={sleepNote}
                  onChange={(e) => setSleepNote(e.target.value)}
                  className="nb-input w-full sm:col-span-2 text-xs sm:text-sm"
                  maxLength={80}
                />
              </div>

              {sleepError && (
                <p className="text-xs font-bold text-ink bg-coral/40 border border-ink rounded-lg px-2.5 py-1.5">
                  {sleepError}
                </p>
              )}

              <button
                type="submit"
                className="nb-btn w-full py-2 bg-lime hover:bg-lime/85 text-sm text-ink"
              >
                Uyku Kaydet (+25 XP)
              </button>
            </form>
          </div>

          {recentSleepLogs.length > 0 && (
            <div className="pt-2 border-t-2 border-ink/10 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink/60">
                Son Uyku Kayıtları
              </div>
              <ul className="space-y-1.5">
                {recentSleepLogs.map((log) => (
                  <li
                    key={log.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-cream border border-ink/30 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-display font-bold text-ink">
                        {formatHours(log.hours)} saat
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

      {/* Bottom Row: Unified Activity Log + Weekly Recharts Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Activity & Habit Log */}
        <section className="nb-card p-4 sm:p-5 bg-card lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">
                Aktivite &amp; Alışkanlık Günlüğü
              </h2>
              <p className="text-xs text-ink/70 font-medium">
                Egzersiz, yürüyüş ve sağlıklı beslenme adımlarını kaydet.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
              <Sparkles className="w-3 h-3 shrink-0" />
              +30 XP
            </span>
          </div>

          <form onSubmit={handleActivitySubmit} className="nb-card-sm p-3.5 bg-cream space-y-3">
            {/* Tag Selector */}
            <div className="flex flex-wrap gap-1.5">
              {HEALTH_ACTIVITY_TAGS.map((tag) => {
                const Icon = TAG_ICON_MAP[tag.icon] || Dumbbell;
                const active = activityTag === tag.key;
                return (
                  <button
                    key={tag.key}
                    type="button"
                    onClick={() => setActivityTag(tag.key)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border-2 text-xs font-bold transition-colors ${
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

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Aktivite başlığı (örn. Kampüste yürüyüş)"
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
                className="nb-input w-full text-xs sm:text-sm"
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

            {activityError && (
              <p className="text-xs font-bold text-ink bg-coral/40 border border-ink rounded-lg px-2.5 py-1.5">
                {activityError}
              </p>
            )}

            <button
              type="submit"
              className="nb-btn w-full sm:w-auto px-5 py-2 bg-coral hover:opacity-90 text-sm text-ink"
            >
              Aktiviteyi Kaydet (+30 XP)
            </button>
          </form>

          {/* Recent Entries */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-ink">Son Kayıtlar</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-cream border border-ink text-ink">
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
                  const tagMeta = HEALTH_TAG_MAP[entry.tag] || HEALTH_ACTIVITY_TAGS[0];
                  const TagIcon = TAG_ICON_MAP[tagMeta.icon] || Dumbbell;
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
                              {entry.title}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-cream border border-ink/40 text-ink">
                              {tagMeta.label}
                            </span>
                          </div>
                          {entry.note && (
                            <p className="text-xs text-ink/70 font-medium break-words">
                              {entry.note}
                            </p>
                          )}
                          <div className="flex items-center gap-2 text-[11px] text-ink/55 font-medium mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 shrink-0" />
                              {formatActivityTime(entry.timestamp)}
                            </span>
                            <span>·</span>
                            <span className="font-bold text-ink/75">{entry.durationMin} dk</span>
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

        {/* Weekly Health Chart */}
        <section className="nb-card p-4 sm:p-5 bg-card lg:col-span-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-ink shrink-0" />
              <h2 className="font-display text-lg font-bold text-ink">Haftalık Sağlık</h2>
            </div>

            <div className="inline-flex rounded-xl border-2 border-ink bg-cream p-0.5">
              <button
                type="button"
                onClick={() => setChartMode('water')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  chartMode === 'water' ? 'bg-coral border border-ink text-ink' : 'text-ink/70'
                }`}
              >
                Su (ml)
              </button>
              <button
                type="button"
                onClick={() => setChartMode('activity')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                  chartMode === 'activity' ? 'bg-lime border border-ink text-ink' : 'text-ink/70'
                }`}
              >
                Aktivite (dk)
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
                  dataKey={chartMode === 'water' ? 'waterMl' : 'activityMin'}
                  fill={chartMode === 'water' ? '#FF8B70' : '#B8F36B'}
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
              ? 'Son 7 gündeki toplam su tüketimin (ml). Hedef: günde 2.000 ml.'
              : 'Son 7 gündeki toplam egzersiz, yürüyüş ve beslenme süren (dk).'}
          </p>
        </section>
      </div>
    </div>
  );
};

export default HealthView;
