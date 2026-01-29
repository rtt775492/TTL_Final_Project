import React from "react";
import {
  ResponsiveContainer, ComposedChart, Area, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend
} from "recharts";
import { gbTick, mbTick } from "../utils/formatters";

export default function SizesDualAxis({ data }) {
  return (
    <section>
      <h2>Data sizes over time (dual axes)</h2>
      <p className="subtle">CAN/TEL in GB (left), Event size in MB (right).</p>
      <div className="chart">
        <ResponsiveContainer width="100%" height={340}>
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateISO" />
            <YAxis yAxisId="left" tickFormatter={gbTick} />
            <YAxis yAxisId="right" orientation="right" tickFormatter={mbTick} />
            <Tooltip
              formatter={(value, name, ctx) => {
                const row = ctx?.payload || {};
                if (name === "Event Size (MB)") return [row.event_size_str, name];
                if (name === "CAN Size (GB)") return [row.can_size_str, name];
                if (name === "TEL Size (GB)") return [row.tel_size_str, name];
                return [value, name];
              }}
            />
            <Legend />
            <Area yAxisId="left" dataKey="can_size_gb" name="CAN Size (GB)" stroke="#7f7f7f" fill="#7f7f7f33" />
            <Area yAxisId="left" dataKey="tel_size_gb" name="TEL Size (GB)" stroke="#9467bd" fill="#9467bd33" />
            <Line yAxisId="right" dataKey="event_size" name="Event Size (MB)" stroke="#ff7f0e" dot={false} strokeWidth={2} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}