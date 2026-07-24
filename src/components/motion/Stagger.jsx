import { motion } from 'motion/react';
import { staggerContainer, fadeInUp } from './variants.js';

// mode="inView": entrance plays once when scrolled into view (content that mounts once, e.g. Home sections).
// mode="mount": entrance plays on every mount (grids that re-render in place, e.g. ToolExplorer results) —
// pass a `itemKey` that changes with the result set (filters/page) so it replays per new result batch.
export default function Stagger({ children, className, mode = 'inView', staggerChildren = 0.06, itemKey }) {
  const container = staggerContainer(staggerChildren);

  if (mode === 'mount') {
    return (
      <motion.div key={itemKey} className={className} initial="hidden" animate="show" variants={container}>
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10% 0px' }} variants={container}>
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, className, variant = fadeInUp }) {
  return (
    <motion.div className={className} variants={variant}>
      {children}
    </motion.div>
  );
}
