import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion.js';

export function useParallaxRef(offset = ['start start', 'end start']) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset });
  return { ref, scrollYProgress };
}

// useScroll/useTransform drive raw motion values from scroll position and
// bypass MotionConfig's reducedMotion="user" (that setting only governs the
// animate/transition system) — gate the parallax offset here explicitly.
export function ParallaxLayer({ scrollYProgress, distance = 80, className, children }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const y = useTransform(scrollYProgress, [0, 1], [0, prefersReducedMotion ? 0 : distance]);
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, prefersReducedMotion ? 1 : 0]);
  return (
    <motion.div style={{ y, opacity }} className={className}>
      {children}
    </motion.div>
  );
}

export default { useParallaxRef, ParallaxLayer };
