import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { Sparkles, Wallet, HeartPulse, BookOpen, Moon, Trophy } from 'lucide-react';
import { MEDIA } from '../../data/media';
import { prefersReducedMotion } from '../../utils/motion';

const POSE_META = {
  idle: {
    label: 'Hazır',
    badgeClass: 'bg-cream',
    icon: Sparkles,
    alt: 'Mirko hazır ve enerjik duruyor',
  },
  wealth: {
    label: 'Finans Modu',
    badgeClass: 'bg-lime',
    icon: Wallet,
    alt: 'Mirko finans başarısını kutluyor',
  },
  health: {
    label: 'Sağlık Modu',
    badgeClass: 'bg-coral',
    icon: HeartPulse,
    alt: 'Mirko spor ve sağlık modunda',
  },
  knowledge: {
    label: 'Bilgi Modu',
    badgeClass: 'bg-sun',
    icon: BookOpen,
    alt: 'Mirko gözlükleri ve kitabıyla çalışıyor',
  },
  levelup: {
    label: 'Kutlama!',
    badgeClass: 'bg-sun',
    icon: Trophy,
    alt: 'Mirko seviye atladığı için zıplayarak kutluyor',
  },
  tired: {
    label: 'Dinlenme Modu',
    badgeClass: 'bg-cream',
    icon: Moon,
    alt: 'Mirko bugün henüz hareket olmadığı için uykulu görünüyor',
  },
};

const FLOATING_XP_COLORS = {
  wealth: 'bg-lime',
  health: 'bg-coral',
  knowledge: 'bg-sun',
  levelup: 'bg-sun',
};

const MirkoStage = ({
  pose = 'idle',
  message,
  floatingXp = null,
  reactionKey = 0,
  level = 1,
}) => {
  const imageRef = useRef(null);
  const xpRef = useRef(null);
  const stageRef = useRef(null);

  const meta = POSE_META[pose] || POSE_META.idle;
  const StatusIcon = meta.icon;
  const imageSrc = MEDIA.mascot[pose] || MEDIA.mascot.idle;

  // Trigger snappy GSAP bounce or celebratory jump when pose/reaction changes
  useEffect(() => {
    const imgEl = imageRef.current;
    if (!imgEl || reactionKey === 0) return;

    gsap.killTweensOf(imgEl);

    if (prefersReducedMotion()) {
      gsap.set(imgEl, { clearProps: 'transform,opacity' });
      return;
    }

    if (pose === 'levelup') {
      gsap
        .timeline()
        .fromTo(
          imgEl,
          { y: 12, scale: 0.9, rotation: -3 },
          { y: -26, scale: 1.1, rotation: 3, duration: 0.28, ease: 'power2.out' }
        )
        .to(imgEl, {
          y: 0,
          scale: 1,
          rotation: 0,
          duration: 0.65,
          ease: 'elastic.out(1, 0.5)',
        });
    } else if (pose === 'wealth' || pose === 'health' || pose === 'knowledge') {
      gsap
        .timeline()
        .fromTo(
          imgEl,
          { y: 10, scale: 0.92 },
          { y: -14, scale: 1.06, duration: 0.22, ease: 'power2.out' }
        )
        .to(imgEl, {
          y: 0,
          scale: 1,
          duration: 0.45,
          ease: 'back.out(2)',
        });
    } else {
      gsap.fromTo(
        imgEl,
        { opacity: 0.85, scale: 0.97 },
        { opacity: 1, scale: 1, duration: 0.25, ease: 'power2.out' }
      );
    }
  }, [pose, reactionKey]);

  // Animate floating +XP indicator near Mirko
  useEffect(() => {
    const xpEl = xpRef.current;
    if (!xpEl || !floatingXp) return;

    gsap.killTweensOf(xpEl);

    if (prefersReducedMotion()) {
      gsap.set(xpEl, { opacity: 1, y: 0, scale: 1 });
      return;
    }

    gsap
      .timeline()
      .fromTo(
        xpEl,
        { opacity: 0, y: 8, scale: 0.78 },
        { opacity: 1, y: -12, scale: 1.06, duration: 0.24, ease: 'back.out(2.2)' }
      )
      .to(xpEl, {
        opacity: 1,
        y: -28,
        scale: 1,
        duration: 0.85,
        ease: 'power1.out',
      })
      .to(xpEl, {
        opacity: 0,
        y: -42,
        duration: 0.35,
        ease: 'power1.in',
      });
  }, [floatingXp]);

  return (
    <div
      ref={stageRef}
      className="nb-card bg-card p-4 sm:p-5 flex flex-col justify-between gap-4 h-full"
    >
      {/* Stage Top Pill Row */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl border-2 border-ink shadow-brutal-sm text-xs font-bold text-ink ${meta.badgeClass}`}
        >
          <StatusIcon className="w-3.5 h-3.5 shrink-0" />
          <span>{meta.label}</span>
        </span>
        <span className="font-display text-xs font-bold px-2.5 py-1 rounded-xl bg-cream border-2 border-ink text-ink">
          Sv. {level}
        </span>
      </div>

      {/* Mascot Canvas (strictly #FFFDF7 card surface for warm fur contrast; overflow-visible prevents +XP clipping) */}
      <div className="relative flex items-center justify-center min-h-[216px] sm:min-h-[240px] rounded-2xl bg-card border-2 border-dashed border-ink/20 px-4 pt-6 pb-2 overflow-visible">
        {floatingXp && (
          <div
            ref={xpRef}
            key={floatingXp.id}
            className={`absolute top-2 right-3 sm:right-5 z-20 px-3 py-1 rounded-xl border-2 border-ink shadow-brutal-sm font-display text-sm sm:text-base font-bold text-ink pointer-events-none whitespace-nowrap ${
              FLOATING_XP_COLORS[floatingXp.category] || 'bg-lime'
            }`}
          >
            +{floatingXp.amount} XP
          </div>
        )}

        <img
          ref={imageRef}
          src={imageSrc}
          alt={meta.alt}
          className="w-40 h-44 sm:w-44 sm:h-48 object-contain select-none pointer-events-none"
          draggable={false}
        />
      </div>

      {/* Mascot Speech / Status Line */}
      <div className="nb-card-sm bg-cream px-3.5 py-2.5">
        <p className="text-xs sm:text-sm font-semibold text-ink leading-snug">
          {message}
        </p>
      </div>
    </div>
  );
};

export default MirkoStage;
