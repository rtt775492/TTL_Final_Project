// src/components/SizeDiffsBubbleBySource.jsx
import React, { useMemo } from "react";
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ReferenceLine,
  Cell,
} from "recharts";

/**
 * Bubble chart of day-over-day size diffs by source.
 * - X: dateISO (category)
 * - Y: source lanes (CAN/TEL/Event)
 * - Z: |Δ| in GB (bubble size)
 * - Fill: source color; Stroke: sign (green=+, red=-)
 *
 * Expected normalized fields per row:
 *   dateISO: "YYYY-MM-DD"
 *   can_size_diff_gb, tel_size_diff_gb, event_size_diff_gb (numbers, GB)
 *   can_size_diff_str, tel_size_diff_str, event_size_diff_str (strings with sign+unit)
 */
export default function CircularDailyDonuts({ data }) {
  const sourceColors = { CAN: "#1f77b4", TEL: "#2ca02c", EVT: "#d62728" };
  const signColors = { pos: "#2ca02c", neg: "#d62728" }; // stroke encodes sign

  // Draw lanes top-to-bottom: CAN, TEL, Event
  const lane = { CAN: 3, TEL: 2, EVT: 1 };
  const laneTicks = [
    { value: lane.EVT, label: "Event" },
    { value: lane.TEL, label: "TEL" },
    { value: lane.CAN, label: "CAN" },
  ];

  // Build series per source
  const { canSeries, telSeries, evtSeries, maxZ } = useMemo(() => {
    const abs = (v) => Math.abs(Number(v || 0));
    const toSignedStr = (num, fallbackUnit = "GB") =>
      `${Number(num || 0) >= 0 ? "+" : ""}${Number(num || 0).toFixed(4)} ${fallbackUnit}`;

    const can = [];
    const tel = [];
    const evt = [];

    (data || []).forEach((row) => {
      const dateISO = row.dateISO;

      const canNum = Number(row.can_size_diff_gb ?? 0);
      const telNum = Number(row.tel_size_diff_gb ?? 0);

      // Prefer GB for Event; if only MB exists, convert.
      const evtNum =
        row.event_size_diff_gb != null
          ? Number(row.event_size_diff_gb)
          : row.event_size_diff_mb != null
            ? Number(row.event_size_diff_mb) / 1024
            : 0;

      can.push({
        x: dateISO,
        y: lane.CAN,
        z: abs(canNum),
        sign: canNum >= 0 ? "pos" : "neg",
        src: "CAN",
        signed: row.can_size_diff_str ?? toSignedStr(canNum, "GB"),
      });

      tel.push({
        x: dateISO,
        y: lane.TEL,
        z: abs(telNum),
        sign: telNum >= 0 ? "pos" : "neg",
        src: "TEL",
        signed: row.tel_size_diff_str ?? toSignedStr(telNum, "GB"),
      });

      evt.push({
        x: dateISO,
        y: lane.EVT,
        z: abs(evtNum),
        sign: evtNum >= 0 ? "pos" : "neg",
        src: "Event",
        // Show original string if available; otherwise synthesize in GB.
        signed:
          row.event_size_diff_str ??
          (row.event_size_diff_mb != null
            ? `${evtNum >= 0 ? "+" : ""}${(evtNum * 1024).toFixed(4)} MB`
            : toSignedStr(evtNum, "GB")),
      });
    });

    const maxZ = Math.max(
      1e-6,
      ...can.map((p) => p.z),
      ...tel.map((p) => p.z),
      ...evt.map((p) => p.z)
    );

    return { canSeries: can, telSeries: tel, evtSeries: evt, maxZ };
  }, [data]);

  return (
    <section>
      <h2>Day‑over‑day size change — Bubble (|Δ| in GB)</h2>
      <p className="subtle">
        Each row is a source (CAN, TEL, Event). Bubble size encodes |Δ| (GB); bubble border color encodes sign
        (green = +, red = −). Tooltip shows signed Δ.
      </p>

      {/* One-time legend for colors/sign */}
      <div style={{ display: "flex", gap: 16, alignItems: "center", margin: "6px 0 12px" }}>
        {[
          { key: "CAN", label: "CAN", color: sourceColors.CAN },
          { key: "TEL", label: "TEL", color: sourceColors.TEL },
          { key: "EVT", label: "Event", color: sourceColors.EVT },
        ].map((l) => (
          <div key={l.key} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ width: 12, height: 12, background: l.color, borderRadius: "50%", display: "inline-block" }} />
            <span style={{ fontSize: 12 }}>{l.label}</span>
          </div>
        ))}
        <div style={{ marginLeft: 12, display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 12,
              height: 12,
              background: "transparent",
              border: `2px solid ${signColors.pos}`,
              borderRadius: "50%",
              display: "inline-block",
            }}
          />
          <span style={{ fontSize: 12 }}>Positive</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 12,
              height: 12,
              background: "transparent",
              border: `2px solid ${signColors.neg}`,
              borderRadius: "50%",
              display: "inline-block",
            }}
          />
          <span style={{ fontSize: 12 }}>Negative</span>
        </div>
      </div>

      <div className="chart">
        <ResponsiveContainer width="100%" height={360}>
          <ScatterChart margin={{ top: 10, right: 24, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" />

            {/* Dates along X */}
            <XAxis dataKey="x" type="category" name="Date" allowDuplicatedCategory={false} tick={{ fontSize: 12 }} />

            {/* Source lanes along Y */}
            <YAxis
              dataKey="y"
              type="number"
              name="Source"
              domain={[0.5, 3.5]}
              ticks={laneTicks.map((t) => t.value)}
              tickFormatter={(v) => laneTicks.find((t) => t.value === v)?.label ?? v}
              tick={{ fontSize: 12 }}
            />

            {/* Bubble size scaling (pixels). Domain keeps sizes consistent across pages/range */}
            <ZAxis dataKey="z" type="number" name="|Δ| (GB)" domain={[0, maxZ]} range={[60, 380]} />

            {/* Zero baseline for reference (optional) */}
            <ReferenceLine y={2} ifOverflow="extendDomain" stroke="transparent" />

            <Tooltip
              cursor={{ strokeDasharray: "3 3" }}
              formatter={(value, name, ctx) => {
                // For Scatter, "name" cycles through x (date), y (lane), z (size)
                const p = ctx?.payload;
                if (name === "z") return [p?.signed ?? `${Number(value).toFixed(4)} GB`, `Δ ${p?.src}`];
                if (name === "x") return [p?.x, "Date"];
                if (name === "y") {
                  const label = laneTicks.find((t) => t.value === p?.y)?.label ?? p?.y;
                  return [label, "Source"];
                }
                return [value, name];
              }}
              labelFormatter={() => ""} // we already format labels via formatter
            />

            <Legend />

            {/* CAN series */}
            <Scatter name="CAN" data={canSeries} fill={sourceColors.CAN}>
              {canSeries.map((p, i) => (
                <Cell
                  key={`can-${i}`}
                  stroke={p.sign === "pos" ? signColors.pos : signColors.neg}
                  strokeWidth={2}
                  opacity={0.9}
                />
              ))}
            </Scatter>

            {/* TEL series */}
            <Scatter name="TEL" data={telSeries} fill={sourceColors.TEL}>
              {telSeries.map((p, i) => (
                <Cell
                  key={`tel-${i}`}
                  stroke={p.sign === "pos" ? signColors.pos : signColors.neg}
                  strokeWidth={2}
                  opacity={0.9}
                />
              ))}
            </Scatter>

            {/* Event series */}
            <Scatter name="Event" data={evtSeries} fill={sourceColors.EVT}>
              {evtSeries.map((p, i) => (
                <Cell
                  key={`evt-${i}`}
                  stroke={p.sign === "pos" ? signColors.pos : signColors.neg}
                  strokeWidth={2}
                  opacity={0.9}
                />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}