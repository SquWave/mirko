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

/**
 * Fire a playful confetti burst in Mirko's 3 accent colors for Easter eggs.
 */
export const fireEasterEggConfetti = () => {
  if (prefersReducedMotion()) return;
  try {
    confetti({
      particleCount: 65,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#B8F36B', '#FF8B70', '#FFD65A'],
      disableForReducedMotion: true,
    });
  } catch (error) {
    console.error('Confetti error:', error);
  }
};
