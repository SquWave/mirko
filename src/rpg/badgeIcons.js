import {
  Footprints,
  TrendingUp,
  Crown,
  Award,
  Flame,
  CalendarCheck2,
  ShieldCheck,
  Medal,
  Wallet,
  HeartPulse,
  BookOpen,
  Compass,
  Sunrise,
  MoonStar,
  PiggyBank,
  Sparkles,
} from 'lucide-react';

export const RPG_ICON_MAP = {
  Footprints,
  TrendingUp,
  Crown,
  Award,
  Flame,
  CalendarCheck2,
  ShieldCheck,
  Medal,
  Wallet,
  HeartPulse,
  BookOpen,
  Compass,
  Sunrise,
  MoonStar,
  PiggyBank,
  Sparkles,
};

/**
 * Retrieve a Lucide icon component by name with a safe fallback.
 * @param {string} name
 */
export const getRpgIcon = (name) => RPG_ICON_MAP[name] || Sparkles;
