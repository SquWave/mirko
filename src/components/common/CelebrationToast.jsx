import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Trophy, Sparkles, Wallet, HeartPulse, BookOpen, X } from 'lucide-react';
import { prefersReducedMotion } from '../../utils/motion';

const CATEGORY_ICON_MAP = {
  wealth: Wallet,
  health: HeartPulse,
  knowledge: BookOpen,
};

const CelebrationToast = ({ toast, onClose }) => {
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

  const isLevelUp = Boolean(toast.leveledUp);
  const hasBadges = Array.isArray(toast.badges) && toast.badges.length > 0;
  const CategoryIcon = CATEGORY_ICON_MAP[toast.category] || Wallet;
  const Icon = isLevelUp ? Sparkles : hasBadges ? Trophy : CategoryIcon;

  return (
    <div
      className="fixed top-20 left-3 right-3 sm:left-auto sm:right-4 z-50 sm:w-full sm:max-w-sm pointer-events-none"
      role="status"
      aria-live="polite"
    >
      <div
        ref={toastRef}
        className={`nb-card p-3.5 sm:p-4 pointer-events-auto flex items-start gap-3 ${
          isLevelUp ? 'bg-sun' : toast.variant === 'card' ? 'bg-card' : 'bg-lime'
        }`}
      >
        <div className="w-10 h-10 rounded-xl bg-card border-2 border-ink shadow-brutal-sm flex items-center justify-center shrink-0">
          <Icon className="w-5 h-5 text-ink" />
        </div>

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="font-display text-sm sm:text-base font-bold text-ink leading-tight">
            {toast.title}
          </div>
          {toast.subtitle && (
            <p className="text-xs font-semibold text-ink/85 leading-snug break-words">
              {toast.subtitle}
            </p>
          )}
          {hasBadges && (
            <div className="flex flex-wrap gap-1 pt-1">
              {toast.badges.map((badge) => (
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
          aria-label="Bildirimi kapat"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default CelebrationToast;
