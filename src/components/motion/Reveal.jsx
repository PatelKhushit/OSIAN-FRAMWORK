import { motion } from 'motion/react';
import { fadeInUp } from './variants.js';

export default function Reveal({ children, variant = fadeInUp, className }) {
  return (
    <motion.div className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-10% 0px' }} variants={variant}>
      {children}
    </motion.div>
  );
}
