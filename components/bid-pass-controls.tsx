"use client";

import { RotateCcw, SkipForward, ThumbsDown, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BidPassControls({
  onBid,
  onPass,
  onSkip,
  onUndo,
  disabled
}: {
  onBid: () => void;
  onPass: () => void;
  onSkip: () => void;
  onUndo: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
      <button
        type="button"
        disabled={disabled}
        onClick={onPass}
        title="Pass (P)"
        className="group relative inline-flex h-16 items-center justify-center gap-3 overflow-hidden rounded-lg border border-auction-danger/60 bg-gradient-to-r from-auction-danger/95 to-rose-500/90 text-base font-black uppercase tracking-[0.18em] text-white shadow-pass transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <ThumbsDown className="h-5 w-5" />
        Pass
        <span className="absolute right-3 top-1.5 text-[10px] font-bold tracking-widest text-white/70">
          P
        </span>
      </button>

      <div className="flex gap-2">
        <Button
          variant="ghost"
          size="lg"
          disabled={disabled}
          onClick={onSkip}
          title="Skip (S)"
          aria-label="Skip"
          className="h-16 w-14"
        >
          <SkipForward className="h-5 w-5" />
        </Button>
        <Button
          variant="ghost"
          size="lg"
          onClick={onUndo}
          title="Undo (⌘Z)"
          aria-label="Undo"
          className="h-16 w-14"
        >
          <RotateCcw className="h-5 w-5" />
        </Button>
      </div>

      <button
        type="button"
        disabled={disabled}
        onClick={onBid}
        title="Bid (B)"
        className="group relative inline-flex h-16 items-center justify-center gap-3 overflow-hidden rounded-lg border border-auction-mint/60 bg-gradient-to-r from-auction-mint/95 to-emerald-400/90 text-base font-black uppercase tracking-[0.18em] text-auction-navy shadow-bid transition hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Trophy className="h-5 w-5" />
        Bid
        <span className="absolute right-3 top-1.5 text-[10px] font-bold tracking-widest text-auction-navy/70">
          B
        </span>
      </button>
    </div>
  );
}
