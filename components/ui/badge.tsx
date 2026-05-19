import { cn } from "@/lib/utils";

export function Badge({
  children,
  className
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border border-white/10 bg-white/8 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-white/80",
        className
      )}
    >
      {children}
    </span>
  );
}
