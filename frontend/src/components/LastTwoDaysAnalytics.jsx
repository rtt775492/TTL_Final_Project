// import React, { useMemo, useState } from "react";
// import "./styles/LastTwoDaysAnalytics.css";

// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   CartesianGrid,
//   XAxis,
//   YAxis,
//   Tooltip,
// } from "recharts";

// const FIELD_LABELS = {
//   can_count: "CAN Count",
//   tel_count: "TEL Count",
//   event_count: "Event Count",
//   can_size_gb: "CAN Size (GB)",
//   tel_size_gb: "TEL Size (GB)",
//   event_size: "Event Size",
//   driven_veh: "Driven Vehicles",
//   total_veh: "Total Vehicles",
//   driven_ratio: "Driven Ratio",
// };

// export default function LastTwoDaysAnalytics({ data }) {
//   const [selectedKey, setSelectedKey] = useState("can_count");

//   const formatYAxis = (value) => {
//   if (value >= 1e12) return (value / 1e12).toFixed(1) + "T";
//   if (value >= 1e9) return (value / 1e9).toFixed(1) + "B";
//   if (value >= 1e6) return (value / 1e6).toFixed(1) + "M";
//   if (value >= 1e3) return (value / 1e3).toFixed(1) + "K";
//   return value;
// };

//   // Get last 2 days dynamically
//   const lastTwoDays = useMemo(() => {
//     if (!data || data.length < 2) return [];
//     return data.slice(-2); // already sorted
//   }, [data]);

//   if (lastTwoDays.length < 2) return null;

//   const latest = lastTwoDays[1];
//   const previous = lastTwoDays[0];

//   return (
//     <section style={{ marginBottom: "35px" }}>
//       {/* Header + Dropdown */}
//       <div
//         style={{
//           display: "flex",
//           justifyContent: "space-between",
//           alignItems: "center",
//         }}
//       >
//         <h2>Last 2 Days Comparison</h2>

//         <select
//           value={selectedKey}
//           onChange={(e) => setSelectedKey(e.target.value)}
//           style={{
//             padding: "6px 10px",
//             borderRadius: "6px",
//             border: "1px solid #ccc",
//             background: "#fff",
//           }}
//         >
//           {Object.keys(FIELD_LABELS).map((key) => (
//             <option key={key} value={key}>
//               {FIELD_LABELS[key]}
//             </option>
//           ))}
//         </select>
//       </div>

//       {/* Bar Graph (ONLY selected metric) */}
//       {/* <div className="chart">
//         <ResponsiveContainer width="100%" height={300}>
//           <BarChart data={lastTwoDays} barCategoryGap="40%">
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="dateISO" />
//             <YAxis />
//             <Tooltip />
//             <Bar
//               dataKey={selectedKey}
//               fill="#1f77b4"
//               barSize={100}                 // 👈 thinner bar width
//               radius={[6, 6, 0, 0]}
//             />
//           </BarChart>
//         </ResponsiveContainer>
//       </div> */}

//         <div className="chart">
//             <ResponsiveContainer width="100%" height={350}>
//                 <BarChart data={lastTwoDays} barCategoryGap="50%">
//                 <CartesianGrid strokeDasharray="3 3" />
//                 <XAxis dataKey="dateISO" />
//                 <YAxis 
//                     tickFormatter={formatYAxis} 
//                     width={90}
//                 />
//                 <Tooltip formatter={(v) => formatYAxis(v)} />
//                 <Bar
//                     dataKey={selectedKey}
//                     fill="#1f77b4"
//                     barSize={24}               // thinner bars
//                     radius={[6, 6, 0, 0]}
//                 />
//                 </BarChart>
//             </ResponsiveContainer>
//         </div>


//       {/* Full Comparison Table (ALL metrics) */}
//       <div style={{ marginTop: "18px", overflowX: "auto" }}>
//         <table style={{ width: "100%", borderCollapse: "collapse" }}>
//           <thead>
//             <tr style={{ background: "#f5f5f5" }}>
//               <th style={th}>Metric</th>
//               <th style={th}>Latest ({latest.dateISO})</th>
//               <th style={th}>Previous ({previous.dateISO})</th>
//               <th style={th}>Difference</th>
//               <th style={th}>% Change</th>
//             </tr>
//           </thead>

//           <tbody>
//             {Object.keys(FIELD_LABELS).map((key) => {
//               const latestVal = Number(latest[key] || 0);
//               const prevVal = Number(previous[key] || 0);
//               const diff = latestVal - prevVal;
//               const pct = prevVal !== 0 ? (diff / prevVal) * 100 : 0;

//               return (
//                 <tr key={key}>
//                   <td style={td}>{FIELD_LABELS[key]}</td>

//                   <td style={td}>{latestVal.toLocaleString()}</td>

//                   <td style={td}>{prevVal.toLocaleString()}</td>

//                   <td style={td}>
//                     {diff >= 0 ? "+" : ""}
//                     {diff.toLocaleString()}
//                   </td>

//                   <td
//                     style={{
//                       ...td,
//                       color: pct >= 0 ? "green" : "red",
//                       fontWeight: 600,
//                     }}
//                   >
//                     {pct.toFixed(2)}%
//                   </td>
//                 </tr>
//               );
//             })}
//           </tbody>
//         </table>
//       </div>
//     </section>
//   );
// }

// /* ---------- styles ---------- */

// const th = {
//   border: "1px solid #ddd",
//   padding: "8px",
//   textAlign: "center",
//   fontWeight: 600,
// };

// const td = {
//   border: "1px solid #ddd",
//   padding: "8px",
//   textAlign: "center",
// };


import React, { useMemo, useState } from "react";
import "./LastTwoDaysAnalytics.css";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

const FIELD_LABELS = {
  can_count: "CAN Count",
  tel_count: "TEL Count",
  event_count: "Event Count",
  can_size_gb: "CAN Size (GB)",
  tel_size_gb: "TEL Size (GB)",
  event_size: "Event Size",
  driven_veh: "Driven Vehicles",
  total_veh: "Total Vehicles",
  driven_ratio: "Driven Ratio",
};

export default function LastTwoDaysAnalytics({ data }) {
  const [selectedKey, setSelectedKey] = useState("can_count");

  const formatYAxis = (value) => {
    if (value >= 1e12) return (value / 1e12).toFixed(1) + "T";
    if (value >= 1e9) return (value / 1e9).toFixed(1) + "B";
    if (value >= 1e6) return (value / 1e6).toFixed(1) + "M";
    if (value >= 1e3) return (value / 1e3).toFixed(1) + "K";
    return value;
  };

  // Get last 2 days dynamically
  const lastTwoDays = useMemo(() => {
    if (!data || data.length < 2) return [];
    return data.slice(-2);
  }, [data]);

  if (lastTwoDays.length < 2) return null;

  const latest = lastTwoDays[1];
  const previous = lastTwoDays[0];

  return (
    <div className="analytics-page">
      <div className="analytics-card">

        {/* Header */}
        <div className="analytics-header">
          <h2 className="analytics-title">Last 2 Days Comparison</h2>

          <select
            className="analytics-select"
            value={selectedKey}
            onChange={(e) => setSelectedKey(e.target.value)}
          >
            {Object.keys(FIELD_LABELS).map((key) => (
              <option key={key} value={key}>
                {FIELD_LABELS[key]}
              </option>
            ))}
          </select>
        </div>

        {/* Chart */}
        <div className="chart-wrapper">
          <div className="chart-subtitle">
            Selected Metric: {FIELD_LABELS[selectedKey]}
          </div>

          <ResponsiveContainer width="100%" height={360}>
            <BarChart data={lastTwoDays} barCategoryGap="50%">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="dateISO" />
              <YAxis tickFormatter={formatYAxis} width={90} />
              <Tooltip formatter={(v) => formatYAxis(v)} />
              <Bar
                dataKey={selectedKey}
                fill="#1f77b4"
                barSize={24}
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Table */}
        <div className="analytics-table-wrapper">
          <table className="analytics-table">
            <thead>
              <tr>
                <th>Metric</th>
                <th>Latest ({latest.dateISO})</th>
                <th>Previous ({previous.dateISO})</th>
                <th>Difference</th>
                <th>% Change</th>
              </tr>
            </thead>

            <tbody>
              {Object.keys(FIELD_LABELS).map((key) => {
                const latestVal = Number(latest[key] || 0);
                const prevVal = Number(previous[key] || 0);
                const diff = latestVal - prevVal;
                const pct = prevVal !== 0 ? (diff / prevVal) * 100 : 0;

                return (
                  <tr key={key}>
                    <td>{FIELD_LABELS[key]}</td>

                    <td>{latestVal.toLocaleString()}</td>

                    <td>{prevVal.toLocaleString()}</td>

                    <td className={diff >= 0 ? "diff-positive" : "diff-negative"}>
                      {diff >= 0 ? "+" : ""}
                      {diff.toLocaleString()}
                    </td>

                    <td>
                      <span
                        className={`pct-badge ${
                          pct >= 0 ? "pct-up" : "pct-down"
                        }`}
                      >
                        {pct.toFixed(2)}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
