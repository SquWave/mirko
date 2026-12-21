import { formatLevelDative } from '../rpg/rpgConfig';
import { toLocalDateKey } from '../rpg/rpgDemoData';
import { formatCurrency } from '../utils/formatters';
import { getSubcategoryName } from '../data/defaultCategories';

/**
 * Fallback map from pre-seeded demo activity IDs to i18n demoActivity keys,
 * so existing localStorage data saved before demoKey was added translates live too.
 */
export const DEMO_KEY_BY_ACTIVITY_ID = {
  act_demo_1: 'focus_demo',
  act_demo_2: 'water_goal_demo',
  act_demo_3: 'reading_demo',
  act_demo_4: 'budget_demo',
  act_demo_5: 'english_demo',
  act_demo_6: 'walk_demo',
  act_demo_7: 'savings_demo',
  act_demo_8: 'income_demo',
  act_demo_9: 'workout_demo',
  act_demo_10: 'study_demo',
  act_demo_11: 'sleep_demo',
  act_demo_12: 'analysis_demo',
};

const DEMO_KEY_BY_SLEEP_ID = {
  sleep_demo_1: 'sleep_1',
  sleep_demo_2: 'sleep_2',
  sleep_demo_3: 'sleep_3',
  sleep_demo_4: 'sleep_4',
  sleep_demo_5: 'sleep_5',
  sleep_demo_6: 'sleep_6',
};

const DEMO_KEY_BY_HEALTH_ACTIVITY_ID = {
  hact_demo_1: 'hact_1',
  hact_demo_2: 'hact_2',
  hact_demo_3: 'hact_3',
  hact_demo_4: 'hact_4',
  hact_demo_5: 'hact_5',
};

const DEMO_KEY_BY_FOCUS_ID = {
  focus_demo_1: 'focus_1',
  focus_demo_2: 'focus_2',
  focus_demo_3: 'focus_3',
  focus_demo_4: 'focus_4',
};

const DEMO_KEY_BY_LEARNING_ID = {
  learn_demo_1: 'learn_1',
  learn_demo_2: 'learn_2',
  learn_demo_3: 'learn_3',
  learn_demo_4: 'learn_4',
  learn_demo_5: 'learn_5',
};

const LEGACY_MEAL_TO_KEY = {
  Kahvaltı: 'breakfast',
  Öğle: 'lunch',
  Akşam: 'dinner',
  'Ara Öğün': 'snack',
  breakfast: 'breakfast',
  lunch: 'lunch',
  dinner: 'dinner',
  snack: 'snack',
};

const LEGACY_UNIT_TO_KEY = {
  sayfa: 'pages',
  dk: 'minutes',
  pages: 'pages',
  minutes: 'minutes',
};

const DEMO_KEY_BY_ACCOUNT_ID = {
  acc_cash: 'acc_cash',
  acc_bank: 'acc_bank',
  acc_cc: 'acc_cc',
};

const DEMO_KEY_BY_GOAL_ID = {
  goal_emergency: 'goal_emergency',
  goal_summer_trip: 'goal_summer_trip',
  goal_headphones: 'goal_headphones',
};

const DEMO_KEY_BY_TX_ID = {
  tx_1: 'tx_1',
  tx_2: 'tx_2',
  tx_3: 'tx_3',
  tx_4: 'tx_4',
  tx_5: 'tx_5',
  tx_6: 'tx_6',
  tx_7: 'tx_7',
  tx_8: 'tx_8',
  tx_9: 'tx_9',
  tx_10: 'tx_10',
  tx_11: 'tx_11',
  tx_12: 'tx_12',
  tx_13: 'tx_13',
  tx_14: 'tx_14',
  tx_15: 'tx_15',
  tx_16: 'tx_16',
  tx_17: 'tx_17',
  tx_18: 'tx_18',
  tx_19: 'tx_19',
  tx_20: 'tx_20',
};

/**
 * Resolve localized name for demo or custom financial accounts.
 */
export const resolveAccountName = (account, t) => {
  if (!account) return '';
  const demoKey = account.demoKey || DEMO_KEY_BY_ACCOUNT_ID[account.id];
  if (demoKey) {
    const path = `demoWealth.accounts.${demoKey}`;
    const translated = t(path);
    if (translated !== path) return translated;
  }
  return account.name || '';
};

/**
 * Resolve localized description for demo or custom financial transactions.
 */
export const resolveTransactionDescription = (tx, t) => {
  if (!tx) return '';
  const demoKey = tx.demoKey || DEMO_KEY_BY_TX_ID[tx.id];
  if (demoKey) {
    const path = `demoWealth.transactions.${demoKey}`;
    const translated = t(path);
    if (translated !== path) return translated;
  }
  if (tx.description === 'Hızlı İşlem') return t('wealth.quickTx.defaultQuickDesc');
  if (tx.description === 'İşlem') return t('wealth.wallet.defaultTxDesc');
  if (tx.description === 'Transfer') return t('wealth.wallet.transfer');
  return tx.description || '';
};

/**
 * Resolve localized name for demo or custom savings goals.
 */
export const resolveGoalName = (goal, t) => {
  if (!goal) return '';
  const demoKey = goal.demoKey || DEMO_KEY_BY_GOAL_ID[goal.id];
  if (demoKey) {
    const path = `demoWealth.goals.${demoKey}`;
    const translated = t(path);
    if (translated !== path) return translated;
  }
  return goal.name || '';
};

/**
 * Translate a unit key or legacy Turkish unit name.
 */
const UNIT_KEY_MAP = {
  aktivite: 'activity',
  XP: 'xp',
  seviye: 'level',
  gün: 'day',
  kayıt: 'record',
};

/**
 * Format decimal sleep hours respecting the active locale (e.g. 6,5 vs 6.5).
 */
export const formatHoursLocalized = (value, locale = 'tr-TR') =>
  Number(value).toLocaleString(locale, { maximumFractionDigits: 1 });

/**
 * Translate a canonical or legacy meal type value.
 */
export const resolveMealLabel = (mealType, t) => {
  if (!mealType) return '';
  const key = LEGACY_MEAL_TO_KEY[mealType];
  return key ? t(`health.meals.${key}`) : mealType;
};

/**
 * Translate a canonical or legacy learning unit value ('pages' / 'minutes' / 'sayfa' / 'dk').
 */
export const resolveLearningUnitLabel = (unit, t) => {
  if (!unit) return '';
  const key = LEGACY_UNIT_TO_KEY[unit];
  return key ? t(`knowledge.units.${key}`) : unit;
};

/**
 * Resolve localized sleep note for demo or user-created sleep logs.
 */
export const resolveSleepNote = (log, t) => {
  if (!log) return '';
  const demoKey = log.demoKey || DEMO_KEY_BY_SLEEP_ID[log.id];
  if (demoKey) {
    const translated = t(`demoHealth.sleep.${demoKey}`);
    if (translated !== `demoHealth.sleep.${demoKey}`) return translated;
  }
  return log.note || '';
};

/**
 * Resolve localized title/note for demo or user-created health activity logs.
 */
export const resolveHealthActivityDisplay = (entry, t) => {
  if (!entry) return { title: '', note: '' };
  const demoKey = entry.demoKey || DEMO_KEY_BY_HEALTH_ACTIVITY_ID[entry.id];
  if (demoKey) {
    const titlePath = `demoHealth.activities.${demoKey}.title`;
    const notePath = `demoHealth.activities.${demoKey}.note`;
    const translatedTitle = t(titlePath);
    const translatedNote = t(notePath);
    return {
      title: translatedTitle !== titlePath ? translatedTitle : entry.title || '',
      note: translatedNote !== notePath ? translatedNote : entry.note || '',
    };
  }
  return {
    title: entry.title || '',
    note: entry.note || '',
  };
};

/**
 * Resolve localized focus session topic/label for demo or user-created sessions.
 */
export const resolveFocusSessionDisplay = (session, t) => {
  if (!session) return { title: '' };
  const demoKey = session.demoKey || DEMO_KEY_BY_FOCUS_ID[session.id];
  if (demoKey) {
    const path = `demoKnowledge.focus.${demoKey}`;
    const translated = t(path);
    if (translated !== path) return { title: translated };
  }
  if (session.topic) return { title: session.topic };
  if (session.presetId === 'custom') {
    return { title: t('knowledge.presets.custom', { minutes: session.durationMin }) };
  }
  if (session.presetId) {
    const presetPath = `knowledge.presets.${session.presetId}`;
    const translatedPreset = t(presetPath);
    if (translatedPreset !== presetPath) return { title: translatedPreset };
  }
  return { title: session.label || '' };
};

/**
 * Resolve localized learning journal entry title for demo or user-created logs.
 */
export const resolveLearningTitle = (entry, t) => {
  if (!entry) return '';
  const demoKey = entry.demoKey || DEMO_KEY_BY_LEARNING_ID[entry.id];
  if (demoKey) {
    const path = `demoKnowledge.learning.${demoKey}`;
    const translated = t(path);
    if (translated !== path) return translated;
  }
  return entry.title || '';
};

/**
 * Resolve localized preset label (handles focus_25, focus_15, break_5, and custom).
 */
export const resolveFocusPresetLabel = (preset, t) => {
  if (!preset) return '';
  if (preset.id === 'custom') {
    return t('knowledge.presets.custom', { minutes: preset.minutes });
  }
  const path = `knowledge.presets.${preset.id}`;
  const translated = t(path);
  return translated !== path ? translated : preset.label || '';
};

/**
 * Format a percentage respecting Turkish (%90) vs English (90%) conventions.
 * @param {number} percent
 * @param {'tr' | 'en'} lang
 * @returns {string}
 */
export const formatPercentLocalized = (percent, lang = 'tr') => {
  const safe = Math.round(Number(percent) || 0);
  return lang === 'tr' ? `%${safe}` : `${safe}%`;
};

/**
 * Format an ISO activity timestamp in TR or EN relative/clock style.
 * @param {string} isoString
 * @param {string} locale
 * @param {(key: string, params?: Record<string, string | number>) => string} t
 * @returns {string}
 */
export const formatActivityTimeLocalized = (isoString, locale, t) => {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';

  const now = new Date();
  const todayKey = toLocalDateKey(now);
  const targetKey = toLocalDateKey(date);
  const timeText = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });

  if (targetKey === todayKey) {
    return t('time.todayAt', { time: timeText });
  }

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (targetKey === toLocalDateKey(yesterday)) {
    return t('time.yesterdayAt', { time: timeText });
  }

  const dateText = date.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  return t('time.dateAt', { date: dateText, time: timeText });
};

/**
 * Resolve an activity's localized title and description without mutating stored data.
 * @param {import('../rpg/rpgConfig').RpgActivity} activity
 * @param {(key: string, params?: Record<string, string | number>) => string} t
 * @param {string} [locale]
 * @returns {{ title: string, description: string }}
 */
export const resolveActivityDisplay = (activity, t, locale = 'tr-TR') => {
  if (!activity) return { title: '', description: '' };
  const demoKey = activity.demoKey || DEMO_KEY_BY_ACTIVITY_ID[activity.id];
  if (demoKey) {
    const rawParams = activity.demoParams || null;
    const params = rawParams ? { ...rawParams } : undefined;
    if (params) {
      if (params.hours !== undefined) {
        params.hours = formatHoursLocalized(params.hours, locale);
      }
      if (params.amount !== undefined && demoKey === 'quick_water_log') {
        params.amount = Number(params.amount).toLocaleString(locale);
      }
      if (params.mealKey) {
        params.meal = t(`health.meals.${params.mealKey}`);
      }
      if (params.tagKey) {
        params.tagLabel = t(`knowledge.tags.${params.tagKey}`);
      }
      if (params.unitKey) {
        params.unit = resolveLearningUnitLabel(params.unitKey, t);
      }
      if (demoKey === 'wealth_income' || demoKey === 'wealth_expense') {
        const lang = locale.startsWith('en') ? 'en' : 'tr';
        if (params.rawLabelCategory) {
          params.label = getSubcategoryName(params.rawLabelCategory, lang);
        }
        if (params.rawAmount !== undefined) {
          params.amount = `${params.sign || ''}${formatCurrency(params.rawAmount, false, locale)}`;
        }
      }
      if (demoKey === 'goal_contribution' || demoKey === 'goal_completed') {
        if (params.goalDemoKey) {
          const goalPath = `demoWealth.goals.${params.goalDemoKey}`;
          const translatedGoal = t(goalPath);
          if (translatedGoal !== goalPath) params.goal = translatedGoal;
        }
        if (params.rawAmount !== undefined) {
          params.amount = formatCurrency(params.rawAmount, false, locale);
        }
      }
    }
    const translatedTitle = t(`demoActivities.${demoKey}.title`, params);
    const translatedDesc = t(`demoActivities.${demoKey}.description`, params);
    if (translatedTitle !== `demoActivities.${demoKey}.title`) {
      return {
        title: translatedTitle,
        description:
          translatedDesc !== `demoActivities.${demoKey}.description`
            ? translatedDesc
            : activity.description,
      };
    }
  }
  return {
    title: activity.title || '',
    description: activity.description || '',
  };
};

/**
 * Translate a badge's title, description, criteria, and progress unit.
 * @param {string} badgeId
 * @param {string | undefined} rawUnit
 * @param {(key: string) => string} t
 */
export const resolveBadgeText = (badgeId, rawUnit, t) => {
  const unitKey = rawUnit ? UNIT_KEY_MAP[rawUnit] : null;
  return {
    title: t(`badges.${badgeId}.title`),
    description: t(`badges.${badgeId}.description`),
    criteria: t(`badges.${badgeId}.criteria`),
    unit: unitKey ? t(`badgeUnits.${unitKey}`) : rawUnit || '',
  };
};

/**
 * Format "Seviye 5’e 20 XP kaldı" (TR) vs "20 XP to Level 5" (EN).
 */
export const formatLevelRemainingText = (nextLevel, xpRemaining, lang, t) => {
  if (lang === 'tr') {
    return t('hub.xpRemaining', {
      targetDative: formatLevelDative(nextLevel),
      xp: xpRemaining,
    });
  }
  return t('hub.xpRemaining', { level: nextLevel, xp: xpRemaining });
};
