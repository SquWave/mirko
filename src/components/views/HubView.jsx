import React, { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import confetti from 'canvas-confetti';
import {
  Flame,
  Trophy,
  Droplets,
  Dumbbell,
  Timer,
  Wallet,
  Sparkles,
  ArrowRight,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { RPG_STAT_KEYS, RPG_STAT_META, formatLevelDative } from '../../rpg/rpgConfig';
import { formatActivityTime } from '../../rpg/rpgDemoData';
import { useRpg } from '../../rpg/RpgContext';
import { getRpgIcon } from '../../rpg/badgeIcons';
import { prefersReducedMotion } from '../../utils/motion';
import MirkoStage from '../hub/MirkoStage';
import CelebrationToast from '../common/CelebrationToast';

const QUICK_ACTIONS = [
  {
    id: 'quick_water',
    category: 'health',
    label: '+250 ml Su',
    title: 'Su İçildi',
    description: '250 ml su kaydı eklendi',
    xp: 20,
    icon: Droplets,
    bgClass: 'bg-coral',
  },
  {
    id: 'quick_workout',
    category: 'health',
    label: 'Egzersiz Ekle',
    title: 'Hızlı Egzersiz',
    description: '20 dakikalık aktif hareket tamamlandı',
    xp: 35,
    icon: Dumbbell,
    bgClass: 'bg-coral/70',
  },
  {
    id: 'quick_focus',
    category: 'knowledge',
    label: 'Odak Başlat',
    title: 'Odak Oturumu',
    description: 'Kısa Pomodoro bloğu tamamlandı',
    xp: 30,
    icon: Timer,
    bgClass: 'bg-sun',
  },
  {
    id: 'quick_finance',
    category: 'wealth',
    label: 'Bütçe Kontrolü',
    title: 'Finans Kontrolü',
    description: 'Günlük harcama özeti gözden geçirildi',
    xp: 25,
    icon: Wallet,
    bgClass: 'bg-lime',
  },
];

const POSE_MESSAGES = {
  wealth: 'Finansına sahip çıkıyorsun! Her kayıt birikimini güçlendiriyor.',
  health: 'Harika enerji! Bedenine iyi baktıkça ritmin büyüyor.',
  knowledge: 'Harika odak! Her çalışma bloğu seni hedefine yaklaştırıyor.',
};

const DEFAULT_ACTIVITY_LIMIT = 8;

const fireCelebrationConfetti = () => {
  if (prefersReducedMotion()) return;
  try {
    confetti({
      particleCount: 75,
      spread: 72,
      origin: { y: 0.62 },
      colors: ['#FFD65A', '#B8F36B', '#FF8B70', '#202020'],
      disableForReducedMotion: true,
    });
  } catch (error) {
    console.error('Confetti error:', error);
  }
};

const HubView = ({ onNavigate }) => {
  const {
    totalXp,
    levelProgress,
    statProgress,
    streak,
    activities,
    unlockedCount,
    totalBadgeCount,
    nextBadge,
    logAction,
  } = useRpg();

  const [activeReaction, setActiveReaction] = useState(null);
  const [floatingXp, setFloatingXp] = useState(null);
  const [reactionKey, setReactionKey] = useState(0);
  const [toast, setToast] = useState(null);
  const [showAllActivities, setShowAllActivities] = useState(false);

  const poseTimerRef = useRef(null);
  const xpTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const overallBarRef = useRef(null);
  const statBarRefs = useRef({});
  const reactionIdRef = useRef(0);

  const isLowActivity = streak.current === 0 || activities.length === 0;
  const activeReactionSafe = isLowActivity ? null : activeReaction;
  const floatingXpSafe = isLowActivity ? null : floatingXp;
  const toastSafe = isLowActivity ? null : toast;
  const basePose = isLowActivity ? 'tired' : 'idle';
  const currentPose = activeReactionSafe ? activeReactionSafe.pose : basePose;

  // Clear pending reaction timers if data is reset
  useEffect(() => {
    if (isLowActivity) {
      clearTimeout(poseTimerRef.current);
      clearTimeout(xpTimerRef.current);
      clearTimeout(toastTimerRef.current);
    }
  }, [isLowActivity]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearTimeout(poseTimerRef.current);
      clearTimeout(xpTimerRef.current);
      clearTimeout(toastTimerRef.current);
    };
  }, []);

  const wealthPct = statProgress.wealth.progressPercent;
  const healthPct = statProgress.health.progressPercent;
  const knowledgePct = statProgress.knowledge.progressPercent;

  // Animate overall and stat progress bars smoothly (skipped under reduced motion)
  useEffect(() => {
    const overallEl = overallBarRef.current;
    if (overallEl) {
      if (prefersReducedMotion()) {
        gsap.set(overallEl, { width: `${levelProgress.progressPercent}%` });
      } else {
        gsap.to(overallEl, {
          width: `${levelProgress.progressPercent}%`,
          duration: 0.45,
          ease: 'power2.out',
        });
      }
    }

    const statPcts = { wealth: wealthPct, health: healthPct, knowledge: knowledgePct };
    RPG_STAT_KEYS.forEach((key) => {
      const barEl = statBarRefs.current[key];
      if (!barEl) return;
      const pct = statPcts[key];
      if (prefersReducedMotion()) {
        gsap.set(barEl, { width: `${pct}%` });
      } else {
        gsap.to(barEl, {
          width: `${pct}%`,
          duration: 0.45,
          ease: 'power2.out',
        });
      }
    });
  }, [levelProgress.progressPercent, wealthPct, healthPct, knowledgePct]);

  const dismissToast = useCallback(() => {
    clearTimeout(toastTimerRef.current);
    setToast(null);
  }, []);

  const handleQuickAction = (action) => {
    const result = logAction({
      category: action.category,
      title: action.title,
      description: action.description,
      xp: action.xp,
      source: 'hub_quick_action',
    });
    if (!result) return;

    reactionIdRef.current += 1;
    const reactionId = reactionIdRef.current;
    const isCelebration = result.leveledUp || result.unlockedBadges.length > 0;
    const targetPose = isCelebration ? 'levelup' : action.category;

    const reactionMessage = result.leveledUp
      ? `Tebrikler! Seviye ${formatLevelDative(result.newLevel)} yükseldin!`
      : result.unlockedBadges.length > 0
      ? `Yeni rozet açıldı: ${result.unlockedBadges.map((b) => b.title).join(', ')}!`
      : POSE_MESSAGES[action.category];

    clearTimeout(poseTimerRef.current);
    clearTimeout(xpTimerRef.current);

    setActiveReaction({ pose: targetPose, message: reactionMessage });
    setReactionKey((prev) => prev + 1);
    setFloatingXp({
      id: reactionId,
      amount: result.activity.xp,
      category: isCelebration ? 'levelup' : action.category,
    });

    // Return smoothly to idle pose after ~2.5s (slightly longer for celebration)
    poseTimerRef.current = setTimeout(
      () => {
        setActiveReaction(null);
      },
      isCelebration ? 3200 : 2500
    );

    xpTimerRef.current = setTimeout(() => {
      setFloatingXp((current) => (current && current.id === reactionId ? null : current));
    }, 1550);

    if (isCelebration) {
      fireCelebrationConfetti();

      const badgeNames = result.unlockedBadges.map((b) => b.title).join(', ');
      const toastTitle = result.leveledUp
        ? `Seviye ${formatLevelDative(result.newLevel)} Ulaştın!`
        : 'Yeni Rozet Kazandın!';
      const toastSubtitle =
        result.leveledUp && badgeNames
          ? `+${result.activity.xp} XP kazandın ve yeni rozet açtın.`
          : result.leveledUp
          ? `${result.activity.title} ile seviye atladın (+${result.activity.xp} XP).`
          : `${result.activity.title} tamamlandı (+${result.activity.xp} XP).`;

      clearTimeout(toastTimerRef.current);
      setToast({
        id: reactionId,
        leveledUp: result.leveledUp,
        title: toastTitle,
        subtitle: toastSubtitle,
        badges: result.unlockedBadges,
      });

      toastTimerRef.current = setTimeout(() => {
        setToast((current) => (current && current.id === reactionId ? null : current));
      }, 5000);
    }
  };

  const getMascotMessage = () => {
    if (activeReactionSafe?.message) return activeReactionSafe.message;
    if (isLowActivity) {
      return 'Bugün henüz hareket yok. Küçük bir adımla birlikte başlayalım!';
    }
    if (levelProgress.xpRemaining <= 30) {
      return `Seviye ${formatLevelDative(levelProgress.level + 1)} sadece ${levelProgress.xpRemaining} XP kaldı!`;
    }
    if (streak.current >= 6) {
      return `${streak.current} günlük serin harika gidiyor. Bugünkü aksiyonunla tempoyu koru!`;
    }
    return 'Bugünkü küçük adımlarını kaydet, birlikte seviye atlayalım!';
  };

  const hasMoreActivities = activities.length > DEFAULT_ACTIVITY_LIMIT;
  const isExpanded = showAllActivities && hasMoreActivities;
  const visibleActivities = isExpanded
    ? activities
    : activities.slice(0, DEFAULT_ACTIVITY_LIMIT);
  const activityCountLabel =
    activities.length === 0
      ? '0 kayıt'
      : hasMoreActivities && !isExpanded
      ? `Son ${visibleActivities.length} / ${activities.length} kayıt`
      : `${activities.length} kayıt`;

  return (
    <div className="space-y-6 pb-8">
      {/* Page Title */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-lg bg-sun border-2 border-ink mb-1.5">
            Günlük Merkez
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink">
            Bugün
          </h1>
          <p className="text-sm text-ink/70 font-medium mt-0.5">
            Mirko’nun canlı seviye, seri ve gelişim günlüğü.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('wealth')}
          className="nb-btn inline-flex items-center justify-center gap-2 px-4 py-2 bg-card hover:bg-lime text-sm text-ink self-start sm:self-auto"
        >
          <span>Finansa Git</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Hero Row: Dedicated #FFFDF7 Mirko Mascot Stage + Level / Streak / Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5">
          <MirkoStage
            pose={currentPose}
            message={getMascotMessage()}
            floatingXp={floatingXpSafe}
            reactionKey={reactionKey}
            level={levelProgress.level}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4 justify-between">
          {/* Overall Level Card */}
          <div className="nb-card p-5 bg-sun flex-1 flex flex-col justify-between gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-ink/75 mb-1">
                  Genel Seviye
                </div>
                <div className="font-display text-3xl sm:text-4xl font-bold text-ink tracking-tight">
                  Seviye {levelProgress.level}
                </div>
              </div>
              <div className="nb-card-sm px-3 py-1.5 bg-card text-right shrink-0">
                <div className="text-[11px] font-bold uppercase text-ink/60">Toplam XP</div>
                <div className="font-display text-lg font-bold text-ink">
                  {totalXp.toLocaleString('tr-TR')}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1 text-xs font-bold text-ink">
                <span>
                  {levelProgress.currentLevelXp} / {levelProgress.xpForNextLevel} XP
                </span>
                <span>
                  Seviye {formatLevelDative(levelProgress.level + 1)} {levelProgress.xpRemaining} XP kaldı
                </span>
              </div>
              <div className="w-full h-4 rounded-full bg-card border-2 border-ink overflow-hidden">
                <div
                  ref={overallBarRef}
                  className="h-full bg-ink"
                  style={{ width: `${levelProgress.progressPercent}%` }}
                />
              </div>
            </div>
          </div>

          {/* Streak & Badges Cards (stacked on narrow phones so text never truncates prematurely) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="nb-card p-4 bg-coral flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink/80">
                  Günlük Seri
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold text-ink">
                  {streak.current} gün
                </div>
                <div className="text-xs font-semibold text-ink/85">
                  En iyi: {streak.best} gün
                </div>
              </div>
              <div className="w-11 h-11 rounded-xl bg-card border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                <Flame className="w-6 h-6 text-ink" />
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('profile')}
              className="nb-card p-4 bg-card hover:bg-cream text-left flex items-center justify-between gap-3 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold uppercase tracking-wider text-ink/65">
                  Rozetler
                </div>
                <div className="font-display text-2xl font-bold text-ink">
                  {unlockedCount} / {totalBadgeCount}
                </div>
                {nextBadge && (
                  <div className="text-xs font-semibold text-ink/75 leading-snug break-words mt-0.5">
                    Sıradaki: {nextBadge.title}
                  </div>
                )}
              </div>
              <div className="w-11 h-11 rounded-xl bg-sun border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-ink" />
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="nb-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-ink" />
            <h2 className="font-display text-lg font-bold text-ink">Hızlı Aksiyonlar</h2>
          </div>
          <span className="text-xs font-medium text-ink/65">
            Tek dokunuşla Mirko’yu harekete geçir ve XP kazan.
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                type="button"
                onClick={() => handleQuickAction(action)}
                className={`nb-btn px-3.5 py-3 ${action.bgClass} hover:opacity-90 flex items-center justify-between gap-2 text-ink`}
              >
                <span className="inline-flex items-center gap-2 text-sm font-bold min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{action.label}</span>
                </span>
                <span className="px-2 py-0.5 rounded-lg bg-card border-2 border-ink text-[11px] font-bold shrink-0">
                  +{action.xp} XP
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Three Core Stat Bars */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {RPG_STAT_KEYS.map((key) => {
          const meta = RPG_STAT_META[key];
          const progress = statProgress[key];
          const Icon = getRpgIcon(meta.icon);
          return (
            <button
              key={key}
              type="button"
              onClick={() => onNavigate(key)}
              className="nb-card p-4 bg-card hover:bg-cream text-left space-y-3 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-9 h-9 rounded-xl border-2 border-ink shadow-brutal-sm flex items-center justify-center ${meta.colorClass}`}
                  >
                    <Icon className="w-4 h-4 text-ink" />
                  </div>
                  <div>
                    <div className="font-display text-base font-bold text-ink">{meta.label}</div>
                    <div className="text-[11px] font-semibold text-ink/65">
                      Seviye {progress.level}
                    </div>
                  </div>
                </div>
                <span className="font-display text-sm font-bold text-ink">
                  {progress.xp} XP
                </span>
              </div>

              <div className="space-y-1">
                <div className="w-full h-3 rounded-full bg-cream border-2 border-ink overflow-hidden">
                  <div
                    ref={(el) => {
                      statBarRefs.current[key] = el;
                    }}
                    className={`h-full ${meta.colorClass}`}
                    style={{ width: `${progress.progressPercent}%` }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-semibold text-ink/65">
                  <span>
                    {progress.currentLevelXp} / {progress.xpForNextLevel} XP
                  </span>
                  <span>%{progress.progressPercent}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Recent Activity Feed */}
      <div className="nb-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-ink">Son Aktiviteler</h2>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-cream border-2 border-ink text-ink">
            {activityCountLabel}
          </span>
        </div>

        {activities.length === 0 ? (
          <div className="py-8 text-center space-y-1">
            <p className="font-display text-base font-bold text-ink">
              Henüz aktivite kaydı yok
            </p>
            <p className="text-sm text-ink/65">
              Yukarıdaki hızlı aksiyonlarla ilk XP kaydını oluşturabilir veya demo verilerini yükleyebilirsin.
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y-2 divide-ink/10">
              {visibleActivities.map((activity) => {
                const meta = RPG_STAT_META[activity.category] || RPG_STAT_META.wealth;
                const Icon = getRpgIcon(meta.icon);
                return (
                  <li
                    key={activity.id}
                    className="py-3 first:pt-1 last:pb-1 flex items-start sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-xl border-2 border-ink flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${meta.colorClass}`}
                      >
                        <Icon className="w-4 h-4 text-ink" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-display text-sm font-bold text-ink">
                            {activity.title}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-cream border border-ink/40 text-ink/80">
                            {meta.label}
                          </span>
                        </div>
                        {activity.description && (
                          <p className="text-xs text-ink/70 font-medium mt-0.5 break-words">
                            {activity.description}
                          </p>
                        )}
                        <div className="flex items-center gap-1 text-[11px] font-medium text-ink/55 mt-1">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{formatActivityTime(activity.timestamp)}</span>
                        </div>
                      </div>
                    </div>
                    <span className="font-display text-xs font-bold px-2.5 py-1 rounded-lg bg-lime/60 border-2 border-ink text-ink shrink-0">
                      +{activity.xp} XP
                    </span>
                  </li>
                );
              })}
            </ul>

            {hasMoreActivities && (
              <div className="pt-2 border-t-2 border-ink/10 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllActivities((prev) => !prev)}
                  className="nb-btn inline-flex items-center gap-1.5 px-4 py-1.5 bg-cream hover:bg-sun text-xs text-ink"
                >
                  {isExpanded ? (
                    <>
                      <ChevronUp className="w-4 h-4" />
                      <span>Daha Az Göster</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>Tümünü Göster ({activities.length})</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Neo-brutalist Toast Notification for Level Up & Badge Unlocks */}
      <CelebrationToast toast={toastSafe} onClose={dismissToast} />
    </div>
  );
};

export default HubView;
