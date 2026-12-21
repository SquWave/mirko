import React, { useState, useEffect, useRef, useCallback } from 'react';
import gsap from 'gsap';
import {
  Flame,
  Trophy,
  Droplets,
  Timer,
  Wallet,
  Zap,
  Check,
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

const POSE_MESSAGES = {
  wealth: 'Finansına sahip çıkıyorsun! Her kayıt birikimini güçlendiriyor.',
  health: 'Harika enerji! Bedenine iyi baktıkça ritmin büyüyor.',
};

const DEFAULT_ACTIVITY_LIMIT = 8;

const HubView = ({
  onNavigate,
  onActionFeedback,
  isBudgetCheckDoneToday = false,
  onCompleteBudgetCheck,
  isWaterGoalReached = false,
  waterGoalMl = 2000,
  onQuickWater,
  focusMinutes = 25,
  isFocusRunning = false,
  onLaunchFocus,
}) => {
  const {
    totalXp,
    levelProgress,
    statProgress,
    streak,
    activities,
    unlockedCount,
    totalBadgeCount,
    nextBadge,
  } = useRpg();

  const [activeReaction, setActiveReaction] = useState(null);
  const [floatingXp, setFloatingXp] = useState(null);
  const [reactionKey, setReactionKey] = useState(0);
  const [showAllActivities, setShowAllActivities] = useState(false);

  const poseTimerRef = useRef(null);
  const xpTimerRef = useRef(null);
  const overallBarRef = useRef(null);
  const statBarRefs = useRef({});
  const reactionIdRef = useRef(0);

  const isLowActivity = streak.current === 0 || activities.length === 0;
  const activeReactionSafe = isLowActivity ? null : activeReaction;
  const floatingXpSafe = isLowActivity ? null : floatingXp;
  const basePose = isLowActivity ? 'tired' : 'idle';
  const currentPose = activeReactionSafe ? activeReactionSafe.pose : basePose;

  // Clear pending reaction timers if data is reset
  useEffect(() => {
    if (isLowActivity) {
      clearTimeout(poseTimerRef.current);
      clearTimeout(xpTimerRef.current);
    }
  }, [isLowActivity]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      clearTimeout(poseTimerRef.current);
      clearTimeout(xpTimerRef.current);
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

  const triggerMascotReaction = useCallback((result, fallbackCategory) => {
    reactionIdRef.current += 1;
    const reactionId = reactionIdRef.current;
    const isCelebration = result.leveledUp || result.unlockedBadges.length > 0;
    const targetPose = isCelebration ? 'levelup' : fallbackCategory;

    const reactionMessage = result.leveledUp
      ? `Tebrikler! Seviye ${formatLevelDative(result.newLevel)} yükseldin!`
      : result.unlockedBadges.length > 0
      ? `Yeni rozet açıldı: ${result.unlockedBadges.map((b) => b.title).join(', ')}!`
      : POSE_MESSAGES[fallbackCategory];

    clearTimeout(poseTimerRef.current);
    clearTimeout(xpTimerRef.current);

    setActiveReaction({ pose: targetPose, message: reactionMessage });
    setReactionKey((prev) => prev + 1);
    setFloatingXp({
      id: reactionId,
      amount: result.activity.xp,
      category: isCelebration ? 'levelup' : fallbackCategory,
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

    if (onActionFeedback) {
      onActionFeedback(result, { showXpToast: false });
    }
  }, [onActionFeedback]);

  const handleBudgetCheckClick = useCallback(() => {
    if (isBudgetCheckDoneToday || !onCompleteBudgetCheck) return;
    const result = onCompleteBudgetCheck();
    if (result) {
      triggerMascotReaction(result, 'wealth');
    }
  }, [isBudgetCheckDoneToday, onCompleteBudgetCheck, triggerMascotReaction]);

  const handleWaterClick = useCallback(() => {
    if (!onQuickWater) return;
    const outcome = onQuickWater(250);
    if (outcome?.result && outcome.xpAwarded) {
      triggerMascotReaction(outcome.result, 'health');
      return;
    }

    // Daily goal reached: still logged water, show gentle reaction without floating +XP
    clearTimeout(poseTimerRef.current);
    clearTimeout(xpTimerRef.current);
    setFloatingXp(null);
    setActiveReaction({
      pose: 'health',
      message: `Su kaydını ekledim. Günlük ${waterGoalMl.toLocaleString('tr-TR')} ml hedefine zaten ulaştın!`,
    });
    setReactionKey((prev) => prev + 1);
    poseTimerRef.current = setTimeout(() => {
      setActiveReaction(null);
    }, 2500);
  }, [onQuickWater, triggerMascotReaction, waterGoalMl]);

  const handleFocusClick = useCallback(() => {
    if (onLaunchFocus) {
      onLaunchFocus();
    } else {
      onNavigate('knowledge');
    }
  }, [onLaunchFocus, onNavigate]);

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

  const todayLabel = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  }).format(new Date());

  return (
    <div className="space-y-6 pb-8">
      {/* Page Title */}
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-tight text-ink">
          {todayLabel}
        </h1>
        <p className="text-sm text-ink/70 font-medium mt-1.5">
          Mirko’nun canlı seviye, seri ve gelişim günlüğü.
        </p>
      </div>

      {/* Hero Row: Dedicated #FFFDF7 Mirko Mascot Stage + Level / Streak / Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-5">
          <MirkoStage
            pose={currentPose}
            message={getMascotMessage()}
            floatingXp={floatingXpSafe}
            reactionKey={reactionKey}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Overall Level Card (tight vertical grouping — zero dead middle space) */}
          <div className="nb-card p-5 bg-sun flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink/75 mb-1">
                  Genel Seviye
                </div>
                <div className="font-display text-4xl sm:text-[2.75rem] font-bold tracking-[-0.03em] leading-none text-ink tabular-nums">
                  Seviye {levelProgress.level}
                </div>
              </div>
              <div className="nb-card-sm px-3.5 py-2 bg-card text-right shrink-0">
                <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink/60">
                  Toplam XP
                </div>
                <div className="font-display text-xl sm:text-2xl font-bold tracking-[-0.03em] leading-tight text-ink tabular-nums">
                  {totalXp.toLocaleString('tr-TR')}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold tracking-[0.06em] uppercase text-ink tabular-nums">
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

          {/* Streak & Badges Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="nb-card p-4 sm:p-5 bg-coral flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink/80">
                  Günlük Seri
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight text-ink tabular-nums mt-0.5">
                  {streak.current} gün
                </div>
                <div className="text-xs font-semibold text-ink/85 tabular-nums mt-0.5">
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
              className="nb-card p-4 sm:p-5 bg-card hover:bg-cream text-left flex items-center justify-between gap-3 transition-colors"
            >
              <div className="min-w-0 flex-1">
                <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink/65">
                  Rozetler
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight text-ink tabular-nums mt-0.5">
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

      {/* Quick Actions — 3 balanced buttons aligned left-to-right with Finans, Sağlık, Bilgi */}
      <div className="nb-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-ink shrink-0" />
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
              Hızlı Aksiyonlar
            </h2>
          </div>
          <span className="text-xs font-medium text-ink/65">
            Her alandan günlük aksiyonunu al ve ritmini koru.
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* 1. Finans — Bütçe Kontrolü (once per day, +25 XP) */}
          <button
            type="button"
            disabled={isBudgetCheckDoneToday}
            onClick={handleBudgetCheckClick}
            className={`px-3 py-2.5 rounded-xl border-2 flex items-center justify-between gap-2 text-ink min-w-0 transition-all ${
              isBudgetCheckDoneToday
                ? 'bg-lime/30 border-ink/45 cursor-default'
                : 'nb-btn bg-card hover:bg-cream/60 hover:-translate-y-0.5'
            }`}
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold min-w-0">
              <span
                className={`w-8 h-8 rounded-lg border-2 flex items-center justify-center shrink-0 ${
                  isBudgetCheckDoneToday
                    ? 'bg-lime/65 border-ink/50'
                    : 'bg-lime border-ink'
                }`}
              >
                {isBudgetCheckDoneToday ? (
                  <Check className="w-4 h-4 text-ink" />
                ) : (
                  <Wallet className="w-4 h-4 text-ink" />
                )}
              </span>
              <span className="whitespace-nowrap">Bütçe Kontrolü</span>
            </span>

            {isBudgetCheckDoneToday ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-lime/55 border border-ink/35 text-[10px] font-bold tracking-[0.04em] uppercase text-ink/80 shrink-0 whitespace-nowrap">
                <span>Bugün</span>
                <Check className="w-3 h-3 shrink-0" />
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-cream/75 border border-ink/25 text-[10px] font-bold tracking-[0.04em] uppercase tabular-nums text-ink/75 shrink-0 whitespace-nowrap">
                +25 XP
              </span>
            )}
          </button>

          {/* 2. Sağlık — +250 ml Su (+20 XP while under 2000 ml daily goal) */}
          <button
            type="button"
            onClick={handleWaterClick}
            className="nb-btn px-3 py-2.5 bg-card hover:bg-cream/60 hover:-translate-y-0.5 flex items-center justify-between gap-2 text-ink transition-all min-w-0"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold min-w-0">
              <span className="w-8 h-8 rounded-lg border-2 border-ink bg-coral flex items-center justify-center shrink-0">
                <Droplets className="w-4 h-4 text-ink" />
              </span>
              <span className="whitespace-nowrap">+250 ml Su</span>
            </span>

            {isWaterGoalReached ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-coral/35 border border-ink/35 text-[10px] font-bold tracking-[0.04em] uppercase text-ink/80 shrink-0 whitespace-nowrap">
                <span>Hedef</span>
                <Check className="w-3 h-3 shrink-0" />
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-cream/75 border border-ink/25 text-[10px] font-bold tracking-[0.04em] uppercase tabular-nums text-ink/75 shrink-0 whitespace-nowrap">
                +20 XP
              </span>
            )}
          </button>

          {/* 3. Bilgi — Odak Başlat (launches/resumes Pomodoro timer, no instant XP) */}
          <button
            type="button"
            onClick={handleFocusClick}
            className="nb-btn px-3 py-2.5 bg-card hover:bg-cream/60 hover:-translate-y-0.5 flex items-center justify-between gap-2 text-ink transition-all min-w-0"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold min-w-0">
              <span className="w-8 h-8 rounded-lg border-2 border-ink bg-sun flex items-center justify-center shrink-0">
                <Timer className="w-4 h-4 text-ink" />
              </span>
              <span className="whitespace-nowrap">Odak Başlat</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sun/45 border border-ink/30 text-[10px] font-bold tracking-[0.04em] uppercase tabular-nums text-ink shrink-0 whitespace-nowrap">
              <span>{isFocusRunning ? 'Sürüyor' : `${focusMinutes} dk`}</span>
              <ArrowRight className="w-3 h-3 shrink-0" />
            </span>
          </button>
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
                    <div className="font-display text-base font-bold tracking-[-0.02em] text-ink">
                      {meta.label}
                    </div>
                    <div className="text-[11px] font-bold tracking-[0.06em] uppercase text-ink/60 tabular-nums">
                      Seviye {progress.level}
                    </div>
                  </div>
                </div>
                <span className="font-display text-base font-bold tracking-[-0.02em] text-ink tabular-nums">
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
                <div className="flex justify-between text-[11px] font-bold tracking-[0.06em] uppercase text-ink/65 tabular-nums">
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
          <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
            Son Aktiviteler
          </h2>
          <span className="text-[11px] font-bold tracking-[0.06em] uppercase tabular-nums px-2.5 py-0.5 rounded-lg bg-cream border-2 border-ink text-ink">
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
                    <span className="font-display text-[11px] font-bold tracking-[0.06em] uppercase tabular-nums px-2.5 py-1 rounded-lg bg-lime/60 border-2 border-ink text-ink shrink-0">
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
    </div>
  );
};

export default HubView;
