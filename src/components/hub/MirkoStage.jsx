import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { MEDIA } from '../../data/media';
import { prefersReducedMotion } from '../../utils/motion';

const POSE_ALT = {
  idle: 'Mirko hazır ve enerjik duruyor',
  wealth: 'Mirko finans başarısını kutluyor',
  health: 'Mirko spor ve sağlık modunda',
  knowledge: 'Mirko gözlükleri ve kitabıyla çalışıyor',
  levelup: 'Mirko seviye atladığı için zıplayarak kutluyor',
  tired: 'Mirko bugün henüz hareket olmadığı için uykulu görünüyor',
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
}) => {
  const imageRef = useRef(null);
  const xpRef = useRef(null);
  const stageRef = useRef(null);

  const imageAlt = POSE_ALT[pose] || POSE_ALT.idle;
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
      className="nb-card bg-card p-3.5 flex flex-col gap-2 h-full"
    >
      {/* Mascot Canvas (strictly #FFFDF7 card surface for warm fur contrast; overflow-visible prevents +XP clipping) */}
      <div className="relative flex-1 flex items-center justify-center min-h-[156px] sm:min-h-[168px] rounded-2xl bg-card border-2 border-dashed border-ink/20 px-3 pt-2 pb-1 overflow-visible">
        {floatingXp && (
          <div
            ref={xpRef}
            key={floatingXp.id}
            className={`absolute top-1.5 right-3 z-20 px-2.5 py-1 rounded-lg border-2 border-ink shadow-brutal-sm font-display text-sm font-bold tracking-[-0.02em] tabular-nums text-ink pointer-events-none whitespace-nowrap ${
              FLOATING_XP_COLORS[floatingXp.category] || 'bg-lime'
            }`}
          >
            +{floatingXp.amount} XP
          </div>
        )}

        <img
          ref={imageRef}
          src={imageSrc}
          alt={imageAlt}
          className="h-40 sm:h-44 w-auto max-w-full object-contain select-none pointer-events-none"
          draggable={false}
        />
      </div>

      {/* Mascot Speech Bubble with upward-pointing neo-brutalist tail */}
      <div className="relative mt-1.5">
        <div
          aria-hidden="true"
          className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-3.5 h-3.5 rotate-45 bg-cream border-l-2 border-t-2 border-ink z-10"
        />
        <div className="nb-card-sm relative bg-cream px-3.5 py-2">
          <p className="text-xs sm:text-sm font-semibold text-ink leading-snug text-center">
            {message}
          </p>
        </div>
      </div>
    </div>
  );
};

export default MirkoStage;
