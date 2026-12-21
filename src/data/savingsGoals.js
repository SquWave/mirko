export const SAVINGS_GOALS_STORAGE_KEY = 'mirko_savings_goals';
export const MIN_SAVINGS_XP_CONTRIBUTION = 50;

/**
 * @typedef {'lime' | 'sun' | 'coral'} GoalAccent
 *
 * @typedef {Object} SavingsGoal
 * @property {string} id
 * @property {string} name
 * @property {number} targetAmount
 * @property {number} currentAmount
 * @property {GoalAccent} accent
 * @property {string} icon
 * @property {string} createdAt
 */

/**
 * Preloaded realistic Turkish university student savings goals.
 * @returns {SavingsGoal[]}
 */
export const createDemoSavingsGoals = () => {
  const now = new Date().toISOString();
  return [
    {
      id: 'goal_emergency',
      demoKey: 'goal_emergency',
      name: 'Acil Durum Yastığı',
      targetAmount: 6000,
      currentAmount: 2450,
      accent: 'lime',
      icon: 'ShieldCheck',
      createdAt: now,
    },
    {
      id: 'goal_summer_trip',
      demoKey: 'goal_summer_trip',
      name: 'Yaz Seyahati',
      targetAmount: 4500,
      currentAmount: 1350,
      accent: 'sun',
      icon: 'Compass',
      createdAt: now,
    },
    {
      id: 'goal_headphones',
      demoKey: 'goal_headphones',
      name: 'Yeni Kulaklık / Ekipman',
      targetAmount: 3200,
      currentAmount: 1920,
      accent: 'coral',
      icon: 'Headphones',
      createdAt: now,
    },
  ];
};

/**
 * Ensure the mirko_savings_goals key exists on first load without overwriting intentional resets ('[]').
 */
export const ensureInitialSavingsGoalsSeed = () => {
  if (typeof window === 'undefined') return;
  try {
    if (localStorage.getItem(SAVINGS_GOALS_STORAGE_KEY) === null) {
      localStorage.setItem(SAVINGS_GOALS_STORAGE_KEY, JSON.stringify(createDemoSavingsGoals()));
    }
  } catch (error) {
    console.error('Error seeding mirko_savings_goals:', error);
  }
};
