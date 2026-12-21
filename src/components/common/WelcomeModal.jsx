import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { X, Wallet, HeartPulse, BookOpen, Sparkles, RotateCcw } from 'lucide-react';
import { MEDIA } from '../../data/media';
import { useLanguage } from '../../i18n/LanguageContext';
import { prefersReducedMotion } from '../../utils/motion';

const PILLARS = [
  { key: 'wealth', bgClass: 'bg-lime', icon: Wallet },
  { key: 'health', bgClass: 'bg-coral', icon: HeartPulse },
  { key: 'knowledge', bgClass: 'bg-sun', icon: BookOpen },
];

const WelcomeModal = ({ isOpen, onClose, onExploreDemo, onStartFresh }) => {
  const { lang, toggleLang, t } = useLanguage();
  const backdropRef = useRef(null);
  const cardRef = useRef(null);
  const mascotRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const backdrop = backdropRef.current;
    const card = cardRef.current;
    const mascot = mascotRef.current;
    if (!backdrop || !card) return undefined;

    gsap.killTweensOf([backdrop, card, mascot].filter(Boolean));

    if (prefersReducedMotion()) {
      gsap.set([backdrop, card], { clearProps: 'transform,opacity' });
      if (mascot) gsap.set(mascot, { clearProps: 'transform' });
      return undefined;
    }

    gsap.fromTo(
      backdrop,
      { opacity: 0 },
      { opacity: 1, duration: 0.2, ease: 'power1.out' }
    );

    gsap.fromTo(
      card,
      { y: 18, scale: 0.96, opacity: 0 },
      { y: 0, scale: 1, opacity: 1, duration: 0.34, ease: 'back.out(1.6)' }
    );

    if (mascot) {
      gsap.to(mascot, {
        y: -5,
        rotation: 1.8,
        transformOrigin: '50% 85%',
        duration: 1.8,
        ease: 'sine.inOut',
        yoyo: true,
        repeat: -1,
      });
    }

    return () => {
      gsap.killTweensOf([backdrop, card, mascot].filter(Boolean));
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleBackdropClick = (event) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      ref={backdropRef}
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-ink/50 backdrop-blur-[2px] overflow-y-auto"
    >
      <div
        ref={cardRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="welcome-modal-title"
        className="w-full max-w-2xl my-auto rounded-2xl bg-[#FFFDF7] border-2 border-ink shadow-[4px_4px_0px_#202020] overflow-hidden"
      >
        {/* Top-right modal controls */}
        <div className="flex items-center justify-end gap-2 px-4 pt-3.5 sm:px-6 sm:pt-4">
          <button
            type="button"
            onClick={toggleLang}
            className="nb-btn px-2.5 py-1.5 bg-card hover:bg-sun text-[11px] font-display font-bold tracking-[0.04em] text-ink shrink-0 whitespace-nowrap leading-none"
            title={t('actions.switchLang')}
            aria-label={t('actions.switchLang')}
          >
            <span
              className={lang === 'tr' ? 'underline decoration-2 underline-offset-2' : 'opacity-50'}
            >
              TR
            </span>
            <span className="mx-0.5 opacity-40">/</span>
            <span
              className={lang === 'en' ? 'underline decoration-2 underline-offset-2' : 'opacity-50'}
            >
              EN
            </span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="nb-btn p-1.5 bg-card hover:bg-coral text-ink shrink-0"
            aria-label={t('welcome.closeAria')}
            title={t('welcome.closeAria')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Main content: 2-column desktop, stacked mobile */}
        <div className="px-4 pb-5 pt-2 sm:px-6 sm:pb-6 sm:pt-2 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6 items-center">
            {/* Waving Mirko stage */}
            <div className="md:col-span-5">
              <div className="rounded-2xl bg-cream border-2 border-dashed border-ink/35 p-4 sm:p-5 flex items-center justify-center">
                <img
                  ref={mascotRef}
                  src={MEDIA.mascot.wave}
                  alt={t('welcome.mascotAlt')}
                  className="w-40 h-40 sm:w-48 sm:h-48 md:w-full md:h-auto max-w-[215px] aspect-square object-contain select-none"
                  draggable={false}
                />
              </div>
            </div>

            {/* Welcome copy & 3 pillar chips */}
            <div className="md:col-span-7 space-y-3 min-w-0">
              <span className="inline-block px-2.5 py-0.5 rounded-lg bg-sun border-2 border-ink text-[11px] font-bold tracking-[0.08em] uppercase text-ink">
                {t('welcome.badge')}
              </span>

              <h2
                id="welcome-modal-title"
                className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.03em] leading-tight text-ink"
              >
                {t('welcome.title')}
              </h2>

              <p className="text-sm text-ink/80 font-medium leading-relaxed">
                {t('welcome.description')}
              </p>

              <div className="space-y-2 pt-1">
                {PILLARS.map((pillar) => {
                  const Icon = pillar.icon;
                  return (
                    <div
                      key={pillar.key}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl border-2 border-ink bg-cream/65 min-w-0"
                    >
                      <span
                        className={`w-8 h-8 rounded-lg border-2 border-ink flex items-center justify-center shrink-0 ${pillar.bgClass}`}
                      >
                        <Icon className="w-4 h-4 text-ink" />
                      </span>
                      <div className="min-w-0">
                        <div className="font-display text-xs sm:text-sm font-bold text-ink leading-tight">
                          {t(`welcome.pillars.${pillar.key}.title`)}
                        </div>
                        <div className="text-[11px] sm:text-xs font-medium text-ink/70 leading-snug">
                          {t(`welcome.pillars.${pillar.key}.description`)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t-2 border-ink/10">
            <button
              type="button"
              onClick={onExploreDemo}
              className="nb-btn w-full py-2.5 px-4 bg-lime hover:bg-lime/85 inline-flex items-center justify-center gap-2 text-sm font-display font-bold text-ink"
            >
              <Sparkles className="w-4 h-4 shrink-0" />
              <span>{t('welcome.exploreDemo')}</span>
            </button>
            <button
              type="button"
              onClick={onStartFresh}
              className="nb-btn w-full py-2.5 px-4 bg-card hover:bg-cream inline-flex items-center justify-center gap-2 text-sm font-display font-bold text-ink"
            >
              <RotateCcw className="w-4 h-4 shrink-0" />
              <span>{t('welcome.startFresh')}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeModal;
