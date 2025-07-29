"use client";

import React from "react";
import { Save, Trash2 } from "lucide-react";
import { useAdvance } from "../../../context/AdvanceContext";
import { findObjectFromArray, safeTypechecker } from "../../../utils/helpers";
import FormNumberInput from "@/app/components/inputs/FormNumberInput";
import { useMySetups } from "@/app/context/SetupContext";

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
  const { currencies } = useMySetups();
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
      if (field === "expenseCurrencyAmount") {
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
          <th>Currency</th>
          <th>Amount Surrendered</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {selectedAdvanceLineForViewAccountingDetails.map(
          (exp: Record<string, any>, idx: number) => (
            <tr
              key={`${selectedAdvanceLineForView?.expenseCode}-${selectedAdvanceLineForView?.lineNo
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
                <select
                  className="form-select"
                  value={String(findObjectFromArray(currencies, 'code', exp.expenseCurrencyCode)?.description || "KES")}
                  onChange={(e) => handleChange(idx, "expenseCurrencyCode", e.target.value)}
                >
                  <option value="">-- Select Currency --</option>
                  {[{ code: "KES", description: "KES" }, ...currencies.filter((c) => !c.isPayrollCurrency)]
                    .map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.description}
                      </option>
                    ))}
                </select>
              </td>
              <td>
                <FormNumberInput
                  value={exp.expenseCurrencyAmount}
                  onChange={(value) => handleChange(idx, "expenseCurrencyAmount", value)}
                  required
                  styles="mb-0"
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
