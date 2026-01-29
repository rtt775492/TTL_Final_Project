// import React from "react";
// import {
//   ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ReferenceLine, Cell
// } from "recharts";
// import { gbTick } from "../utils/formatters";

// /**
//  * We plot diffs for CAN/TEL/EVENT on the same Y axis (in GB).
//  * Event diff is converted to GB during normalization.
//  */
// export default function SizeDiffsDiverging({ data }) {
//   const green = "#2ca02c";
//   const red = "#d62728";

//   return (
//     <section>
//       <h2>Day‑over‑day size change (Δ, GB)</h2>
//       <p className="subtle">Green = positive growth, Red = negative. Baseline at 0.</p>
//       <div className="chart">
//         <ResponsiveContainer width="100%" height={300}>
//           <BarChart data={data}>
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="dateISO" />
//             <YAxis tickFormatter={gbTick} />
//             <Tooltip
//               formatter={(v, name, ctx) => {
//                 const row = ctx?.payload || {};
//                 const map = {
//                   "Δ CAN Size (GB)": row.can_size_diff_str,
//                   "Δ TEL Size (GB)": row.tel_size_diff_str,
//                   "Δ Event Size (GB)": row.event_size_diff_str,
//                 };
//                 return [map[name] ?? `${Number(v).toFixed(4)} GB`, name];
//               }}
//             />
//             <Legend />
//             <ReferenceLine y={0} stroke="#888" />

//             {/* CAN diff */}
//             <Bar dataKey="can_size_diff_gb" name="Δ CAN Size (GB)">
//               {data.map((row, i) => (
//                 <Cell key={`can-${i}`} fill={(row.can_size_diff_gb || 0) >= 0 ? green : red} />
//               ))}
//             </Bar>

//             {/* TEL diff */}
//             <Bar dataKey="tel_size_diff_gb" name="Δ TEL Size (GB)">
//               {data.map((row, i) => (
//                 <Cell key={`tel-${i}`} fill={(row.tel_size_diff_gb || 0) >= 0 ? green : red} />
//               ))}
//             </Bar>

//             {/* EVENT diff (converted to GB) */}
//             <Bar dataKey="event_size_diff_gb" name="Δ Event Size (GB)">
//               {data.map((row, i) => (
//                 <Cell key={`evt-${i}`} fill={(row.event_size_diff_gb || 0) >= 0 ? green : red} />
//               ))}
//             </Bar>
//           </BarChart>
//         </ResponsiveContainer>
//       </div>
//     </section>
//   );
// }


import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine
} from "recharts";
import { gbTick } from "../utils/formatters";

export default function SizeDiffsLine({ data }) {
  return (
    <section>
      <h2>Day‑over‑day size change — Line (Δ, GB)</h2>
      <p className="subtle">Zero baseline with fixed range −5 GB to +15 GB.</p>

      <div className="chart">
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={data} margin={{ top: 10, right: 24, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateISO" />
            <YAxis
              domain={[-5, 15]}          // 👈 fixed axis from -5 to +15 GB
              tickFormatter={gbTick}
              allowDecimals
            />
            <Tooltip
              formatter={(value, name, ctx) => {
                const row = ctx?.payload || {};
                const map = {
                  "Δ CAN Size (GB)": row.can_size_diff_str,
                  "Δ TEL Size (GB)": row.tel_size_diff_str,
                  "Δ Event Size (GB)": row.event_size_diff_str,
                };
                // Fallback: show numeric with 4 decimals and GB suffix
                return [map[name] ?? `${Number(value).toFixed(4)} GB`, name];
              }}
            />
            <Legend />
            <ReferenceLine y={0} stroke="#888" />

            {/* Lines */}
            <Line
              type="monotone"
              dataKey="can_size_diff_gb"
              name="Δ CAN Size (GB)"
              stroke="#1f77b4"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="tel_size_diff_gb"
              name="Δ TEL Size (GB)"
              stroke="#2ca02c"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
            <Line
              type="monotone"
              dataKey="event_size_diff_gb"
              name="Δ Event Size (GB)"
              stroke="#d62728"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}