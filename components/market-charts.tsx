"use client";

import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MarketAnalytics } from "@/types/auction";

export function MarketCharts({ analytics }: { analytics: MarketAnalytics }) {
  const pieData = [
    { name: "Bid", value: analytics.bidCount, color: "#28f2a6" },
    { name: "Pass", value: analytics.passCount, color: "#ff6b4a" },
    { name: "Skip", value: analytics.skipCount, color: "#29a7ff" }
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="glass-panel h-80 rounded-lg p-5">
        <h3 className="text-lg font-black text-white">Market sentiment</h3>
        <ResponsiveContainer width="100%" height="86%">
          <PieChart>
            <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={94}>
              {pieData.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={{ background: "#101b2d", border: "1px solid rgba(255,255,255,0.12)" }} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="glass-panel h-80 rounded-lg p-5">
        <h3 className="text-lg font-black text-white">Role pool</h3>
        <ResponsiveContainer width="100%" height="86%">
          <BarChart data={analytics.roleDistribution}>
            <CartesianGrid stroke="rgba(255,255,255,0.08)" />
            <XAxis dataKey="role" tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 11 }} />
            <YAxis tick={{ fill: "rgba(255,255,255,0.55)", fontSize: 11 }} />
            <Tooltip contentStyle={{ background: "#101b2d", border: "1px solid rgba(255,255,255,0.12)" }} />
            <Bar dataKey="count" fill="#ffcc4d" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
