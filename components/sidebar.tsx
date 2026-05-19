"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BarChart3, Crosshair, LogOut, Target, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchCommand } from "@/components/search-command";
import { cn } from "@/lib/utils";

const items = [
  { href: "/scout", label: "Scout", icon: Crosshair },
  { href: "/market", label: "Market", icon: Trophy },
  { href: "/targets", label: "Targets", icon: Target },
  { href: "/analytics", label: "Analytics", icon: BarChart3 }
];

export function Sidebar({ userName }: { userName: string }) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="hidden min-h-screen w-72 border-r border-white/10 bg-auction-navy/82 p-5 backdrop-blur lg:fixed lg:left-0 lg:top-0 lg:block">
      <Link href="/" className="block">
        <p className="text-xs font-black uppercase tracking-[0.26em] text-auction-gold">IPL command room</p>
        <h1 className="mt-2 font-display text-4xl font-black text-white">Auction XI</h1>
      </Link>

      <SearchCommand />

      <nav className="mt-6 grid gap-2">
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-3 text-sm font-bold text-white/62 transition hover:bg-white/8 hover:text-white",
                active && "bg-white text-auction-navy hover:bg-white hover:text-auction-navy"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="absolute bottom-5 left-5 right-5">
        <div className="rounded-lg border border-white/10 bg-white/5 p-3">
          <p className="text-xs uppercase tracking-wide text-white/42">Logged in</p>
          <p className="mt-1 font-bold text-white">{userName}</p>
        </div>
        <Button variant="ghost" className="mt-3 w-full" onClick={logout}>
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
