"use client";

import React from "react";

interface Props {
  collectionDate: string;
  setCollectionDate: (v: string) => void;
  cashHours: string;
  setCashHours: (v: string) => void;
  isViewMode: boolean;
  status?: string;
}

export default function CashDetails({
  collectionDate,
  setCollectionDate,
  cashHours,
  setCashHours,
  isViewMode,
  status = "",
}: Props) {
  const isDisabled =
    isViewMode || status === "Pending Approval" || status === "Released";

  const readOnlyStyle =
    !["Open", ""].includes(status) || isDisabled
      ? { backgroundColor: "#f1f1f1", color: "#6b7280", cursor: "not-allowed" }
      : {};

  return (
    <div className="grid-cash">
      <div className="form-group">
        <label htmlFor="collection-date" className="form-label">
          Collection Date
        </label>
        <input
          id="collection-date"
          type="date"
          className="form-control"
          value={collectionDate}
          onChange={(e) => setCollectionDate(e.target.value)}
          disabled={isDisabled}
          style={readOnlyStyle}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="cash-hours" className="form-label">
          Collection Time
        </label>
        <select
          id="cash-hours"
          className="form-select"
          value={cashHours}
          onChange={(e) => setCashHours(e.target.value)}
          disabled={isDisabled}
          style={readOnlyStyle}
          required
        >
          <option value="Morning">Morning (8:00 AM - 12:00 PM)</option>
          <option value="Afternoon">Afternoon (1:00 PM - 5:00 PM)</option>
        </select>
      </div>

      <style jsx>{`
        .grid-cash {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }
      `}</style>
    </div>
  );
}
