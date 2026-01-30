// // import React from "react";
// // import {
// //   ResponsiveContainer, ComposedChart, Area, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend
// // } from "recharts";
// // import { gbTick, mbTick } from "../utils/formatters";

// // export default function SizesDualAxis({ data }) {
// //   return (
// //     <section>
// //       <h2>Data sizes over time (dual axes)</h2>
// //       <p className="subtle">CAN/TEL in GB (left), Event size in MB (right).</p>
// //       <div className="chart">
// //         <ResponsiveContainer width="100%" height={340}>
// //           <ComposedChart data={data}>
// //             <CartesianGrid strokeDasharray="3 3" />
// //             <XAxis dataKey="dateISO" />
// //             <YAxis yAxisId="left" tickFormatter={gbTick} />
// //             <YAxis yAxisId="right" orientation="right" tickFormatter={mbTick} />
// //             <Tooltip
// //               formatter={(value, name, ctx) => {
// //                 const row = ctx?.payload || {};
// //                 if (name === "Event Size (MB)") return [row.event_size_str, name];
// //                 if (name === "CAN Size (GB)") return [row.can_size_str, name];
// //                 if (name === "TEL Size (GB)") return [row.tel_size_str, name];
// //                 return [value, name];
// //               }}
// //             />
// //             <Legend />
// //             <Area yAxisId="left" dataKey="can_size_gb" name="CAN Size (GB)" stroke="#7f7f7f" fill="#7f7f7f33" />
// //             <Area yAxisId="left" dataKey="tel_size_gb" name="TEL Size (GB)" stroke="#9467bd" fill="#9467bd33" />
// //             <Line yAxisId="right" dataKey="event_size" name="Event Size (MB)" stroke="#ff7f0e" dot={false} strokeWidth={2} />
// //           </ComposedChart>
// //         </ResponsiveContainer>
// //       </div>
// //     </section>
// //   );
// // }

import React from "react";
import {
  ResponsiveContainer,
  ComposedChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Scatter
} from "recharts";
import { gbTick, mbTick } from "../utils/formatters";

export default function SizesDualAxisScatter({ data }) {
  return (
    <section>
      <h2>Data sizes over time (scatter, dual axes)</h2>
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

            {/* Scatter series */}
            <Scatter
              yAxisId="left"
              dataKey="can_size_gb"
              name="CAN Size (GB)"
              fill="#7f7f7f"
              shape="circle"
              // Optional: control dot size
              // If you want consistent size: isAnimationActive={false} and use shape props
            />
            <Scatter
              yAxisId="left"
              dataKey="tel_size_gb"
              name="TEL Size (GB)"
              fill="#9467bd"
              shape="circle"
            />
            <Scatter
              yAxisId="right"
              dataKey="event_size"
              name="Event Size (MB)"
              fill="#ff7f0e"
              shape="triangle"
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

// import React, { useMemo } from "react";
// import {
//   ResponsiveContainer,
//   PieChart,
//   Pie,
//   Cell,
//   Tooltip,
//   Legend
// } from "recharts";
// import { gbTick } from "../utils/formatters"; // using GB for CAN/TEL

// const COLORS = ["#7f7f7f", "#9467bd", "#ff7f0e"]; // CAN, TEL, Event(optional)

// export default function SizesPieLatest({ data, includeEvent = false }) {
//   // Build a pie dataset from the latest row
//   const pieData = useMemo(() => {
//     if (!data || data.length === 0) return [];
//     const latest = data[data.length - 1];
//     const rows = [
//       { name: "CAN Size (GB)", value: latest.can_size_gb ?? 0 },
//       { name: "TEL Size (GB)", value: latest.tel_size_gb ?? 0 }
//     ];
//     if (includeEvent) {
//       // Convert MB to GB for apples-to-apples
//       const eventGb = (latest.event_size ?? 0) / 1024;
//       rows.push({ name: "Event Size (GB)", value: eventGb });
//     }
//     return rows;
//   }, [data, includeEvent]);

//   return (
//     <section>
//       <h2>Data sizes (latest) — Pie</h2>
//       <p className="subtle">
//         Latest snapshot by source {includeEvent ? "(Event converted to GB)" : ""}.
//       </p>
//       <div className="chart">
//         <ResponsiveContainer width="100%" height={320}>
//           <PieChart>
//             <Tooltip
//               formatter={(value, name) => [gbTick(value), name]}
//             />
//             <Legend />
//             <Pie
//               data={pieData}
//               dataKey="value"
//               nameKey="name"
//               cx="50%"
//               cy="50%"
//               outerRadius={110}
//               label={({ name, value }) => `${name}: ${gbTick(value)}`}
//               isAnimationActive={false}
//             >
//               {pieData.map((entry, i) => (
//                 <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
//               ))}
//             </Pie>
//           </PieChart>
//         </ResponsiveContainer>
//       </div>
//     </section>
//   );
// }