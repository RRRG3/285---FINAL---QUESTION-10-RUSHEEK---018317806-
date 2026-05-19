import type { PlayerRole } from "@/types/auction";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const labels: Record<PlayerRole, string> = {
  BATTER: "Batter",
  BOWLER: "Bowler",
  ALL_ROUNDER: "All-rounder",
  WICKETKEEPER: "Wicketkeeper"
};

const colors: Record<PlayerRole, string> = {
  BATTER: "border-auction-gold/40 bg-auction-gold/12 text-auction-gold",
  BOWLER: "border-auction-blue/40 bg-auction-blue/12 text-auction-blue",
  ALL_ROUNDER: "border-auction-mint/40 bg-auction-mint/12 text-auction-mint",
  WICKETKEEPER: "border-auction-pink/40 bg-auction-pink/12 text-auction-pink"
};

export function RoleBadge({ role, className }: { role: PlayerRole; className?: string }) {
  return <Badge className={cn(colors[role], className)}>{labels[role]}</Badge>;
}

export function roleLabel(role: PlayerRole) {
  return labels[role];
}
