"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType } from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo
} from "framer-motion";
import { Activity, BarChart3, ChevronsDown, Flame, Keyboard, Users } from "lucide-react";
import { BidPassControls } from "@/components/bid-pass-controls";
import { EmptyState } from "@/components/empty-state";
import { PlayerCard } from "@/components/player-card";
import { Button } from "@/components/ui/button";
import type { PlayerWithMarket, VoteDecision } from "@/types/auction";

const COMMIT_DISTANCE = 130;
const COMMIT_VELOCITY = 700;
const FLY_OUT_X = 720;
const FLY_OUT_Y = 720;
const FLY_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function SwipeDeck({
  initialPlayers,
  initialVotedCount,
  totalPlayers
}: {
  initialPlayers: PlayerWithMarket[];
  initialVotedCount: number;
  totalPlayers: number;
}) {
  const router = useRouter();
  const [players, setPlayers] = useState(initialPlayers);
  const [index, setIndex] = useState(0);
  const [busy, setBusy] = useState(false);
  const [streak, setStreak] = useState(0);
  const [flash, setFlash] = useState<VoteDecision | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-300, 0, 300], [-22, 0, 22]);
  const bidOverlayOpacity = useTransform(x, [30, 150], [0, 1]);
  const passOverlayOpacity = useTransform(x, [-150, -30], [1, 0]);
  const bidTint = useTransform(x, [0, 200], [0, 0.18]);
  const passTint = useTransform(x, [-200, 0], [0.18, 0]);
  // Holographic sheen — its X position follows the drag for a tactile, foil-card feel.
  const holoX = useTransform(x, [-300, 0, 300], ["-30%", "0%", "30%"]);
  const holoOpacity = useTransform(x, [-300, 0, 300], [0.65, 0.25, 0.65]);
  // Pull-down to results hint (matches the wireframe "swipe ↓ to open results").
  const pullHint = useTransform(y, [0, 180], [0, 1]);

  const activePlayer = players[index];
  const next1 = players[index + 1];
  const next2 = players[index + 2];
  const votedCount = initialVotedCount + index;
  const left = Math.max(0, totalPlayers - votedCount);

  function flashDecision(decision: VoteDecision) {
    setFlash(decision);
    if (flashTimer.current) clearTimeout(flashTimer.current);
    flashTimer.current = setTimeout(() => setFlash(null), 520);
  }

  async function commit(decision: VoteDecision, activeId: string) {
    setBusy(true);
    flashDecision(decision);
    setStreak((v) => (decision === "SKIP" ? 0 : v + 1));
    setIndex((v) => v + 1);
    // Reset motion values for the next card before it renders.
    x.set(0);
    y.set(0);

    const response = await fetch("/api/votes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId: activeId, decision })
    });

    if (!response.ok) {
      // Roll back optimistic update.
      setIndex((v) => Math.max(0, v - 1));
      setStreak((v) => Math.max(0, v - 1));
    }

    setBusy(false);
  }

  function programmaticDecide(decision: VoteDecision) {
    if (busy || !activePlayer) return;
    const activeId = activePlayer.id;
    const targetX = decision === "BID" ? FLY_OUT_X : decision === "PASS" ? -FLY_OUT_X : 0;
    const targetY = decision === "SKIP" ? FLY_OUT_Y : 0;
    setBusy(true);
    animate(x, targetX, { duration: 0.32, ease: FLY_EASE });
    animate(y, targetY, {
      duration: 0.32,
      ease: FLY_EASE,
      onComplete: () => {
        void commit(decision, activeId);
      }
    });
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (!activePlayer || busy) {
      animate(x, 0, { type: "spring", stiffness: 380, damping: 32 });
      animate(y, 0, { type: "spring", stiffness: 380, damping: 32 });
      return;
    }
    const fastRight = info.velocity.x > COMMIT_VELOCITY;
    const fastLeft = info.velocity.x < -COMMIT_VELOCITY;
    const farRight = info.offset.x > COMMIT_DISTANCE;
    const farLeft = info.offset.x < -COMMIT_DISTANCE;
    const farDown = info.offset.y > 180 && Math.abs(info.offset.x) < 80;

    if (farDown) {
      // Swipe down → open results (matches the assignment wireframe).
      animate(y, 0, { type: "spring", stiffness: 360, damping: 32 });
      animate(x, 0, { type: "spring", stiffness: 360, damping: 32 });
      router.push("/market");
      return;
    }

    if (farRight || fastRight) {
      const activeId = activePlayer.id;
      setBusy(true);
      animate(x, FLY_OUT_X, {
        duration: 0.26,
        ease: FLY_EASE,
        onComplete: () => void commit("BID", activeId)
      });
    } else if (farLeft || fastLeft) {
      const activeId = activePlayer.id;
      setBusy(true);
      animate(x, -FLY_OUT_X, {
        duration: 0.26,
        ease: FLY_EASE,
        onComplete: () => void commit("PASS", activeId)
      });
    } else {
      animate(x, 0, { type: "spring", stiffness: 420, damping: 36 });
      animate(y, 0, { type: "spring", stiffness: 420, damping: 36 });
    }
  }

  async function undo() {
    if (busy) return;
    setBusy(true);
    const response = await fetch("/api/votes/undo", { method: "POST" });
    if (response.ok) {
      const payload = await response.json();
      if (payload.removed) {
        setIndex((v) => Math.max(0, v - 1));
        setStreak((v) => Math.max(0, v - 1));
        x.set(0);
        y.set(0);
      }
    }
    setBusy(false);
  }

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || target?.isContentEditable) return;
      const key = event.key.toLowerCase();
      if (key === "b") {
        event.preventDefault();
        programmaticDecide("BID");
      } else if (key === "p") {
        event.preventDefault();
        programmaticDecide("PASS");
      } else if (key === "s") {
        event.preventDefault();
        programmaticDecide("SKIP");
      } else if ((event.metaKey || event.ctrlKey) && key === "z") {
        event.preventDefault();
        void undo();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  useEffect(() => {
    setPlayers(initialPlayers);
    setIndex(0);
    x.set(0);
    y.set(0);
  }, [initialPlayers, x, y]);

  useEffect(() => () => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
  }, []);

  const recent = useMemo(
    () => players.slice(Math.max(0, index - 4), index).reverse(),
    [players, index]
  );

  if (!activePlayer) {
    return (
      <EmptyState
        title="Board complete"
        body="Every player has a call from this account. Open Market to compare your auction room against the crowd."
      />
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <section className="grid gap-3 md:gap-4">
        <div className="grid grid-cols-3 gap-2 md:gap-3">
          <Metric icon={Users} label="Left" value={left} />
          <Metric icon={Flame} label="Streak" value={streak} />
          <Metric icon={Keyboard} label="Keys" value="B/P/S" />
        </div>

        <div className="relative mx-auto w-full max-w-[460px] touch-none select-none">
          {/* Pull-down hint chip — appears as the user drags the card downward */}
          <motion.div
            aria-hidden
            style={{ opacity: pullHint }}
            className="pointer-events-none absolute left-1/2 top-2 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-auction-mint/40 bg-auction-mint/15 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-auction-mint backdrop-blur-md"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Release to open market
          </motion.div>

          <div className="relative aspect-[3/4] w-full">
            {next2 && (
              <div
                key={`peek2-${next2.id}`}
                aria-hidden
                className="pointer-events-none absolute inset-0 origin-top"
                style={{
                  transform: "scale(0.88)",
                  opacity: 0.32,
                  filter: "blur(2px)"
                }}
              >
                <PlayerCard player={next2} compact />
              </div>
            )}

            {next1 && (
              <motion.div
                key={`peek1-${next1.id}`}
                aria-hidden
                className="pointer-events-none absolute inset-0 origin-top"
                initial={{ scale: 0.94, opacity: 0.55 }}
                animate={{ scale: 0.94, opacity: 0.7 }}
                transition={{ type: "spring", stiffness: 240, damping: 28 }}
              >
                <PlayerCard player={next1} compact />
              </motion.div>
            )}

            <motion.div
              key={activePlayer.id}
              className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
              style={{ x, y, rotate }}
              drag={busy ? false : true}
              dragElastic={0.65}
              dragMomentum={false}
              onDragEnd={handleDragEnd}
              initial={{ scale: 0.94, opacity: 0, y: 28 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 30 }}
            >
              <div className="relative h-full w-full no-touch-callout">
                <PlayerCard player={activePlayer} />

                {/* Holographic foil sheen — slides as you drag */}
                <motion.div
                  aria-hidden
                  className="holo-sheen pointer-events-none absolute inset-0 rounded-[28px]"
                  style={{ x: holoX, opacity: holoOpacity }}
                />

                {/* Color tints behind the overlay labels */}
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[28px] bg-auction-mint mix-blend-overlay"
                  style={{ opacity: bidTint }}
                />
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 rounded-[28px] bg-auction-danger mix-blend-overlay"
                  style={{ opacity: passTint }}
                />

                {/* BID stamp — appears when dragging right */}
                <motion.div
                  aria-hidden
                  style={{ opacity: bidOverlayOpacity }}
                  className="pointer-events-none absolute left-6 top-10 -rotate-12 rounded-md border-[3px] border-auction-mint bg-auction-mint/15 px-5 py-2 text-3xl font-black uppercase tracking-[0.18em] text-auction-mint backdrop-blur-sm shadow-bid"
                >
                  Bid
                </motion.div>

                {/* PASS stamp — appears when dragging left */}
                <motion.div
                  aria-hidden
                  style={{ opacity: passOverlayOpacity }}
                  className="pointer-events-none absolute right-6 top-10 rotate-12 rounded-md border-[3px] border-auction-danger bg-auction-danger/15 px-5 py-2 text-3xl font-black uppercase tracking-[0.18em] text-auction-danger backdrop-blur-sm shadow-pass"
                >
                  Pass
                </motion.div>
              </div>
            </motion.div>

            {/* Commit flash ring */}
            <AnimatePresence>
              {flash === "BID" && (
                <motion.div
                  key="bid-flash"
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 0.9, scale: 1.04 }}
                  exit={{ opacity: 0, scale: 1.12 }}
                  transition={{ duration: 0.45 }}
                  className="pointer-events-none absolute inset-0 rounded-[28px] border-2 border-auction-mint shadow-bid"
                />
              )}
              {flash === "PASS" && (
                <motion.div
                  key="pass-flash"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 0.85, scale: 1.02 }}
                  exit={{ opacity: 0, scale: 1.08 }}
                  transition={{ duration: 0.35 }}
                  className="pointer-events-none absolute inset-0 rounded-[28px] border-2 border-auction-danger shadow-pass"
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        <BidPassControls
          disabled={busy}
          onBid={() => programmaticDecide("BID")}
          onPass={() => programmaticDecide("PASS")}
          onSkip={() => programmaticDecide("SKIP")}
          onUndo={undo}
        />

        <p className="flex items-center justify-center gap-2 text-center text-[11px] uppercase tracking-[0.22em] text-white/45">
          Drag · Flick · B / P / S · Swipe down
          <ChevronsDown className="h-3.5 w-3.5 text-auction-mint/70" />
          for market
        </p>
      </section>

      <aside className="hidden content-start gap-4 xl:grid">
        <div className="glass-panel rounded-lg p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-white">Board pressure</h2>
            <Activity className="h-5 w-5 text-auction-gold" />
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-auction-pink via-auction-gold to-auction-mint transition-[width] duration-500"
              style={{ width: `${Math.round((votedCount / totalPlayers) * 100)}%` }}
            />
          </div>
          <p className="mt-3 text-sm text-white/58">
            {votedCount} scouted / {totalPlayers} total
          </p>
        </div>

        <div className="glass-panel rounded-lg p-5">
          <h2 className="text-lg font-black text-white">Recent decisions</h2>
          <div className="mt-4 grid gap-3">
            {recent.length === 0 ? (
              <p className="text-sm text-white/50">Your next calls will appear here.</p>
            ) : (
              recent.map((player) => (
                <div
                  key={player.id}
                  className="flex items-center gap-3 rounded-md border border-white/10 bg-white/5 p-2"
                >
                  <img
                    src={player.imageSvgPath}
                    alt=""
                    className="h-12 w-12 rounded-md object-cover"
                  />
                  <div>
                    <p className="text-sm font-black text-white">{player.name}</p>
                    <p className="text-xs text-white/48">{player.tags[0]}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <Button variant="ghost" onClick={() => window.location.assign("/market")}>
          Open market board
        </Button>
      </aside>
    </div>
  );
}

function Metric({
  icon: Icon,
  label,
  value
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
}) {
  return (
    <div className="glass-panel rounded-lg p-2.5 md:p-4">
      {/* compact on mobile: icon + value inline; full on desktop */}
      <div className="flex items-center gap-2 md:hidden">
        <Icon className="h-4 w-4 text-auction-gold" />
        <span className="text-[10px] font-black uppercase tracking-wide text-white/55">{label}</span>
        <span className="ml-auto text-base font-black text-white">{value}</span>
      </div>
      <div className="hidden md:block">
        <Icon className="h-5 w-5 text-auction-gold" />
        <p className="mt-3 text-xs uppercase tracking-wide text-white/42">{label}</p>
        <p className="mt-1 text-2xl font-black text-white">{value}</p>
      </div>
    </div>
  );
}
