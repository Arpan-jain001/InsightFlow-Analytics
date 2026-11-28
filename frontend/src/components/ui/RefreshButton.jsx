import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, RefreshCw } from "lucide-react";

/**
 * Animated refresh button.
 *  - hover: icon tilts and the button glows
 *  - click: ripple + icon spins (at least 0.9s so it never feels broken), then morphs into a check mark
 *  - works with async onClick, or with a `loading` prop
 */
const RefreshButton = ({ onClick, loading = false, label, className = "", title = "Refresh" }) => {
  const [spin, setSpin] = useState(false);
  const [done, setDone] = useState(false);
  const [ripple, setRipple] = useState(0);
  const timers = useRef([]);
  const busy = spin || loading;

  const handle = async () => {
    if (busy) return;
    timers.current.forEach(clearTimeout); timers.current = [];
    setDone(false); setSpin(true); setRipple((k) => k + 1);
    const t0 = Date.now();
    try { await onClick?.(); } catch { /* the page shows its own error */ }
    const wait = Math.max(0, 900 - (Date.now() - t0));
    timers.current.push(setTimeout(() => {
      setSpin(false); setDone(true);
      timers.current.push(setTimeout(() => setDone(false), 1500));
    }, wait));
  };

  return (
    <motion.button type="button" onClick={handle} title={title} aria-label={title} aria-busy={busy}
      whileHover={{ y: -1 }} whileTap={{ scale: 0.92 }}
      className={`group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-xl border px-3 py-2 text-[12.5px] shadow-sm font-bold transition-colors
        ${done ? "border-[#2bb89a]/50 bg-[#a1f4e6]/40 text-[#0b6b58]" : "border-[#ececf3] bg-white text-[#6b6b80] hover:border-[#f67963]/60 hover:bg-[#fff1ee] hover:text-[#e5604a]"} ${className}`}>
      {busy && <span className="pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-[#f67963]/15 to-transparent animate-[if-shimmer_1.2s_ease-in-out_infinite]" />}
      <AnimatePresence>
        <motion.span key={ripple} initial={{ scale: 0, opacity: 0.5 }} animate={{ scale: 3, opacity: 0 }} transition={{ duration: 0.7 }}
          className="pointer-events-none absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f67963]/50" />
      </AnimatePresence>
      <span className="relative grid h-4 w-4 place-items-center">
        <AnimatePresence mode="wait" initial={false}>
          {done ? (
            <motion.span key="ok" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: "spring", stiffness: 420, damping: 18 }}><Check className="h-4 w-4" strokeWidth={3} /></motion.span>
          ) : (
            <motion.span key="rf" animate={busy ? { rotate: 360 } : { rotate: 0 }} transition={busy ? { repeat: Infinity, duration: 0.8, ease: "linear" } : { type: "spring", stiffness: 200, damping: 14 }}
              className="block transition-transform duration-500 group-hover:rotate-[120deg]"><RefreshCw className="h-4 w-4" /></motion.span>
          )}
        </AnimatePresence>
      </span>
      {label && <span className="relative">{done ? "Updated" : busy ? "Refreshing…" : label}</span>}
    </motion.button>
  );
};
export default RefreshButton;
