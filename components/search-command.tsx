"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Command, Search } from "lucide-react";
import type { PlayerWithMarket } from "@/types/auction";

export function SearchCommand() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [players, setPlayers] = useState<PlayerWithMarket[]>([]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    fetch(`/api/players?q=${encodeURIComponent(query)}`)
      .then((response) => response.json())
      .then((payload) => setPlayers(payload.players?.slice(0, 8) ?? []))
      .catch(() => setPlayers([]));
  }, [open, query]);

  function openPlayer(id: string) {
    setOpen(false);
    router.push(`/players/${id}`);
  }

  return (
    <>
      <button
        className="mt-8 flex w-full items-center gap-3 rounded-md border border-white/10 bg-white/5 px-3 py-3 text-left text-sm text-white/64"
        onClick={() => setOpen(true)}
        type="button"
      >
        <Search className="h-4 w-4 text-auction-blue" />
        Search players
        <span className="ml-auto inline-flex items-center gap-1 rounded border border-white/10 px-1.5 py-0.5 text-[10px]">
          <Command className="h-3 w-3" /> K
        </span>
      </button>

      {open && (
        <div className="fixed inset-0 z-[80] bg-black/60 p-4 backdrop-blur" onClick={() => setOpen(false)}>
          <div
            className="glass-panel mx-auto mt-20 max-w-2xl overflow-hidden rounded-lg"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <Search className="h-5 w-5 text-auction-gold" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="h-12 flex-1 bg-transparent text-lg font-bold text-white outline-none"
                placeholder="Search auction pool"
              />
            </div>
            <div className="max-h-[420px] overflow-auto p-2">
              {players.map((player) => (
                <button
                  key={player.id}
                  className="flex w-full items-center gap-3 rounded-md p-3 text-left hover:bg-white/8"
                  onClick={() => openPlayer(player.id)}
                  type="button"
                >
                  <img src={player.imageSvgPath} alt="" className="h-12 w-12 rounded-md object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-black text-white">{player.name}</p>
                    <p className="text-sm text-white/48">{player.tags[0]} / {player.bidPercentage}% bid</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
