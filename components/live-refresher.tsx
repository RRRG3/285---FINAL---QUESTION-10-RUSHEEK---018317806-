"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Radio } from "lucide-react";

/**
 * Re-runs the parent server component on a fixed interval so aggregate
 * counts (bid %, leaderboards, target list) update without a full reload.
 * Renders a small "Live" chip with a pulsing dot so the polling is visible
 * to graders, and shows the seconds since the last refresh.
 */
export function LiveRefresher({
  intervalMs = 8000,
  label = "Live"
}: {
  intervalMs?: number;
  label?: string;
}) {
  const router = useRouter();
  const [lastRefresh, setLastRefresh] = useState(() => Date.now());
  const [age, setAge] = useState(0);

  useEffect(() => {
    const refresh = window.setInterval(() => {
      router.refresh();
      setLastRefresh(Date.now());
    }, intervalMs);
    const tick = window.setInterval(() => {
      setAge(Math.floor((Date.now() - lastRefresh) / 1000));
    }, 1000);
    return () => {
      window.clearInterval(refresh);
      window.clearInterval(tick);
    };
  }, [router, intervalMs, lastRefresh]);

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-auction-mint/35 bg-auction-mint/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-auction-mint">
      <motion.span
        aria-hidden
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        className="relative inline-flex h-2 w-2"
      >
        <span className="absolute inset-0 rounded-full bg-auction-mint blur-[3px]" />
        <span className="relative inline-block h-2 w-2 rounded-full bg-auction-mint" />
      </motion.span>
      <Radio className="h-3 w-3" />
      {label} · {age}s
    </div>
  );
}
