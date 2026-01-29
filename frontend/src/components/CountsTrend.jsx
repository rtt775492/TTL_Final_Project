import React from "react";
import {
  ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Brush
} from "recharts";
import { numberTick, fmtIN } from "../utils/formatters";

export default function CountsTrend({ data }) {
  return (
    <section>
      <h2>Counts over time</h2>
      <p className="subtle">Multi-series line: CAN, TEL, Event counts by date.</p>
      <div className="chart">
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateISO" />
            <YAxis tickFormatter={numberTick} />
            <Tooltip formatter={(v) => fmtIN(v)} />
            <Legend />
            <Line dataKey="can_count" name="CAN Count" stroke="#1f77b4" dot={false} strokeWidth={2} />
            <Line dataKey="tel_count" name="TEL Count" stroke="#2ca02c" dot={false} strokeWidth={2} />
            <Line dataKey="event_count" name="Event Count" stroke="#d62728" dot={false} strokeWidth={2} />
            <Brush dataKey="dateISO" height={24} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}