import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import {
  RPG_STAT_KEYS,
  BADGE_DEFINITIONS,
  MAX_ACTIVITY_HISTORY,
  getOverallLevelProgress,
  getStatLevelProgress,
} from './rpgConfig';
import {
  toLocalDateKey,
  calculateCurrentStreak,
  calculateBestStreak,
  buildBadgeEvaluationContext,
  evaluateBadges,
  createDemoRpgState,
  createEmptyRpgState,
} from './rpgDemoData';
import { loadOrSeedRpgState, persistRpgState } from './rpgStorage';

const RpgContext = createContext(null);

const createActivityId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `act_${crypto.randomUUID()}`;
  }
  return `act_${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
};

const STAT_XP_FIELD = {
  wealth: 'wealthXp',
  health: 'healthXp',
  knowledge: 'knowledgeXp',
};

export const RpgProvider = ({ children }) => {
  const [state, setState] = useState(() => loadOrSeedRpgState().state);
  const [lastActionResult, setLastActionResult] = useState(null);
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
    persistRpgState(state);
  }, [state]);

  /**
   * Record a new RPG action, grant XP, update streak, and evaluate badges.
   * @param {{
   *   category: import('./rpgConfig').RpgStatKey,
   *   title: string,
   *   description?: string,
   *   xp: number,
   *   source?: string,
   *   sourceId?: string | number,
   *   demoKey?: string,
   *   demoParams?: Record<string, string | number>,
   *   timestamp?: string,
   * }} payload
   * @returns {import('./rpgConfig').RpgActionResult | null}
   */
  const logAction = useCallback((payload) => {
    const category = RPG_STAT_KEYS.includes(payload?.category) ? payload.category : null;
    const xp = Math.max(0, Math.round(Number(payload?.xp) || 0));
    if (!category || xp <= 0) return null;

    const current = stateRef.current;
    const timestamp = payload.timestamp || new Date().toISOString();
    const actionDateKey = toLocalDateKey(timestamp);
    const todayKey = toLocalDateKey();

    const prevTotalXp =
      current.stats.wealthXp + current.stats.healthXp + current.stats.knowledgeXp;
    const previousLevel = getOverallLevelProgress(prevTotalXp).level;
    const previousStreak = current.streak.current;

    const statField = STAT_XP_FIELD[category];
    const nextStats = {
      ...current.stats,
      [statField]: current.stats[statField] + xp,
    };

    const nextActiveDates = Array.from(
      new Set([...current.streak.activeDates, actionDateKey])
    ).sort();
    const newCurrentStreak = calculateCurrentStreak(nextActiveDates, todayKey);
    const newBestStreak = Math.max(
      current.streak.best,
      calculateBestStreak(nextActiveDates),
      newCurrentStreak
    );

    const nextStreak = {
      current: newCurrentStreak,
      best: newBestStreak,
      lastActiveDate:
        !current.streak.lastActiveDate || actionDateKey > current.streak.lastActiveDate
          ? actionDateKey
          : current.streak.lastActiveDate,
      activeDates: nextActiveDates,
    };

    /** @type {import('./rpgConfig').RpgActivity} */
    const activity = {
      id: createActivityId(),
      category,
      title: String(payload.title || 'Aktivite').trim(),
      description: String(payload.description || '').trim(),
      xp,
      timestamp,
      source: payload.source || 'manual',
      ...(payload.sourceId !== undefined && payload.sourceId !== null
        ? { sourceId: String(payload.sourceId) }
        : {}),
      ...(payload.demoKey ? { demoKey: payload.demoKey } : {}),
      ...(payload.demoParams ? { demoParams: payload.demoParams } : {}),
    };

    const nextActivities = [activity, ...current.activities].slice(0, MAX_ACTIVITY_HISTORY);
    const evaluationContext = buildBadgeEvaluationContext({
      stats: nextStats,
      streak: nextStreak,
      activities: nextActivities,
    });
    const { badges: nextBadges, newlyUnlocked } = evaluateBadges(
      evaluationContext,
      current.badges,
      timestamp
    );

    const nextState = {
      stats: nextStats,
      streak: nextStreak,
      activities: nextActivities,
      badges: nextBadges,
      meta: {
        ...current.meta,
        seeded: true,
        lastActionAt: timestamp,
      },
    };

    stateRef.current = nextState;
    setState(nextState);

    const newTotalXp = nextStats.wealthXp + nextStats.healthXp + nextStats.knowledgeXp;
    const newLevel = getOverallLevelProgress(newTotalXp).level;

    /** @type {import('./rpgConfig').RpgActionResult} */
    const result = {
      activity,
      previousLevel,
      newLevel,
      leveledUp: newLevel > previousLevel,
      previousStreak,
      newStreak: newCurrentStreak,
      unlockedBadges: newlyUnlocked,
    };

    setLastActionResult(result);
    return result;
  }, []);

  /**
   * Remove all activity entries linked to a deleted source record and subtract their XP safely (>= 0).
   * Keeps already-unlocked badges intact.
   * @param {string | number} sourceId
   * @returns {{ removedCount: number, xpRemoved: number }}
   */
  const removeActivityBySourceId = useCallback((sourceId) => {
    if (sourceId === undefined || sourceId === null || sourceId === '') {
      return { removedCount: 0, xpRemoved: 0 };
    }
    const targetId = String(sourceId);
    const current = stateRef.current;
    const matched = current.activities.filter(
      (activity) =>
        activity.sourceId !== undefined &&
        activity.sourceId !== null &&
        String(activity.sourceId) === targetId
    );

    if (matched.length === 0) {
      return { removedCount: 0, xpRemoved: 0 };
    }

    const deduction = { wealthXp: 0, healthXp: 0, knowledgeXp: 0 };
    let totalRemovedXp = 0;

    for (const item of matched) {
      const statField = STAT_XP_FIELD[item.category];
      const itemXp = Math.max(0, Math.round(Number(item.xp) || 0));
      if (statField && itemXp > 0) {
        deduction[statField] += itemXp;
        totalRemovedXp += itemXp;
      }
    }

    const nextStats = {
      wealthXp: Math.max(0, current.stats.wealthXp - deduction.wealthXp),
      healthXp: Math.max(0, current.stats.healthXp - deduction.healthXp),
      knowledgeXp: Math.max(0, current.stats.knowledgeXp - deduction.knowledgeXp),
    };

    const nextActivities = current.activities.filter(
      (activity) =>
        !(
          activity.sourceId !== undefined &&
          activity.sourceId !== null &&
          String(activity.sourceId) === targetId
        )
    );

    const nextState = {
      ...current,
      stats: nextStats,
      activities: nextActivities,
      meta: {
        ...current.meta,
        lastActionAt: nextActivities[0]?.timestamp || null,
      },
    };

    stateRef.current = nextState;
    setState(nextState);
    return { removedCount: matched.length, xpRemoved: totalRemovedXp };
  }, []);

  const clearLastActionResult = useCallback(() => {
    setLastActionResult(null);
  }, []);

  const loadDemoRpg = useCallback(() => {
    const demoState = createDemoRpgState();
    stateRef.current = demoState;
    setState(demoState);
    setLastActionResult(null);
  }, []);

  const resetRpg = useCallback(() => {
    const emptyState = createEmptyRpgState();
    stateRef.current = emptyState;
    setState(emptyState);
    setLastActionResult(null);
  }, []);

  const derived = useMemo(() => {
    const totalXp = state.stats.wealthXp + state.stats.healthXp + state.stats.knowledgeXp;
    const levelProgress = getOverallLevelProgress(totalXp);
    const statProgress = {
      wealth: getStatLevelProgress(state.stats.wealthXp),
      health: getStatLevelProgress(state.stats.healthXp),
      knowledge: getStatLevelProgress(state.stats.knowledgeXp),
    };

    const evaluationContext = buildBadgeEvaluationContext({
      stats: state.stats,
      streak: state.streak,
      activities: state.activities,
    });

    const unlockedMap = new Map(state.badges.map((item) => [item.id, item.unlockedAt]));
    const badgeStatuses = BADGE_DEFINITIONS.map((badge) => {
      const unlockedAt = unlockedMap.get(badge.id) || null;
      const progress = badge.progress(evaluationContext);
      const progressPercent = Math.min(
        100,
        Math.round((progress.current / Math.max(1, progress.target)) * 100)
      );
      return {
        ...badge,
        unlocked: Boolean(unlockedAt),
        unlockedAt,
        progress,
        progressPercent,
      };
    });

    const unlockedCount = badgeStatuses.filter((b) => b.unlocked).length;
    const lockedBadges = badgeStatuses.filter((b) => !b.unlocked);

    // Rank locked badges accurately: starting at Level 1 should not let level_10 outrank starter badges like "İlk Adım".
    const getSortScore = (badge) => {
      if (badge.id === 'first_step') {
        return evaluationContext.counts.total === 0 ? 1000 : badge.progressPercent;
      }
      if (badge.id === 'level_10') {
        return Math.max(0, Math.round(((evaluationContext.overallLevel - 1) / 9) * 100));
      }
      return badge.progressPercent;
    };

    const nextBadge =
      lockedBadges.sort((a, b) => getSortScore(b) - getSortScore(a))[0] || null;

    return {
      totalXp,
      levelProgress,
      statProgress,
      badgeStatuses,
      unlockedCount,
      totalBadgeCount: BADGE_DEFINITIONS.length,
      nextBadge,
    };
  }, [state]);

  const value = useMemo(
    () => ({
      stats: state.stats,
      streak: state.streak,
      activities: state.activities,
      unlockedBadgeRecords: state.badges,
      meta: state.meta,
      lastActionResult,
      ...derived,
      logAction,
      removeActivityBySourceId,
      clearLastActionResult,
      loadDemoRpg,
      resetRpg,
    }),
    [
      state,
      lastActionResult,
      derived,
      logAction,
      removeActivityBySourceId,
      clearLastActionResult,
      loadDemoRpg,
      resetRpg,
    ]
  );

  return <RpgContext.Provider value={value}>{children}</RpgContext.Provider>;
};

/**
 * Access the central localStorage-backed RPG store.
 */
// eslint-disable-next-line react-refresh/only-export-components
export const useRpg = () => {
  const ctx = useContext(RpgContext);
  if (!ctx) {
    throw new Error('useRpg must be used inside <RpgProvider>.');
  }
  return ctx;
};
