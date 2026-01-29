import React from "react";

export default function DateRangePicker({ from, to, min, max, onChange }) {
  return (
    <div className="controls">
      <div className="control">
        <label>From</label>
        <input
          type="date"
          value={from}
          min={min}
          max={to}
          onChange={(e) => onChange({ from: e.target.value, to })}
        />
      </div>
      <div className="control">
        <label>To</label>
        <input
          type="date"
          value={to}
          min={from}
          max={max}
          onChange={(e) => onChange({ from, to: e.target.value })}
        />
      </div>
    </div>
  );
}

