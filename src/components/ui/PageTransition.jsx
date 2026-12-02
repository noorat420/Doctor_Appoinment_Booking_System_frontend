import { motion, useReducedMotion } from "framer-motion";

// Fade/slide wrapper for a page. Give it key={location.pathname} so each route animates in.
// With reduced motion, only the opacity changes (no movement).
export function PageTransition({ children, className }) {
  const reduce = useReducedMotion();
  const offset = reduce ? 0 : 10;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: offset }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -offset / 2, transition: { duration: 0.12 } }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
