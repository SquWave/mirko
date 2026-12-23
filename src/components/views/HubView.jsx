import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import gsap from 'gsap';
import {
  Flame,
  Trophy,
  Droplets,
  Timer,
  Wallet,
  Zap,
  Check,
  AlertTriangle,
  ArrowRight,
  Clock,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { RPG_STAT_KEYS, RPG_STAT_META, formatLevelDative } from '../../rpg/rpgConfig';
import { useRpg } from '../../rpg/RpgContext';
import { getRpgIcon } from '../../rpg/badgeIcons';
import { prefersReducedMotion } from '../../utils/motion';
import { fireEasterEggConfetti } from '../../utils/celebration';
import { playEasterEggChime } from '../../utils/sound';
import { useLanguage } from '../../i18n/LanguageContext';
import {
  formatPercentLocalized,
  formatActivityTimeLocalized,
  resolveActivityDisplay,
  formatLevelRemainingText,
} from '../../i18n/formatters';
import MirkoStage from '../hub/MirkoStage';

const DEFAULT_ACTIVITY_LIMIT = 8;

const HubView = ({
  onNavigate,
  onActionFeedback,
  isBudgetCheckDoneToday = false,
  onCompleteBudgetCheck,
  isWaterGoalReached = false,
  waterGoalMl = 2000,
  todayWaterMl = 0,
  onQuickWater,
  focusMinutes = 25,
  isFocusRunning = false,
  onLaunchFocus,
}) => {
  const { lang, locale, t } = useLanguage();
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

  // Store reaction descriptor (key + params) so toggling TR/EN updates even an active speech bubble live
  const [activeReaction, setActiveReaction] = useState(null);
  const [chatter, setChatter] = useState(null);
  const [tapKey, setTapKey] = useState(0);
  const [floatingXp, setFloatingXp] = useState(null);
  const [reactionKey, setReactionKey] = useState(0);
  const [showAllActivities, setShowAllActivities] = useState(false);

  const poseTimerRef = useRef(null);
  const chatterTimerRef = useRef(null);
  const chatterIndexRef = useRef(-1);
  const clickTimestampsRef = useRef([]);
  const xpTimerRef = useRef(null);
  const overallBarRef = useRef(null);
  const statBarRefs = useRef({});
  const reactionIdRef = useRef(0);

  const isLowActivity = streak.current === 0 || activities.length === 0;
  const activeReactionSafe = isLowActivity ? null : activeReaction;
  const floatingXpSafe = isLowActivity ? null : floatingXp;
  const basePose = isLowActivity ? 'tired' : 'idle';
  const currentPose = activeReactionSafe ? activeReactionSafe.pose : basePose;

  useEffect(() => {
    if (isLowActivity) {
      clearTimeout(poseTimerRef.current);
      clearTimeout(xpTimerRef.current);
    }
  }, [isLowActivity]);

  useEffect(() => {
    return () => {
      clearTimeout(poseTimerRef.current);
      clearTimeout(chatterTimerRef.current);
      clearTimeout(xpTimerRef.current);
    };
  }, []);

  const wealthPct = statProgress.wealth.progressPercent;
  const healthPct = statProgress.health.progressPercent;
  const knowledgePct = statProgress.knowledge.progressPercent;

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

  const triggerMascotReaction = useCallback(
    (result, fallbackCategory) => {
      reactionIdRef.current += 1;
      const reactionId = reactionIdRef.current;
      const isCelebration = result.leveledUp || result.unlockedBadges.length > 0;
      const targetPose = isCelebration ? 'levelup' : fallbackCategory;

      const reaction = result.leveledUp
        ? { kind: 'levelup', level: result.newLevel }
        : result.unlockedBadges.length > 0
        ? { kind: 'badge', badgeIds: result.unlockedBadges.map((b) => b.id) }
        : { kind: 'stat', category: fallbackCategory };

      clearTimeout(poseTimerRef.current);
      clearTimeout(chatterTimerRef.current);
      clearTimeout(xpTimerRef.current);

      setChatter(null);
      setActiveReaction({ pose: targetPose, reaction });
      setReactionKey((prev) => prev + 1);
      setFloatingXp({
        id: reactionId,
        amount: result.activity.xp,
        category: isCelebration ? 'levelup' : fallbackCategory,
      });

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
    },
    [onActionFeedback]
  );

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

    clearTimeout(poseTimerRef.current);
    clearTimeout(chatterTimerRef.current);
    clearTimeout(xpTimerRef.current);
    setChatter(null);
    setFloatingXp(null);
    setActiveReaction({
      pose: 'health',
      reaction: { kind: outcome?.limitReached ? 'water_limit_reached' : 'water_goal_done' },
    });
    setReactionKey((prev) => prev + 1);
    poseTimerRef.current = setTimeout(() => {
      setActiveReaction(null);
    }, 2500);
  }, [onQuickWater, triggerMascotReaction]);

  const handleFocusClick = useCallback(() => {
    if (onLaunchFocus) {
      onLaunchFocus();
    } else {
      onNavigate('knowledge');
    }
  }, [onLaunchFocus, onNavigate]);

  const currentStreak = streak.current;

  const chatterPool = useMemo(() => {
    const pool = [];

    const localHour = new Date().getHours();
    if (localHour >= 0 && localHour <= 4) {
      pool.push({ kind: 'lateNight' });
    }

    if (levelProgress.xpRemaining > 0) {
      pool.push({
        kind: 'nextLevel',
        nextLevel: levelProgress.level + 1,
        xp: levelProgress.xpRemaining,
      });
    }

    const remainingWater = Math.max(0, waterGoalMl - todayWaterMl);
    if (remainingWater > 0) {
      pool.push({ kind: 'waterRemaining', remaining: remainingWater });
    } else {
      pool.push({ kind: 'waterDone' });
    }

    if (currentStreak >= 3) {
      pool.push({ kind: 'streakHigh', streak: currentStreak });
    } else if (currentStreak === 0) {
      pool.push({ kind: 'streakZero' });
    }

    const sortedStats = [...RPG_STAT_KEYS].sort(
      (a, b) => statProgress[b].xp - statProgress[a].xp
    );
    const topKey = sortedStats[0];
    const lowestKey = sortedStats[sortedStats.length - 1];
    if (statProgress[topKey].xp - statProgress[lowestKey].xp >= 40) {
      pool.push({ kind: 'balanceGap', topKey, lowestKey });
    }

    if (nextBadge) {
      pool.push({
        kind: 'badgeProgress',
        unlocked: unlockedCount,
        total: totalBadgeCount,
        nextBadgeId: nextBadge.id,
      });
    }

    pool.push({ kind: 'personality1' });
    pool.push({ kind: 'personality2' });
    pool.push({ kind: 'personality3' });

    return pool;
  }, [
    levelProgress.level,
    levelProgress.xpRemaining,
    waterGoalMl,
    todayWaterMl,
    currentStreak,
    statProgress,
    nextBadge,
    unlockedCount,
    totalBadgeCount,
  ]);

  const handleMirkoTap = useCallback(() => {
    // Do not override an active XP / celebration pose reaction
    if (activeReactionSafe) return;

    const now = Date.now();
    const recentClicks = clickTimestampsRef.current.filter((ts) => now - ts <= 4000);
    recentClicks.push(now);
    clickTimestampsRef.current = recentClicks;

    // Secret Easter Egg #1: 7 quick clicks within 4 seconds tickles Mirko (0 XP)
    if (recentClicks.length >= 7) {
      clickTimestampsRef.current = [];
      clearTimeout(poseTimerRef.current);
      clearTimeout(chatterTimerRef.current);
      clearTimeout(xpTimerRef.current);

      setChatter(null);
      setFloatingXp(null);
      setActiveReaction({
        pose: 'levelup',
        reaction: { kind: 'tickle' },
      });
      setReactionKey((prev) => prev + 1);

      fireEasterEggConfetti();
      playEasterEggChime();

      poseTimerRef.current = setTimeout(() => {
        setActiveReaction(null);
      }, 2500);
      return;
    }

    if (chatterPool.length === 0) return;

    const nextIndex = (chatterIndexRef.current + 1) % chatterPool.length;
    chatterIndexRef.current = nextIndex;

    clearTimeout(chatterTimerRef.current);
    setChatter(chatterPool[nextIndex]);
    setTapKey((prev) => prev + 1);

    chatterTimerRef.current = setTimeout(() => {
      setChatter(null);
    }, 6000);
  }, [activeReactionSafe, chatterPool]);

  const getMascotMessage = () => {
    if (activeReactionSafe?.reaction) {
      const r = activeReactionSafe.reaction;
      if (r.kind === 'levelup') {
        return lang === 'tr'
          ? t('mirko.messages.leveledUp', { levelDative: formatLevelDative(r.level) })
          : t('mirko.messages.leveledUp', { level: r.level });
      }
      if (r.kind === 'badge') {
        const names = r.badgeIds.map((id) => t(`badges.${id}.title`)).join(', ');
        return t('mirko.messages.badgeUnlocked', { badges: names });
      }
      if (r.kind === 'water_goal_done') {
        return t('mirko.messages.healthGoalDone', { goal: waterGoalMl.toLocaleString(locale) });
      }
      if (r.kind === 'water_limit_reached') {
        return t('mirko.messages.healthLimitReached', {
          max: (waterGoalMl * 2).toLocaleString(locale),
        });
      }
      if (r.kind === 'tickle') {
        return t('mirko.chatter.tickle');
      }
      return t(`mirko.messages.${r.category}`);
    }

    if (chatter) {
      if (chatter.kind === 'nextLevel') {
        return lang === 'tr'
          ? t('mirko.chatter.nextLevel', {
              targetDative: formatLevelDative(chatter.nextLevel),
              xp: chatter.xp,
            })
          : t('mirko.chatter.nextLevel', {
              level: chatter.nextLevel,
              xp: chatter.xp,
            });
      }
      if (chatter.kind === 'waterRemaining') {
        return t('mirko.chatter.waterRemaining', {
          remaining: chatter.remaining.toLocaleString(locale),
        });
      }
      if (chatter.kind === 'streakHigh') {
        return t('mirko.chatter.streakHigh', { streak: chatter.streak });
      }
      if (chatter.kind === 'balanceGap') {
        return t('mirko.chatter.balanceGap', {
          topStat: t(`stats.${chatter.topKey}`),
          lowestStat: t(`stats.${chatter.lowestKey}`),
        });
      }
      if (chatter.kind === 'badgeProgress') {
        return t('mirko.chatter.badgeProgress', {
          unlocked: chatter.unlocked,
          total: chatter.total,
          nextBadge: t(`badges.${chatter.nextBadgeId}.title`),
        });
      }
      return t(`mirko.chatter.${chatter.kind}`);
    }

    if (isLowActivity) {
      return t('mirko.messages.lowActivity');
    }
    if (levelProgress.xpRemaining <= 30) {
      const nextLevel = levelProgress.level + 1;
      return lang === 'tr'
        ? t('mirko.messages.nearLevelUp', {
            targetDative: formatLevelDative(nextLevel),
            xp: levelProgress.xpRemaining,
          })
        : t('mirko.messages.nearLevelUp', {
            level: nextLevel,
            xp: levelProgress.xpRemaining,
          });
    }
    if (streak.current >= 6) {
      return t('mirko.messages.streakHigh', { streak: streak.current });
    }
    return t('mirko.messages.default');
  };

  const hasMoreActivities = activities.length > DEFAULT_ACTIVITY_LIMIT;
  const isExpanded = showAllActivities && hasMoreActivities;
  const visibleActivities = isExpanded
    ? activities
    : activities.slice(0, DEFAULT_ACTIVITY_LIMIT);
  const activityCountLabel =
    activities.length === 0
      ? t('hub.recentActivities.emptyCount')
      : hasMoreActivities && !isExpanded
      ? t('hub.recentActivities.partialCount', {
          visible: visibleActivities.length,
          total: activities.length,
        })
      : t('hub.recentActivities.totalCount', { total: activities.length });

  const todayLabel = new Intl.DateTimeFormat(locale, {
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
          {t('hub.subtitle')}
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
            tapKey={tapKey}
            onInteract={handleMirkoTap}
          />
        </div>

        <div className="lg:col-span-7 flex flex-col gap-4">
          {/* Overall Level Card */}
          <div className="nb-card p-5 bg-sun flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink/75 mb-1">
                  {t('hub.overallLevel')}
                </div>
                <div className="font-display text-4xl sm:text-[2.75rem] font-bold tracking-[-0.03em] leading-none text-ink tabular-nums">
                  {t('hub.levelValue', { level: levelProgress.level })}
                </div>
              </div>
              <div className="nb-card-sm px-3.5 py-2 bg-card text-right shrink-0">
                <div className="text-[11px] font-bold tracking-[0.08em] uppercase text-ink/60">
                  {t('hub.totalXp')}
                </div>
                <div className="font-display text-xl sm:text-2xl font-bold tracking-[-0.03em] leading-tight text-ink tabular-nums">
                  {totalXp.toLocaleString(locale)}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-1 text-[11px] font-bold tracking-[0.06em] uppercase text-ink tabular-nums">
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
                  {t('hub.dailyStreak')}
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight text-ink tabular-nums mt-0.5">
                  {t('hub.streakDays', { count: streak.current })}
                </div>
                <div className="text-xs font-semibold text-ink/85 tabular-nums mt-0.5">
                  {t('hub.bestStreak', { count: streak.best })}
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
                  {t('hub.badges')}
                </div>
                <div className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight text-ink tabular-nums mt-0.5">
                  {unlockedCount} / {totalBadgeCount}
                </div>
                {nextBadge && (
                  <div className="text-xs font-semibold text-ink/75 leading-snug break-words mt-0.5">
                    {t('hub.nextBadge', { title: t(`badges.${nextBadge.id}.title`) })}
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

      {/* Quick Actions — 3 balanced buttons aligned left-to-right with Finans/Wealth, Sağlık/Health, Bilgi/Knowledge */}
      <div className="nb-card p-4 sm:p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-ink shrink-0" />
            <h2 className="font-display text-lg font-bold tracking-[-0.02em] text-ink">
              {t('hub.quickActions.title')}
            </h2>
          </div>
          <span className="text-xs font-medium text-ink/65">
            {t('hub.quickActions.subtitle')}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* 1. Wealth — Budget Check (once per day, +25 XP) */}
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
              <span className="whitespace-nowrap">{t('hub.quickActions.budgetCheck')}</span>
            </span>

            {isBudgetCheckDoneToday ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-lime/55 border border-ink/35 text-[10px] font-bold tracking-[0.04em] uppercase text-ink/80 shrink-0 whitespace-nowrap">
                <span>{t('hub.quickActions.doneToday')}</span>
                <Check className="w-3 h-3 shrink-0" />
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-cream/75 border border-ink/25 text-[10px] font-bold tracking-[0.04em] uppercase tabular-nums text-ink/75 shrink-0 whitespace-nowrap">
                +25 XP
              </span>
            )}
          </button>

          {/* 2. Health — +250 ml Water (+20 XP while under daily goal) */}
          <button
            type="button"
            onClick={handleWaterClick}
            className="nb-btn px-3 py-2.5 bg-card hover:bg-cream/60 hover:-translate-y-0.5 flex items-center justify-between gap-2 text-ink transition-all min-w-0"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold min-w-0">
              <span className="w-8 h-8 rounded-lg border-2 border-ink bg-coral flex items-center justify-center shrink-0">
                <Droplets className="w-4 h-4 text-ink" />
              </span>
              <span className="whitespace-nowrap">{t('hub.quickActions.addWater')}</span>
            </span>

            {todayWaterMl >= waterGoalMl * 2 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-coral/55 border border-ink/50 text-[10px] font-bold tracking-[0.04em] uppercase text-ink shrink-0 whitespace-nowrap">
                <span>{t('hub.quickActions.limitReached')}</span>
                <AlertTriangle className="w-3 h-3 shrink-0" />
              </span>
            ) : isWaterGoalReached ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-coral/35 border border-ink/35 text-[10px] font-bold tracking-[0.04em] uppercase text-ink/80 shrink-0 whitespace-nowrap">
                <span>{t('hub.quickActions.goalReached')}</span>
                <Check className="w-3 h-3 shrink-0" />
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-cream/75 border border-ink/25 text-[10px] font-bold tracking-[0.04em] uppercase tabular-nums text-ink/75 shrink-0 whitespace-nowrap">
                +20 XP
              </span>
            )}
          </button>

          {/* 3. Knowledge — Start Focus (launches/resumes Pomodoro timer, no instant XP) */}
          <button
            type="button"
            onClick={handleFocusClick}
            className="nb-btn px-3 py-2.5 bg-card hover:bg-cream/60 hover:-translate-y-0.5 flex items-center justify-between gap-2 text-ink transition-all min-w-0"
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold min-w-0">
              <span className="w-8 h-8 rounded-lg border-2 border-ink bg-sun flex items-center justify-center shrink-0">
                <Timer className="w-4 h-4 text-ink" />
              </span>
              <span className="whitespace-nowrap">{t('hub.quickActions.startFocus')}</span>
            </span>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sun/45 border border-ink/30 text-[10px] font-bold tracking-[0.04em] uppercase tabular-nums text-ink shrink-0 whitespace-nowrap">
              <span>
                {isFocusRunning
                  ? t('hub.quickActions.focusRunning')
                  : t('hub.quickActions.focusDuration', { minutes: focusMinutes })}
              </span>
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
                      {t(`stats.${key}`)}
                    </div>
                    <div className="text-[11px] font-bold tracking-[0.06em] uppercase text-ink/60 tabular-nums">
                      {t('hub.levelValue', { level: progress.level })}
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
                    {t('hub.xpProgress', {
                      current: progress.currentLevelXp,
                      target: progress.xpForNextLevel,
                    })}
                  </span>
                  <span>{formatPercentLocalized(progress.progressPercent, lang)}</span>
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
            {t('hub.recentActivities.title')}
          </h2>
          <span className="text-[11px] font-bold tracking-[0.06em] uppercase tabular-nums px-2.5 py-0.5 rounded-lg bg-cream border-2 border-ink text-ink">
            {activityCountLabel}
          </span>
        </div>

        {activities.length === 0 ? (
          <div className="py-8 text-center space-y-1">
            <p className="font-display text-base font-bold text-ink">
              {t('hub.recentActivities.emptyTitle')}
            </p>
            <p className="text-sm text-ink/65">
              {t('hub.recentActivities.emptyDescription')}
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y-2 divide-ink/10">
              {visibleActivities.map((activity) => {
                const meta = RPG_STAT_META[activity.category] || RPG_STAT_META.wealth;
                const Icon = getRpgIcon(meta.icon);
                const localized = resolveActivityDisplay(activity, t, locale);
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
                            {localized.title}
                          </span>
                          <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded-md bg-cream border border-ink/40 text-ink/80">
                            {t(`stats.${activity.category}`)}
                          </span>
                        </div>
                        {localized.description && (
                          <p className="text-xs text-ink/70 font-medium mt-0.5 break-words">
                            {localized.description}
                          </p>
                        )}
                        <div className="flex items-center gap-1 text-[11px] font-medium text-ink/55 mt-1">
                          <Clock className="w-3 h-3 shrink-0" />
                          <span>{formatActivityTimeLocalized(activity.timestamp, locale, t)}</span>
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
                      <span>{t('actions.showLess')}</span>
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-4 h-4" />
                      <span>{t('actions.showAll', { count: activities.length })}</span>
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
