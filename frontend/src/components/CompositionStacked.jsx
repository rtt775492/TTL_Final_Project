// import React from "react";
// import {
//   ResponsiveContainer, BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend
// } from "recharts";
// import { numberTick, fmtIN } from "../utils/formatters";

// export default function CompositionStacked({ data }) {
//   return (
//     <section>
//       <h2>Daily composition</h2>
//       <p className="subtle">Stacked bars show the split across CAN/TEL/Event per day.</p>
//       <div className="chart">
//         <ResponsiveContainer width="100%" height={320}>
//           <BarChart data={data}>
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="dateISO" />
//             <YAxis tickFormatter={numberTick} />
//             <Tooltip formatter={(v) => fmtIN(v)} />
//             <Legend />
//             <Bar dataKey="can_count" name="CAN" stackId="counts" fill="#1f77b4" />
//             <Bar dataKey="tel_count" name="TEL" stackId="counts" fill="#2ca02c" />
//             <Bar dataKey="event_count" name="Event" stackId="counts" fill="#d62728" />
//           </BarChart>
//         </ResponsiveContainer>
//       </div>
//     </section>
//   );
// }

import React from "react";
import {
  ResponsiveContainer, ComposedChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend
} from "recharts";
import { numberTick, fmtIN } from "../utils/formatters";

export default function CompositionGroupedSplitAxes({ data }) {
  return (
    <section>
      <h2>Daily composition — Grouped (split axes)</h2>
      <p className="subtle">CAN on left axis; TEL & Event on right axis.</p>
      <div className="chart">
        <ResponsiveContainer width="100%" height={320}>
          <ComposedChart
            data={data}
            margin={{ top: 10, right: 24, left: 0, bottom: 10 }}
            barCategoryGap={12}
            barGap={2}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateISO" />
            <YAxis yAxisId="left"  tickFormatter={numberTick} />
            <YAxis yAxisId="right" orientation="right" tickFormatter={numberTick} />
            <Tooltip formatter={(v) => fmtIN(v)} />
            <Legend />
            <Bar yAxisId="left"  dataKey="can_count"   name="CAN"   fill="#1f77b4" />
            <Bar yAxisId="right" dataKey="tel_count"   name="TEL"   fill="#2ca02c" />
            <Bar yAxisId="right" dataKey="event_count" name="Event" fill="#d62728" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
