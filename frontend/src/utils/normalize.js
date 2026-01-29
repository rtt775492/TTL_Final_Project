// --- Helpers ---
const ddmmyyyyToISO = (d) => {
  const [dd, mm, yyyy] = String(d).split("-");
  return `${yyyy}-${mm}-${dd}`;
};
const toNumber = (s) => Number(String(s).replace(/,/g, "").replace(/[+]/g, ""));
const sizeToGB = (s) => {
  const m = String(s).trim().match(/([-+]?\d+(\.\d+)?)\s*([A-Za-z]+)/);
  if (!m) return NaN;
  const val = parseFloat(m[1]);
  const unit = m[3].toUpperCase();
  if (unit.startsWith("GB")) return val;
  if (unit.startsWith("MB")) return val / 1024;
  if (unit.startsWith("TB")) return val * 1024;
  return val;
};
const sizeToMB = (s) => {
  const gb = sizeToGB(s);
  return isNaN(gb) ? NaN : gb * 1024;
};
const div = (a, b) => (b ? a / b : 0);

/**
 * Build chart-ready data from raw.
 * @param {Array} raw
 * @param {Object} options
 *  - eventSizeUnit: "MB" | "GB"  // numeric unit for Event_size field
 *  - aggregateDuplicates: boolean // sum entries with same date
 */
export function buildChartData(
  raw,
  options = { eventSizeUnit: "MB", aggregateDuplicates: true }
) {
  const rows = raw.map((r) => {
    const dateISO = ddmmyyyyToISO(r.Eventdate);

    // numeric values
    const can_count = toNumber(r.Can_count);
    const tel_count = toNumber(r.Tel_Count);
    const event_count = toNumber(r.Event_count);

    const can_size_gb = sizeToGB(r.Can_Size);
    const tel_size_gb = sizeToGB(r.Tel_Size);

    const event_size_mb = sizeToMB(r.Event_size);
    const event_size_gb = event_size_mb / 1024;
    const event_size =
      (options.eventSizeUnit || "MB").toUpperCase() === "GB"
        ? event_size_gb
        : event_size_mb;

    // diffs
    const can_size_diff_gb = sizeToGB(r.Can_Size_Diff);
    const tel_size_diff_gb = sizeToGB(r.Tel_Size_diff);
    // convert event size diff to GB so diffs share one axis later
    const event_size_diff_gb = sizeToGB(r.Event_Size_Diff);

    const driven_veh = toNumber(r.Driven_Veh);
    const total_veh = toNumber(r.Total_Veh);

    // derived
    const driven_ratio = div(driven_veh, total_veh);
    const can_per_vehicle = div(can_count, driven_veh);
    const events_per_vehicle = div(event_count, driven_veh);

    return {
      // dates
      dateISO,
      dateLabel: r.Eventdate,

      // counts (numeric + pretty strings)
      can_count,
      can_count_str: r.Can_count,
      tel_count,
      tel_count_str: r.Tel_Count,
      event_count,
      event_count_str: r.Event_count,

      // sizes
      can_size_gb,
      can_size_str: r.Can_Size,
      tel_size_gb,
      tel_size_str: r.Tel_Size,
      event_size,                 // numeric in chosen unit
      event_size_unit: (options.eventSizeUnit || "MB").toUpperCase(),
      event_size_str: r.Event_size,

      // diffs (numeric in GB + pretty)
      can_size_diff_gb,
      can_size_diff_str: r.Can_Size_Diff,
      tel_size_diff_gb,
      tel_size_diff_str: r.Tel_Size_diff,
      event_size_diff_gb,         // NOTE: diff in GB (so one Y axis)
      event_size_diff_str: r.Event_Size_Diff,

      // vehicles
      driven_veh,
      driven_veh_str: r.Driven_Veh,
      total_veh,
      total_veh_str: r.Total_Veh,

      // derived
      driven_ratio,
      can_per_vehicle,
      events_per_vehicle,
    };
  });

  // Sort by date ascending
  rows.sort((a, b) => new Date(a.dateISO) - new Date(b.dateISO));

  if (!options.aggregateDuplicates) return rows;

  // Aggregate duplicate dates
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.dateISO)) {
      map.set(r.dateISO, { ...r, _n: 1 });
    } else {
      const x = map.get(r.dateISO);
      map.set(r.dateISO, {
        ...x,
        can_count: x.can_count + r.can_count,
        tel_count: x.tel_count + r.tel_count,
        event_count: x.event_count + r.event_count,
        can_size_gb: x.can_size_gb + r.can_size_gb,
        tel_size_gb: x.tel_size_gb + r.tel_size_gb,
        event_size: x.event_size + r.event_size,
        can_size_diff_gb: x.can_size_diff_gb + r.can_size_diff_gb,
        tel_size_diff_gb: x.tel_size_diff_gb + r.tel_size_diff_gb,
        event_size_diff_gb: x.event_size_diff_gb + r.event_size_diff_gb,
        driven_veh: x.driven_veh + r.driven_veh,
        total_veh: x.total_veh + r.total_veh,
        _n: x._n + 1,
      });
    }
  }

  // Recompute derived after aggregation
  return Array.from(map.values()).map((d) => ({
    ...d,
    driven_ratio: div(d.driven_veh, d.total_veh),
    can_per_vehicle: div(d.can_count, d.driven_veh),
    events_per_vehicle: div(d.event_count, d.driven_veh),
  }));
}