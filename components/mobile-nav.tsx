"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, Crosshair, LineChart, Target, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/scout", label: "Scout", icon: Crosshair },
  { href: "/market", label: "Market", icon: Trophy },
  { href: "/targets", label: "Targets", icon: Target },
  { href: "/analytics", label: "Intel", icon: BarChart3 }
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-3 bottom-3 z-50 grid grid-cols-4 gap-1 rounded-lg border border-white/12 bg-auction-panel/92 p-1 shadow-glow backdrop-blur lg:hidden">
      {items.map((item) => {
        const Icon = item.icon;
        const active = pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              "flex h-12 flex-col items-center justify-center rounded-md text-[11px] font-bold text-white/54 transition",
              active && "bg-white text-auction-navy"
            )}
          >
            <Icon className="h-4 w-4" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
