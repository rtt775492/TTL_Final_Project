// import React from "react";
// import {
//   ResponsiveContainer, LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, Brush
// } from "recharts";
// import { numberTick, fmtIN } from "../utils/formatters";

// export default function CountsTrend({ data }) {
//   return (
//     <section>
//       <h2>Counts over time</h2>
//       <p className="subtle">Multi-series line: CAN, TEL, Event counts by date.</p>
//       <div className="chart">
//         <ResponsiveContainer width="100%" height={340}>
//           <LineChart data={data}>
//             <CartesianGrid strokeDasharray="3 3" />
//             <XAxis dataKey="dateISO" />
//             <YAxis tickFormatter={numberTick} />
//             <Tooltip formatter={(v) => fmtIN(v)} />
//             <Legend />
//             <Line dataKey="can_count" name="CAN Count" stroke="#1f77b4" dot={false} strokeWidth={2} />
//             <Line dataKey="tel_count" name="TEL Count" stroke="#2ca02c" dot={false} strokeWidth={2} />
//             <Line dataKey="event_count" name="Event Count" stroke="#d62728" dot={false} strokeWidth={2} />
//             <Brush dataKey="dateISO" height={24} />
//           </LineChart>
//         </ResponsiveContainer>
//       </div>
//     </section>
//   );
// }


import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Brush,
} from "recharts";
import { numberTick, fmtIN } from "../utils/formatters";

/** ---- Measure container size (no external libs) ---- */
function useContainerSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((entries) => {
      const cr = entries[0]?.contentRect;
      if (cr) setSize({ width: cr.width, height: cr.height });
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  return [ref, size];
}

/** ---- Date utilities ---- */
const DAY = 24 * 60 * 60 * 1000;
function startOfDay(ts) {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
function addDays(ts, n) {
  return ts + n * DAY;
}
function startOfWeek(ts, weekStartsOn = 1 /* 1=Mon, 0=Sun */) {
  const d = new Date(startOfDay(ts));
  const day = d.getDay(); // 0..6 (Sun..Sat)
  const delta = (day - weekStartsOn + 7) % 7;
  d.setDate(d.getDate() - delta);
  return d.getTime();
}
function startOfMonth(ts) {
  const d = new Date(startOfDay(ts));
  d.setDate(1);
  return d.getTime();
}
function addMonths(ts, n) {
  const d = new Date(startOfDay(ts));
  d.setMonth(d.getMonth() + n, 1);
  return d.getTime();
}
function startOfQuarter(ts) {
  const d = new Date(startOfDay(ts));
  const qStartMonth = Math.floor(d.getMonth() / 3) * 3; // 0,3,6,9
  d.setMonth(qStartMonth, 1);
  return d.getTime();
}
function addQuarters(ts, n) {
  const d = new Date(startOfQuarter(ts));
  d.setMonth(d.getMonth() + n * 3, 1);
  return d.getTime();
}
function startOfYear(ts) {
  const d = new Date(startOfDay(ts));
  d.setMonth(0, 1);
  return d.getTime();
}
function addYears(ts, n) {
  const d = new Date(startOfYear(ts));
  d.setFullYear(d.getFullYear() + n);
  return d.getTime();
}

/** ---- ISO formatter (YYYY-MM-DD) ---- */
function toISODate(ts) {
  const d = new Date(ts);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/** ---- Build calendar ticks based on time range ---- */
function buildCalendarTicks(minTs, maxTs) {
  const rangeDays = Math.max(1, Math.round((maxTs - minTs) / DAY));

  // Decide base cadence
  let cadence = "daily";
  if (rangeDays > 40 && rangeDays <= 180) cadence = "weekly";
  else if (rangeDays > 180 && rangeDays <= 540) cadence = "monthly";
  else if (rangeDays > 540 && rangeDays <= 5 * 365) cadence = "quarterly";
  else if (rangeDays > 5 * 365) cadence = "yearly";

  let ticks = [];
  switch (cadence) {
    case "daily": {
      let t = startOfDay(minTs);
      const end = startOfDay(maxTs);
      while (t <= end) {
        ticks.push(t);
        t = addDays(t, 1);
      }
      break;
    }
    case "weekly": {
      let t = startOfWeek(minTs, 1); // Mondays
      const end = startOfDay(maxTs);
      while (t <= end) {
        ticks.push(t);
        t = addDays(t, 7);
      }
      break;
    }
    case "monthly": {
      let t = startOfMonth(minTs);
      const end = startOfDay(maxTs);
      while (t <= end) {
        ticks.push(t);
        t = addMonths(t, 1);
      }
      break;
    }
    case "quarterly": {
      let t = startOfQuarter(minTs);
      const end = startOfDay(maxTs);
      while (t <= end) {
        ticks.push(t);
        t = addQuarters(t, 1);
      }
      break;
    }
    case "yearly": {
      let t = startOfYear(minTs);
      const end = startOfDay(maxTs);
      while (t <= end) {
        ticks.push(t);
        t = addYears(t, 1);
      }
      break;
    }
    default:
      break;
  }

  // Always ensure first and last are present
  if (ticks[0] !== undefined && ticks[0] > minTs) ticks.unshift(startOfDay(minTs));
  if (ticks[ticks.length - 1] < maxTs) ticks.push(startOfDay(maxTs));

  return ticks;
}

/** ---- Width-aware sampling of ticks ---- */
function sampleTicksToFit(ticks, width, labelStyle) {
  // Estimate min width per label (depends on font size & angle)
  const { angleDeg, fontSize } = labelStyle;

  // A rough width estimate (characters * approx char width at fontSize)
  // YYYY-MM-DD ~ 10 chars; use 7 px per char baseline * scale
  const baseCharPx = 7;
  const approxLabelWidth = 10 * baseCharPx * (fontSize / 12);

  // Rotation reduces horizontal footprint
  const rad = (Math.abs(angleDeg) * Math.PI) / 180;
  const horizontalFootprint = approxLabelWidth * Math.cos(rad) + 12; // + tickMargin/padding

  const maxLabels = Math.max(1, Math.floor((width - 24) / horizontalFootprint));
  if (ticks.length <= maxLabels) return ticks;

  const step = Math.ceil(ticks.length / maxLabels);
  return ticks.filter((_, i) => i % step === 0);
}

export default function CountsTrend({ data }) {
  // 1) Measure container width
  const [wrapRef, { width }] = useContainerSize();

  // 2) Prepare and sort data; convert to timestamps for proper time scale
  const processed = useMemo(() => {
    const arr = (data ?? [])
      .map((d) => ({
        ...d,
        dateTs: new Date(d.dateISO).getTime(),
      }))
      .filter((d) => Number.isFinite(d.dateTs))
      .sort((a, b) => a.dateTs - b.dateTs);
    return arr;
  }, [data]);

  const minTs = processed[0]?.dateTs ?? Date.now();
  const maxTs = processed[processed.length - 1]?.dateTs ?? Date.now();

  // 3) Build calendar ticks based on time range
  const calendarTicks = useMemo(() => {
    if (!processed.length) return [];
    return buildCalendarTicks(minTs, maxTs);
  }, [processed.length, minTs, maxTs]);

  // 4) Choose label style (angle/font) based on width
  const tickAngle = width < 420 ? -60 : width < 640 ? -45 : -30;
  const tickFontSize = width < 420 ? 10 : 11;

  // 5) Sample ticks to fit width (no overlap) while showing as many as possible
  const adaptiveTicks = useMemo(() => {
    return sampleTicksToFit(calendarTicks, width, {
      angleDeg: tickAngle,
      fontSize: tickFontSize,
    });
  }, [calendarTicks, width, tickAngle, tickFontSize]);

  // 6) Axis margins to avoid clipping (more bottom space if rotated)
  const bottomMargin = tickAngle <= -45 ? 64 : 48;

  // 7) Fallback when no data
  if (!processed.length) {
    return (
      <section ref={wrapRef}>
        <h2>Counts over time</h2>
        <p className="subtle">No data available.</p>
      </section>
    );
  }

  return (
    <section ref={wrapRef}>
      <h2>Counts over time</h2>
      <p className="subtle">Multi-series line: CAN, TEL, Event counts by date.</p>

      <div className="chart" style={{ width: "100%", height: 340 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart
            data={processed}
            margin={{ top: 16, right: 16, bottom: bottomMargin, left: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="dateTs"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              ticks={adaptiveTicks}         // 👈 responsive, condition-based ticks
              interval={0}                   // render every provided tick
              tickFormatter={(ts) => toISODate(ts)}
              tick={{ angle: tickAngle, textAnchor: "end", fontSize: tickFontSize }}
              height={tickAngle <= -45 ? 56 : 44}
              tickMargin={8}
            />
            <YAxis tickFormatter={numberTick} />
            <Tooltip
              labelFormatter={(ts) => toISODate(ts)}
              formatter={(v) => fmtIN(v)}
            />
            <Legend />
            <Line dataKey="can_count" name="CAN Count" stroke="#1f77b4" dot={false} strokeWidth={2} />
            <Line dataKey="tel_count" name="TEL Count" stroke="#2ca02c" dot={false} strokeWidth={2} />
            <Line dataKey="event_count" name="Event Count" stroke="#d62728" dot={false} strokeWidth={2} />
            <Brush
              dataKey="dateTs"
              height={24}
              travellerWidth={8}
              tickFormatter={(ts) => toISODate(ts)}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
