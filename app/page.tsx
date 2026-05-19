import Link from "next/link";
import { ArrowRight, BarChart3, Crosshair, Target } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="stadium-lights min-h-screen overflow-hidden">
      <section className="mx-auto grid min-h-screen max-w-7xl content-center gap-10 px-5 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <div className="relative z-10">
          <p className="text-xs font-black uppercase tracking-[0.32em] text-auction-gold">
            IPL auction command room
          </p>
          <h1 className="mt-5 max-w-4xl font-display text-6xl font-black leading-[0.95] text-white md:text-8xl">
            Bid. Pass. Build your XI.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-white/66">
            Scout a 120-player auction pool, compare your calls with the crowd, and surface high-confidence
            targets before the room overpays.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex h-14 items-center justify-center gap-2 rounded-md bg-auction-mint px-6 text-base font-bold text-auction-navy shadow-bid transition hover:brightness-110"
            >
              Enter demo
              <ArrowRight className="h-5 w-5" />
            </Link>
            <Link
              href="/market"
              className="inline-flex h-14 items-center justify-center rounded-md border border-white/10 bg-white/5 px-6 text-base font-bold text-white transition hover:bg-white/10"
            >
              View market
            </Link>
          </div>
        </div>

        <div className="relative z-10 min-h-[520px]">
          <div className="absolute inset-0 rotate-2 rounded-lg border border-auction-gold/30 bg-auction-gold/10" />
          <div className="glass-panel relative h-full rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-white/42">Live board</p>
                <h2 className="mt-1 text-2xl font-black text-white">Auction pulse</h2>
              </div>
              <div className="rounded-md bg-auction-mint px-3 py-2 text-sm font-black text-auction-navy">
                68% bid
              </div>
            </div>
            <div className="mt-8 grid gap-4">
              {[
                ["Scout", "Swipe through premium player cards", Crosshair],
                ["Market", "See crowd sentiment and controversy", BarChart3],
                ["Targets", "Find players you and the room agree on", Target]
              ].map(([title, body, Icon]) => (
                <div key={title as string} className="rounded-lg border border-white/10 bg-white/7 p-5">
                  <Icon className="h-6 w-6 text-auction-gold" />
                  <h3 className="mt-4 text-xl font-black text-white">{title as string}</h3>
                  <p className="mt-2 text-sm leading-6 text-white/58">{body as string}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
