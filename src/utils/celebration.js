import confetti from 'canvas-confetti';
import { prefersReducedMotion } from './motion';

/**
 * Fire a lightweight celebration confetti burst when reduced motion is off.
 */
export const fireCelebrationConfetti = () => {
  if (prefersReducedMotion()) return;
  try {
    confetti({
      particleCount: 75,
      spread: 72,
      origin: { y: 0.62 },
      colors: ['#FFD65A', '#B8F36B', '#FF8B70', '#202020'],
      disableForReducedMotion: true,
    });
  } catch (error) {
    console.error('Confetti error:', error);
  }
};
