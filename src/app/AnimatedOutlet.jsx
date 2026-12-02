import { useState } from "react";
import { useLocation, useOutlet } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import { PageTransition } from "../components/ui/PageTransition";

// Freezes the outlet element for this key, so the *old* page keeps rendering
// while it animates out (a live <Outlet/> would swap to the new page instantly).
function FrozenOutlet() {
  const outlet = useOutlet();
  const [frozen] = useState(outlet);
  return frozen;
}

/** Route outlet with fade/slide transitions between child pages. */
export function AnimatedOutlet({ className }) {
  const { pathname } = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <PageTransition key={pathname} className={className}>
        <FrozenOutlet />
      </PageTransition>
    </AnimatePresence>
  );
}
