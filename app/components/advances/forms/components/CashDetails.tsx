"use client";

import React from "react";

interface Props {
  cashCollectionDate: string;
  setCollectionDate: (v: string) => void;
  cashHour: string;
  setCashHour: (v: string) => void;
  cashHourOptions: { name: string }[];
  isViewMode: boolean;
  status?: string;
}

export default function CashDetails({
  cashCollectionDate,
  setCollectionDate,
  cashHour,
  setCashHour,
  isViewMode,
  cashHourOptions,
  status = "",
}: Props) {

  const normalizedStatus = status.toLowerCase();
  const isDisabled = isViewMode || (normalizedStatus !== "open" && normalizedStatus !== "");

  const readOnlyStyle = isDisabled
    ? { backgroundColor: "#f1f1f1", color: "#6b7280", cursor: "not-allowed" }
    : {};

  return (
    <div className="row">
      <div className="col-12 col-md-6 mb-3">
        <label className="form-label">Collection Date</label>
        <input
          type="date"
          className="form-control"
          value={cashCollectionDate}
          onChange={(e) => setCollectionDate(e.target.value)}
          disabled={isDisabled}
          style={readOnlyStyle}
          required
        />
      </div>
      <div className="col-12 col-md-6 mb-3">
        <label className="form-label">Collection Time</label>
        <select
          id="cash-hours"
          className="form-select"
          value={cashHour}
          onChange={(e) => setCashHour(e.target.value)}
          disabled={isDisabled}
          style={readOnlyStyle}
          required
        >
          <option value="">-- Select Collection Time --</option>
          {cashHourOptions.map((option, i) => (
            <option key={i} value={option.name}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}