"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";

const roles = [
  ["all", "All roles"],
  ["BATTER", "Batters"],
  ["BOWLER", "Bowlers"],
  ["ALL_ROUNDER", "All-rounders"],
  ["WICKETKEEPER", "Keepers"]
];

export function FilterBar() {
  const router = useRouter();
  const params = useSearchParams();

  function update(key: string, value: string) {
    const next = new URLSearchParams(params.toString());
    if (!value || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    router.push(`/market?${next.toString()}`);
  }

  return (
    <div className="glass-panel grid gap-3 rounded-lg p-3 md:grid-cols-[1fr_repeat(4,auto)]">
      <label className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/38" />
        <input
          defaultValue={params.get("q") ?? ""}
          onKeyDown={(event) => {
            if (event.key === "Enter") update("q", event.currentTarget.value);
          }}
          className="h-11 w-full rounded-md border border-white/10 bg-white/7 pl-9 pr-3 text-sm text-white outline-none"
          placeholder="Search player, team, tag"
        />
      </label>
      <Select label="Role" value={params.get("role") ?? "all"} onChange={(value) => update("role", value)} options={roles} />
      <Select
        label="Price"
        value={params.get("priceBand") ?? "all"}
        onChange={(value) => update("priceBand", value)}
        options={[
          ["all", "All prices"],
          ["budget", "Budget"],
          ["mid", "Mid"],
          ["premium", "Premium"]
        ]}
      />
      <Select
        label="Risk"
        value={params.get("risk") ?? "all"}
        onChange={(value) => update("risk", value)}
        options={[
          ["all", "All risk"],
          ["low", "Low"],
          ["medium", "Medium"],
          ["high", "High"]
        ]}
      />
      <Select
        label="Sort"
        value={params.get("sort") ?? "wanted"}
        onChange={(value) => update("sort", value)}
        options={[
          ["wanted", "Most wanted"],
          ["avoided", "Most avoided"],
          ["controversial", "Debated"],
          ["form", "Form"],
          ["price", "Price"]
        ]}
      />
    </div>
  );
}

function Select({
  label,
  value,
  options,
  onChange
}: {
  label: string;
  value: string;
  options: string[][];
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-[11px] font-black uppercase tracking-wide text-white/42">
      {label}
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-md border border-white/10 bg-auction-navy px-3 text-sm font-bold normal-case tracking-normal text-white outline-none"
      >
        {options.map(([optionValue, optionLabel]) => (
          <option key={optionValue} value={optionValue}>
            {optionLabel}
          </option>
        ))}
      </select>
    </label>
  );
}
