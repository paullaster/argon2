"use client";

import React from "react";
import { Save, Trash2 } from "lucide-react";
import { useAdvance } from "../../../context/AdvanceContext";
import { findObjectFromArray, safeTypechecker } from "../../../utils/helpers";

interface Props {
  saveAccountingLine?: (
    index: number,
    exp: Record<string, any>
  ) => Promise<void>;
  deleteDetailedExpesneLine?: (
    index: number,
    exp: Record<string, any>
  ) => Promise<void>;
}

export default function AccountingExpenseDetailsForm({
  saveAccountingLine,
  deleteDetailedExpesneLine,
}: Props) {
  const {
    actions,
    selectedAdvanceLineForViewAccountingDetails,
    selectedAdvanceLineForView,
  } = useAdvance();
  const { dispatcher } = actions;

  const handleChange = (index: number, field: string, value: any) => {
    if (
      safeTypechecker(index) === "Null" ||
      safeTypechecker(index) === "Undefined" ||
      index < 0
    )
      return;
    const draftAccountingLines = [
      ...selectedAdvanceLineForViewAccountingDetails,
    ];
    const updatedLine = draftAccountingLines[index];
    if (safeTypechecker(updatedLine) === "Object") {
      if(field === "amount") {
        updatedLine[field] = Number(value);
      } else {
        updatedLine[field] = value;
      }
      draftAccountingLines.splice(index, 1, updatedLine);
      dispatcher({
        type: "SET_ACCOUNTING_LINES_FOR_SELECTED_ADVANCE_LINE_TO_VIEW_SETTLEMENT_DETAILS",
        payload: draftAccountingLines,
      });
    }
  };

  return (
    <table className="table table-bordered my-3 align-middle">
      <thead className="table-light">
        <tr>
          <th>Entry No.</th>
          <th>Description</th>
          <th>Amount Surrendered</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {selectedAdvanceLineForViewAccountingDetails.map(
          (exp: Record<string, any>, idx: number) => (
            <tr
              key={`${selectedAdvanceLineForView?.expenseCode}-${
                selectedAdvanceLineForView?.lineNo
              }-${exp?.entryNo || idx}`}
            >
              <td>#{exp.entryNo?.toLocaleString()}</td>
              <td>
                <input
                  type="text"
                  className="form-control"
                  value={exp.description ?? ""}
                  onChange={(e) =>
                    handleChange(idx, "description", e.target.value)
                  }
                  placeholder="Enter description"
                />
              </td>

              <td>
                <input
                  type="number"
                  className="form-control"
                  value={
                    findObjectFromArray(
                      selectedAdvanceLineForViewAccountingDetails,
                      "entryNo",
                      exp.entryNo
                    )?.amount as string
                  }
                  onChange={(e) =>
                    handleChange(
                      idx,
                      "amount",
                      e.target.value === ""
                        ? undefined
                        : parseFloat(e.target.value)
                    )
                  }
                  placeholder="Enter amount"
                />
              </td>
              <td className="d-flex justify-content-center align-items-center">
                <button
                  type="button"
                  className="btn btn-sm btn-outline-success"
                  onClick={async () => await saveAccountingLine(idx, exp)}
                >
                  <Save size={16} /> Save
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-info ms-2"
                  onClick={async () =>
                    await deleteDetailedExpesneLine(idx, exp)
                  }
                >
                  <Trash2 size={16} /> Delete
                </button>
              </td>
            </tr>
          )
        )}
      </tbody>
    </table>
  );
}
