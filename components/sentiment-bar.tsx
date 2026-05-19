import { cn } from "@/lib/utils";

export function SentimentBar({
  bidPercentage,
  className
}: {
  bidPercentage: number;
  className?: string;
}) {
  return (
    <div className={cn("h-2 overflow-hidden rounded-full bg-auction-danger/25", className)}>
      <div
        className="h-full rounded-full bg-gradient-to-r from-auction-mint to-auction-blue transition-all"
        style={{ width: `${bidPercentage}%` }}
      />
    </div>
  );
}
