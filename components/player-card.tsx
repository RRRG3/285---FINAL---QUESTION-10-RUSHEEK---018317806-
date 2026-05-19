import { Sparkles } from "lucide-react";
import { PriceBadge } from "@/components/price-badge";
import { RoleBadge } from "@/components/role-badge";
import { SentimentBar } from "@/components/sentiment-bar";
import { StatPill } from "@/components/stat-pill";
import type { PlayerWithMarket } from "@/types/auction";

export function PlayerCard({
  player,
  compact = false
}: {
  player: PlayerWithMarket;
  compact?: boolean;
}) {
  return (
    <article
      className="group relative h-full w-full overflow-hidden rounded-[28px] border border-white/10 bg-auction-panel shadow-[0_30px_80px_rgba(0,0,0,0.55)]"
      style={{ aspectRatio: "3/4" }}
    >
      {/* Full-bleed portrait artwork */}
      <img
        src={player.imageSvgPath}
        alt={`${player.name} auction card`}
        draggable={false}
        className="absolute inset-0 h-full w-full select-none object-cover"
      />

      {/* Top scrim for readability of role + crowd chip */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/55 via-black/15 to-transparent" />

      {/* Bottom scrim — heavier — holds the info overlay */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%] bg-gradient-to-t from-black/90 via-black/65 to-transparent" />

      {/* Top row: role badge + price + crowd chip */}
      <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <RoleBadge role={player.role} />
          <PriceBadge value={player.basePrice} />
        </div>
        <div className="flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3 py-1.5 backdrop-blur-md">
          <Sparkles className="h-3.5 w-3.5 text-auction-mint" />
          <div className="text-right leading-none">
            <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-white/60">Crowd</p>
            <p className="text-sm font-black text-auction-mint">{player.bidPercentage}%</p>
          </div>
        </div>
      </div>

      {/* Bottom info overlay */}
      <div className="absolute inset-x-0 bottom-0 p-5">
        <p className="text-[10px] font-black uppercase tracking-[0.28em] text-auction-gold">
          {player.tags[0]}
        </p>
        <h2 className="mt-1 font-display text-[40px] font-black leading-[0.95] text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
          {player.name}
        </h2>
        <p className="mt-1 text-sm font-bold text-white/75">
          {player.nationality} · Age {player.age} · {player.previousTeam}
        </p>

        {!compact && (
          <>
            <p className="mt-3 text-[13px] leading-5 text-white/72">{player.scoutingBlurb}</p>

            <div className="mt-4">
              <SentimentBar bidPercentage={player.bidPercentage} />
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              <StatPill label="Form" value={player.formRating} />
              <StatPill label="Risk" value={player.riskRating} />
              <StatPill label="SR" value={player.strikeRate} />
              <StatPill label="Tier" value={player.valueTier} />
            </div>

            <div className="mt-3 flex items-center justify-between text-[11px] text-white/55">
              <span>
                {player.battingStyle} · {player.bowlingStyle}
              </span>
              <span>
                {player.runs} runs · {player.wickets} wkts
              </span>
            </div>
          </>
        )}
      </div>
    </article>
  );
}
