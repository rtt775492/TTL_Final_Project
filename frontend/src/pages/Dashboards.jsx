import React, { useMemo, useState } from "react";

import RAW_DATA from "../data/raw.json";    
import { buildChartData } from "../utils/normalize.js";

import DateRangePicker from "../components/DateRangePicker.jsx";
import CountsTrend from "../components/CountsTrend.jsx";
import SizesDualAxis from "../components/SizesDualAxis.jsx";
import CompositionStacked from "../components/CompositionStacked.jsx";
import Utilization from "../components/Utilization.jsx";
import SizeDiffsDiverging from "../components/SizeDiffsDiverging.jsx";

import LastTwoDaysAnalytics from "../components/LastTwoDaysAnalytics.jsx";
import CircularDailyDonuts from "../components/CircularDailyDonuts";



import './Dashboards.css'

export default function Dashboards() {
  
const normalized = useMemo(
    () => buildChartData(RAW_DATA, { eventSizeUnit: "MB", aggregateDuplicates: true }),
    []
  );

  const handleRangeChange = (newRange) => {
  const { from, to } = newRange;

  // If selected "from" date is less than available minDate
  if (from < minDate) {
    alert("Data is unavailable for dates before " + minDate);
    return; // block state update
  }

  // If selected "to" date is greater than available maxDate (optional)
  if (to > maxDate) {
    alert("Data is unavailable for dates after " + maxDate);
    return;
  }

  // Valid range
  setRange(newRange);
};


  
 // 2) Initial date bounds
  const minDate = normalized[0]?.dateISO || "2026-01-01";
  const maxDate = normalized[normalized.length - 1]?.dateISO || "2026-12-31";
  const [range, setRange] = useState({ from: minDate, to: maxDate });

  // 3) Filter by selected dates
  const filtered = useMemo(
    () =>
      normalized.filter(
        (d) => d.dateISO >= range.from && d.dateISO <= range.to
      ),
    [normalized, range]
  );

  return (
    <div className="container">
      <h1>Event Dashboard </h1>

      {/* Date range picker */}
      {/* <DateRangePicker
        from={range.from}
        to={range.to}
        min={minDate}
        max={maxDate}
        onChange={setRange}
      /> */}

      <DateRangePicker
        from={range.from}
        to={range.to}
        onChange={handleRangeChange}
      />


      <LastTwoDaysAnalytics data={normalized} />

      

      {/* Charts update automatically when dates change */}
      {filtered.length === 0 ? (
        <p className="subtle">No data for the selected range.</p>
      ) : (
        <>
          <CountsTrend data={filtered} />
          <SizesDualAxis data={filtered} />
          <CompositionStacked data={filtered} />
          <Utilization data={filtered} />
          <SizeDiffsDiverging data={filtered} />
          <CircularDailyDonuts data={filtered} columns={4} />
        </>
      )}

      <section>
        <h3>Notes</h3>
        <ul>
          <li>
            Raw numbers are parsed into <b>numbers</b> for accurate axes and
            calculations; the original <b>strings with units</b> are preserved
            for tooltips.
          </li>
          <li>
            Event size numeric is in <b>MB</b> for the dual‑axis chart; size{" "}
            <b>diffs</b> are all converted to <b>GB</b> to share one Y‑axis in the
            diverging chart.
          </li>
          <li>
            Duplicate dates are <b>aggregated</b> by default. You can disable
            this by setting <code>aggregateDuplicates: false</code> in{" "}
            <code>buildChartData</code>.
          </li>
        </ul>
      </section>
    </div>
  );


}


