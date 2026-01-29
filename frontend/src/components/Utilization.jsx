import React from "react";
import {
  ResponsiveContainer, LineChart, Line, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend
} from "recharts";

export default function Utilization({ data }) {
  const percent = (n) => `${(Number(n) * 100).toFixed(0)}%`;

  // Build % for stacked chart: Driven% and Idle%
  const percentData = data.map((d) => ({
    ...d,
    driven_pct: d.driven_ratio,       // 0..1
    idle_pct: Math.max(0, 1 - d.driven_ratio),
  }));

  return (
    <section>
      <h2>Vehicle utilization</h2>
      <p className="subtle">Line: utilization %. Stacked: driven% vs idle%.</p>

      {/* Utilization % over time (Line) */}
      <div className="chart">
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateISO" />
            <YAxis tickFormatter={percent} domain={[0, 1]} />
            <Tooltip formatter={(v) => percent(v)} />
            <Legend />
            <Line dataKey="driven_ratio" name="Driven %" stroke="#2ca02c" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Driven% vs Idle% (Stacked %) */}
      <div className="chart">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={percentData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateISO" />
            <YAxis tickFormatter={percent} domain={[0, 1]} />
            <Tooltip formatter={(v) => percent(v)} />
            <Legend />
            <Bar dataKey="driven_pct" name="Driven %" stackId="u" fill="#2ca02c" />
            <Bar dataKey="idle_pct" name="Idle %" stackId="u" fill="#20a7e1" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}