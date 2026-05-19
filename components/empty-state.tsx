import { BadgeAlert } from "lucide-react";

export function EmptyState({ title, body }: { title: string; body: string }) {
  return (
    <div className="glass-panel grid min-h-[260px] place-items-center rounded-lg p-8 text-center">
      <div>
        <BadgeAlert className="mx-auto h-9 w-9 text-auction-gold" />
        <h3 className="mt-4 text-xl font-black text-white">{title}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-white/58">{body}</p>
      </div>
    </div>
  );
}
