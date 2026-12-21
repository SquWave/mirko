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
  BookOpen,
  Timer,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  GraduationCap,
  Languages,
  Wrench,
  Search,
  Trash2,
  Sparkles,
  Clock,
  BarChart3,
} from 'lucide-react';
import { useRpg } from '../../rpg/RpgContext';
import { formatActivityTime } from '../../rpg/rpgDemoData';
import { getLastSevenDays } from '../../data/healthData';
import { FOCUS_PRESETS, LEARNING_TAGS, LEARNING_TAG_MAP } from '../../data/knowledgeData';
import { useReducedMotion } from '../../utils/motion';

const LEARNING_ICON_MAP = {
  BookOpen,
  GraduationCap,
  Languages,
  Wrench,
  Search,
};

const formatTimer = (totalSeconds) => {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
};

const KnowledgeChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload || !payload.length) return null;
  const minutes = payload[0].value ?? 0;
  return (
    <div className="nb-card-sm bg-card px-3 py-2 text-xs font-semibold text-ink">
      <div className="font-display font-bold mb-0.5">{label}</div>
      <div>Toplam öğrenme: {minutes.toLocaleString('tr-TR')} dk</div>
    </div>
  );
};

const KnowledgeView = ({
  knowledgeData,
  focusTimer,
  onAddLearningLog,
  onDeleteLearningLog,
  onDeleteFocusSession,
}) => {
  const { statProgress } = useRpg();
  const knowledgeStat = statProgress.knowledge;
  const reducedMotion = useReducedMotion();

  const {
    presetId,
    activePreset,
    topic,
    secondsLeft,
    isRunning,
    soundEnabled,
    onToggleSound,
    onSelectPreset: handleSelectPreset,
    onSetCustomMinutes,
    onChangeTopic: setTopic,
    onToggleRunning: handleToggleRunning,
    onReset: handleResetTimer,
  } = focusTimer;

  const [customMinutes, setCustomMinutes] = useState('');
  const [customError, setCustomError] = useState('');

  const [logTag, setLogTag] = useState('reading');
  const [logTitle, setLogTitle] = useState('');
  const [logAmount, setLogAmount] = useState('25');
  const [logUnit, setLogUnit] = useState('sayfa');
  const [logError, setLogError] = useState('');

  const handleApplyCustomMinutes = (e) => {
    e.preventDefault();
    const parsed = Number(customMinutes);
    if (!Number.isInteger(parsed) || parsed < 5 || parsed > 120) {
      setCustomError('Lütfen 5 ile 120 arasında tam sayı dakika gir.');
      return;
    }
    if (onSetCustomMinutes && onSetCustomMinutes(parsed)) {
      setCustomError('');
      setCustomMinutes('');
    }
  };

  const totalPresetSeconds = activePreset.minutes * 60;
  const timerPercent = Math.min(
    100,
    Math.round(((totalPresetSeconds - secondsLeft) / totalPresetSeconds) * 100)
  );

  const handleSelectTag = (tag) => {
    setLogTag(tag.key);
    setLogUnit(tag.defaultUnit);
  };

  const handleLearningSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = logTitle.trim();
    const amountValue = Math.round(Number(logAmount));
    if (!trimmedTitle) {
      setLogError('Lütfen bir başlık gir.');
      return;
    }
    if (!Number.isFinite(amountValue) || amountValue <= 0 || amountValue > 2000) {
      setLogError('Lütfen geçerli bir miktar gir.');
      return;
    }

    onAddLearningLog({
      tag: logTag,
      title: trimmedTitle,
      amountValue,
      amountUnit: logUnit,
    });

    setLogTitle('');
    setLogAmount(logUnit === 'sayfa' ? '25' : '30');
    setLogError('');
  };

  const recentFocusSessions = useMemo(() => {
    return [...(knowledgeData?.focusSessions || [])]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
      .slice(0, 4);
  }, [knowledgeData]);

  const recentLearningLogs = useMemo(() => {
    return [...(knowledgeData?.learningLogs || [])]
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }, [knowledgeData]);

  const weeklyChartData = useMemo(() => {
    const days = getLastSevenDays();
    return days.map(({ dateKey, dayLabel, isToday }) => {
      const focusMin = (knowledgeData?.focusSessions || [])
        .filter((s) => s.dateKey === dateKey)
        .reduce((sum, s) => sum + (Number(s.durationMin) || 0), 0);
      const logMin = (knowledgeData?.learningLogs || [])
        .filter((l) => l.dateKey === dateKey)
        .reduce((sum, l) => sum + (Number(l.minutesEquivalent) || 0), 0);

      return {
        dateKey,
        dayLabel: isToday ? 'Bugün' : dayLabel,
        minutes: focusMin + logMin,
      };
    });
  }, [knowledgeData]);

  const weeklyTotalMinutes = useMemo(
    () => weeklyChartData.reduce((sum, d) => sum + d.minutes, 0),
    [weeklyChartData]
  );

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-sun border-2 border-ink mb-1.5">
            Zihinsel Gelişim
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">Bilgi</h1>
          <p className="text-sm text-ink/70 font-medium mt-0.5">
            Odak oturumlarını ve öğrenme günlüğünü tek yerde topla.
          </p>
        </div>

        <div className="nb-card-sm px-3.5 py-2 bg-sun/45 inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-ink self-start sm:self-auto shrink-0">
          <BookOpen className="w-4 h-4 shrink-0" />
          <span>
            Bilgi Sv. {knowledgeStat.level} · {knowledgeStat.xp} XP
          </span>
        </div>
      </div>

      {/* Top Row: Pomodoro Timer + Learning Log */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Pomodoro / Focus Timer */}
        <section className="nb-card p-4 sm:p-5 bg-card lg:col-span-5 h-full flex flex-col gap-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                <Timer className="w-5 h-5 text-ink" />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-bold text-ink leading-tight">
                  Odak Zamanlayıcısı
                </h2>
                <p className="text-xs font-medium text-ink/65">
                  Süre bitince otomatik kaydedilir ve Bilgi XP verir.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={onToggleSound}
                className={`p-1.5 rounded-lg border-2 border-ink shadow-brutal-sm transition-colors ${
                  soundEnabled ? 'bg-card hover:bg-cream text-ink' : 'bg-cream text-ink/60'
                }`}
                title={soundEnabled ? 'Ses Açık (Kapat)' : 'Ses Kapalı (Aç)'}
                aria-label={soundEnabled ? 'Ses Açık' : 'Ses Kapalı'}
                aria-pressed={soundEnabled}
              >
                {soundEnabled ? (
                  <Volume2 className="w-4 h-4" />
                ) : (
                  <VolumeX className="w-4 h-4" />
                )}
              </button>
              {!activePreset.isBreak && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  +{activePreset.xp} XP
                </span>
              )}
            </div>
          </div>

          {/* Presets */}
          <div className="space-y-2">
            <div className="grid grid-cols-3 gap-1.5">
              {FOCUS_PRESETS.map((preset) => {
                const selected = preset.id === presetId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setCustomError('');
                      handleSelectPreset(preset);
                    }}
                    className={`py-2 px-1.5 rounded-xl border-2 text-[11px] sm:text-xs font-bold transition-colors whitespace-nowrap ${
                      selected
                        ? `${preset.bgClass} border-ink shadow-brutal-sm text-ink`
                        : 'bg-cream border-ink/30 text-ink/70 hover:border-ink'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Custom Duration Input (5-120 integer minutes) */}
            <form onSubmit={handleApplyCustomMinutes} className="space-y-1.5">
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="5"
                  max="120"
                  step="1"
                  placeholder="Özel süre (5–120 dk)"
                  value={customMinutes}
                  onChange={(e) => setCustomMinutes(e.target.value)}
                  className="nb-input flex-1 min-w-0 py-1.5 px-2.5 text-xs tabular-nums"
                  aria-label="Özel odak süresi (dakika)"
                />
                <button
                  type="submit"
                  className="nb-btn px-3 py-1.5 bg-sun hover:bg-sun/85 text-xs text-ink shrink-0"
                >
                  Ayarla
                </button>
              </div>
              {customError && (
                <p className="text-[11px] font-bold text-ink bg-coral/40 border border-ink rounded-lg px-2 py-1">
                  {customError}
                </p>
              )}
            </form>
          </div>

          {/* Topic Input */}
          <input
            type="text"
            placeholder="Konu (isteğe bağlı, örn. Web Tasarımı)"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="nb-input w-full text-xs sm:text-sm"
            maxLength={60}
          />

          {/* Countdown Display */}
          <div className="nb-card-sm bg-cream p-5 text-center space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-ink/65">
              {activePreset.label}
              {isRunning ? ' · Sürüyor' : ' · Hazır'}
            </div>
            <div className="font-display text-5xl sm:text-6xl font-bold text-ink tracking-tight tabular-nums">
              {formatTimer(secondsLeft)}
            </div>
            <div className="w-full h-3 rounded-full bg-card border-2 border-ink overflow-hidden">
              <div
                className={activePreset.isBreak ? 'h-full bg-coral' : 'h-full bg-sun'}
                style={{ width: `${timerPercent}%` }}
              />
            </div>
          </div>

          {/* Controls */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleToggleRunning}
              className={`nb-btn py-2.5 px-3 inline-flex items-center justify-center gap-1.5 text-sm text-ink ${
                isRunning ? 'bg-coral' : 'bg-lime hover:bg-lime/85'
              }`}
            >
              {isRunning ? (
                <>
                  <Pause className="w-4 h-4 shrink-0" />
                  <span>Duraklat</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 shrink-0" />
                  <span>Başlat</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleResetTimer}
              className="nb-btn py-2.5 px-3 bg-card hover:bg-cream inline-flex items-center justify-center gap-1.5 text-sm text-ink"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>Sıfırla</span>
            </button>
          </div>

          {/* Recent Focus Sessions */}
          {recentFocusSessions.length > 0 && (
            <div className="pt-2 border-t-2 border-ink/10 space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink/60">
                Son Odak Oturumları
              </div>
              <ul className="space-y-1.5">
                {recentFocusSessions.map((session) => (
                  <li
                    key={session.id}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-cream border border-ink/30 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-ink truncate">
                        {session.topic || session.label}
                      </div>
                      <div className="text-[10px] text-ink/55">
                        {formatActivityTime(session.timestamp)}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-display font-bold text-ink">
                        {session.durationMin} dk
                      </span>
                      {onDeleteFocusSession && (
                        <button
                          type="button"
                          onClick={() => onDeleteFocusSession(session.id)}
                          className="p-1 rounded-lg hover:bg-coral/40 text-ink/60 hover:text-ink shrink-0"
                          aria-label={`${session.topic || session.label} oturumunu sil`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Learning Log */}
        <section className="nb-card p-4 sm:p-5 bg-card lg:col-span-7 h-full flex flex-col gap-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-bold text-ink">Öğrenme Günlüğü</h2>
              <p className="text-xs text-ink/70 font-medium">
                Kitap, ders, yabancı dil, yeni beceri ve araştırma kayıtların.
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-lime border border-ink text-[11px] font-bold text-ink shrink-0">
              <Sparkles className="w-3 h-3 shrink-0" />
              +25 XP
            </span>
          </div>

          <form onSubmit={handleLearningSubmit} className="nb-card-sm p-3.5 bg-cream space-y-3">
            {/* Tags */}
            <div className="flex flex-wrap gap-1.5">
              {LEARNING_TAGS.map((tag) => {
                const Icon = LEARNING_ICON_MAP[tag.icon] || BookOpen;
                const active = logTag === tag.key;
                return (
                  <button
                    key={tag.key}
                    type="button"
                    onClick={() => handleSelectTag(tag)}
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

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
              <input
                type="text"
                placeholder="Başlık (örn. Atomik Alışkanlıklar)"
                value={logTitle}
                onChange={(e) => setLogTitle(e.target.value)}
                className="nb-input w-full sm:col-span-6 text-xs sm:text-sm"
                maxLength={70}
              />
              <input
                type="number"
                min="1"
                max="2000"
                placeholder="Miktar"
                value={logAmount}
                onChange={(e) => setLogAmount(e.target.value)}
                className="nb-input w-full sm:col-span-3 text-xs sm:text-sm"
              />
              <select
                value={logUnit}
                onChange={(e) => setLogUnit(e.target.value)}
                className="nb-input w-full sm:col-span-3 text-xs sm:text-sm"
                aria-label="Birim seç"
              >
                <option value="dk">dk</option>
                <option value="sayfa">sayfa</option>
              </select>
            </div>

            {logError && (
              <p className="text-xs font-bold text-ink bg-coral/40 border border-ink rounded-lg px-2.5 py-1.5">
                {logError}
              </p>
            )}

            <button
              type="submit"
              className="nb-btn w-full sm:w-auto px-5 py-2 bg-sun hover:bg-sun/85 text-sm text-ink"
            >
              Kaydı Ekle (+25 XP)
            </button>
          </form>

          {/* Recent Entries */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-bold text-ink">Son Kayıtlar</h3>
              <span className="text-xs font-bold px-2 py-0.5 rounded-lg bg-cream border border-ink text-ink">
                {recentLearningLogs.length} kayıt
              </span>
            </div>

            {recentLearningLogs.length === 0 ? (
              <div className="py-6 px-4 rounded-xl bg-cream border-2 border-dashed border-ink/25 text-center text-xs sm:text-sm font-medium text-ink/65">
                Henüz öğrenme kaydı yok. Yukarıdaki formdan ilk çalışmanı ekle.
              </div>
            ) : (
              <ul className="divide-y-2 divide-ink/10">
                {recentLearningLogs.map((entry) => {
                  const tagMeta = LEARNING_TAG_MAP[entry.tag] || LEARNING_TAGS[0];
                  const TagIcon = LEARNING_ICON_MAP[tagMeta.icon] || BookOpen;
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
                          <div className="flex items-center gap-2 text-[11px] text-ink/55 font-medium mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 shrink-0" />
                              {formatActivityTime(entry.timestamp)}
                            </span>
                            <span>·</span>
                            <span className="font-bold text-ink/75">
                              {entry.amountValue} {entry.amountUnit}
                            </span>
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteLearningLog(entry.id)}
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
      </div>

      {/* Weekly Learning Chart */}
      <section className="nb-card p-4 sm:p-5 bg-card space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-ink shrink-0" />
            <h2 className="font-display text-lg font-bold text-ink">Haftalık Öğrenme</h2>
          </div>
          <span className="font-display text-xs font-bold px-2.5 py-1 rounded-lg bg-sun/60 border-2 border-ink text-ink">
            Toplam: {weeklyTotalMinutes.toLocaleString('tr-TR')} dk
          </span>
        </div>

        <div className="h-64 w-full min-w-0">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={weeklyChartData}
              margin={{ top: 10, right: 8, left: -12, bottom: 0 }}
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
                content={<KnowledgeChartTooltip />}
                cursor={{ fill: '#B8F36B', fillOpacity: 0.28 }}
              />
              <Bar
                dataKey="minutes"
                fill="#FFD65A"
                stroke="#202020"
                strokeWidth={2}
                radius={[8, 8, 0, 0]}
                isAnimationActive={!reducedMotion}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <p className="text-xs font-medium text-ink/65">
          Son 7 gündeki tamamlanan odak oturumları ve öğrenme günlüğü kayıtlarının toplam dakikası (sayfa kayıtları ~1,5 dk/sayfa olarak hesaplanır).
        </p>
      </section>
    </div>
  );
};

export default KnowledgeView;
