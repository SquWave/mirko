import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Trophy,
  Sparkles,
  Wallet,
  HeartPulse,
  BookOpen,
  Database,
  RotateCcw,
  AlertTriangle,
  X,
} from 'lucide-react';
import { prefersReducedMotion } from '../../utils/motion';
import { formatLevelDative } from '../../rpg/rpgConfig';
import { useLanguage } from '../../i18n/LanguageContext';
import { resolveActivityDisplay } from '../../i18n/formatters';
import { formatCurrency } from '../../utils/formatters';
import { MEDIA } from '../../data/media';

const CATEGORY_ICON_MAP = {
  wealth: Wallet,
  health: HeartPulse,
  knowledge: BookOpen,
};

const resolveToastContent = (toast, lang, locale, t) => {
  if (!toast.kind) {
    return {
      title: toast.title,
      subtitle: toast.subtitle,
      badges: toast.badges || [],
      isLevelUp: Boolean(toast.leveledUp),
      variant: toast.variant,
      category: toast.category,
    };
  }

  switch (toast.kind) {
    case 'demo_loaded':
      return {
        title: t('toasts.demoLoadedTitle'),
        subtitle: t('toasts.demoLoadedSubtitle'),
        badges: [],
        isLevelUp: false,
        variant: 'lime',
        icon: Database,
      };
    case 'data_reset':
      return {
        title: t('toasts.dataResetTitle'),
        subtitle: t('toasts.dataResetSubtitle'),
        badges: [],
        isLevelUp: false,
        variant: 'card',
        icon: RotateCcw,
      };
    case 'water_goal_done':
      return {
        title: t('toasts.waterGoalDoneTitle', { ml: toast.ml }),
        subtitle: t('toasts.waterGoalDoneSubtitle'),
        badges: [],
        isLevelUp: false,
        variant: 'card',
        category: 'health',
      };
    case 'water_limit_reached':
      return {
        title: t('toasts.waterLimitTitle'),
        subtitle: t('toasts.waterLimitSubtitle', {
          max: Number(toast.max || 0).toLocaleString(locale),
        }),
        badges: [],
        isLevelUp: false,
        variant: 'coral',
        icon: AlertTriangle,
        category: 'health',
      };
    case 'break_done':
      return {
        title: t('toasts.breakDoneTitle'),
        subtitle: t('toasts.breakDoneSubtitle'),
        badges: [],
        isLevelUp: false,
        variant: 'card',
        category: 'health',
      };
    case 'secret_mirko':
      return {
        title: t('toasts.secretMirkoTitle'),
        subtitle: t('toasts.secretMirkoBody'),
        badges: [],
        isLevelUp: true,
        variant: 'sun',
        image: MEDIA.mascot.wave,
      };
    case 'savings_min': {
      const resolvedAmount =
        toast.rawAmount !== undefined
          ? formatCurrency(toast.rawAmount, false, locale)
          : toast.amount;
      const resolvedMin =
        toast.rawMin !== undefined ? formatCurrency(toast.rawMin, false, locale) : toast.min;
      const goalPath = toast.goalDemoKey ? `demoWealth.goals.${toast.goalDemoKey}` : null;
      const translatedGoal = goalPath ? t(goalPath) : null;
      const resolvedName =
        translatedGoal && translatedGoal !== goalPath ? translatedGoal : toast.name;
      return {
        title: t('toasts.savingsMinTitle', { amount: resolvedAmount }),
        subtitle: toast.completedNow
          ? t('toasts.savingsMinCompletedSubtitle', { name: resolvedName, min: resolvedMin })
          : t('toasts.savingsMinSubtitle', { min: resolvedMin }),
        badges: [],
        isLevelUp: false,
        variant: 'card',
        category: 'wealth',
      };
    }
    case 'action': {
      const activityDisplay = resolveActivityDisplay(toast.activity, t, locale);
      const badges = (toast.badges || []).map((b) => ({
        id: b.id,
        title: t(`badges.${b.id}.title`),
      }));
      const isLevelUp = Boolean(toast.leveledUp);
      const hasBadges = badges.length > 0;
      const categoryLabel = t(`stats.${toast.activity.category}`);

      let title;
      let subtitle;
      if (isLevelUp) {
        title =
          lang === 'tr'
            ? t('toasts.levelUpTitle', { levelDative: formatLevelDative(toast.newLevel) })
            : t('toasts.levelUpTitle', { level: toast.newLevel });
        subtitle = hasBadges
          ? t('toasts.levelUpWithBadge', { xp: toast.activity.xp })
          : t('toasts.levelUpSubtitle', { title: activityDisplay.title, xp: toast.activity.xp });
      } else if (hasBadges) {
        title = t('toasts.badgeTitle');
        subtitle = t('toasts.badgeSubtitle', {
          title: activityDisplay.title,
          xp: toast.activity.xp,
        });
      } else {
        title = t('toasts.xpTitle', { xp: toast.activity.xp, category: categoryLabel });
        subtitle = activityDisplay.description || activityDisplay.title;
      }

      return {
        title,
        subtitle,
        badges,
        isLevelUp,
        variant: isLevelUp || hasBadges ? 'celebration' : 'card',
        category: toast.activity.category,
      };
    }
    default:
      return {
        title: toast.title,
        subtitle: toast.subtitle,
        badges: toast.badges || [],
        isLevelUp: Boolean(toast.leveledUp),
        variant: toast.variant,
        category: toast.category,
      };
  }
};

const CelebrationToast = ({ toast, onClose }) => {
  const { lang, locale, t } = useLanguage();
  const toastRef = useRef(null);

  useEffect(() => {
    const el = toastRef.current;
    if (!el || !toast) return;

    gsap.killTweensOf(el);
    if (prefersReducedMotion()) {
      gsap.set(el, { clearProps: 'transform,opacity' });
      return;
    }

    gsap.fromTo(
      el,
      { y: -14, opacity: 0, scale: 0.96 },
      { y: 0, opacity: 1, scale: 1, duration: 0.28, ease: 'back.out(1.8)' }
    );
  }, [toast]);

  if (!toast) return null;

  const content = resolveToastContent(toast, lang, locale, t);
  const hasBadges = content.badges.length > 0;
  const CategoryIcon = CATEGORY_ICON_MAP[content.category] || Wallet;
  const Icon = content.icon || (content.isLevelUp ? Sparkles : hasBadges ? Trophy : CategoryIcon);

  return (
    <div
      className="fixed top-20 left-3 right-3 sm:left-auto sm:right-4 z-50 sm:w-full sm:max-w-sm pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div
        ref={toastRef}
        className={`nb-card p-3.5 sm:p-4 pointer-events-auto flex items-start gap-3 ${
          content.isLevelUp
            ? 'bg-sun'
            : content.variant === 'coral'
            ? 'bg-coral'
            : content.variant === 'card'
            ? 'bg-card'
            : 'bg-lime'
        }`}
      >
        <div className="w-10 h-10 rounded-xl bg-card border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0 overflow-hidden p-0.5">
          {content.image ? (
            <img
              src={content.image}
              alt={t('welcome.mascotAlt')}
              className="w-full h-full object-contain select-none"
              draggable={false}
            />
          ) : (
            <Icon className="w-5 h-5 text-ink" />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="font-display text-sm sm:text-base font-bold text-ink leading-tight">
            {content.title}
          </div>
          {content.subtitle && (
            <p className="text-xs font-semibold text-ink/85 leading-snug break-words">
              {content.subtitle}
            </p>
          )}
          {hasBadges && (
            <div className="flex flex-wrap gap-1 pt-1">
              {content.badges.map((badge) => (
                <span
                  key={badge.id}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg bg-card border border-ink text-ink"
                >
                  <Trophy className="w-3 h-3 shrink-0" />
                  <span>{badge.title}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-card/60 text-ink shrink-0"
          aria-label={t('actions.closeNotification')}
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default CelebrationToast;
