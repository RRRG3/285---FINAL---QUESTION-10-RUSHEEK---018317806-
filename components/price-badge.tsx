import { Badge } from "@/components/ui/badge";
import { formatCurrencyLakhs } from "@/lib/utils";

export function PriceBadge({ value }: { value: number }) {
  return <Badge className="border-auction-gold/40 bg-auction-gold/10 text-auction-gold">{formatCurrencyLakhs(value)}</Badge>;
}
