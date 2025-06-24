"use client";

import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import Select from "react-select";
import { useMySetups } from "@/app/context/SetupContext";
import {
  createResource,
  patchResource,
  deleteResource,
} from "@/app/lib/api/http";
import { Pencil, Trash, Plus, X, Check } from "lucide-react";

interface ClaimLinesFormProps {
  claimNo: string;
  existingLines: any[];
  loading: boolean;
  refetchClaimData: () => void;
  status?: string;
}

export default function ClaimLinesForm({
  claimNo,
  existingLines,
  loading,
  refetchClaimData,
  status,
}: ClaimLinesFormProps) {
  const [expenseCode, setExpenseCode] = useState<string | null>(null);
  const [amount, setAmount] = useState<number | string>("");
  const [lineDescription, setLineDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const isEditable = !status || status.toLowerCase() === "open";

  const { expenseCodes, fetchSetups } = useMySetups();

  function decodeDocumentType(value: string): string {
    return value.replace(/_x0020_/g, " ");
  }

  useEffect(() => {
    fetchSetups(["expenseCodes"]);
  }, [fetchSetups]);

  const handleSubmit = async (e?: React.FormEvent, editingLine?: any) => {
    e?.preventDefault();

    if (!expenseCode || !amount) {
      return Swal.fire("Missing Info", "Fill all required fields", "warning");
    }

    setSubmitting(true);

    try {
      let res;
      const basePayload = {
        documentNo: claimNo,
        expenseCode,
        amount: Number(amount),
        description: lineDescription || "",
      };

      if (editingLine?.lineNo) {
        // Update existing line
        res = await patchResource("advanceClaimsLines", {
          primaryKey: ["documentNo", "documentType", "lineNo"],
          data: {
            ...basePayload,
            documentType: decodeDocumentType(editingLine.documentType),
            lineNo: editingLine.lineNo,
          },
        });
      } else {
        // Create new line
        res = await createResource("advanceClaimsLines", { data: basePayload });
      }

      if (res?.error) throw new Error(res.error.message || "Unknown error");

      Swal.fire(
        "Success",
        editingLine
          ? "Claim line updated successfully."
          : "Claim line added successfully.",
        "success"
      );

      // Reset form
      resetForm();
      refetchClaimData();
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setExpenseCode(null);
    setAmount("");
    setLineDescription("");
    setShowAddForm(false);
    setEditingLineId(null);
  };

  const startEdit = (line: any) => {
    setExpenseCode(line.expenseCode || null);
    setAmount(line.amount || "");
    setLineDescription(line.description || "");
    setEditingLineId(line.lineNo);
  };

  const handleDelete = async (row: any) => {
    const confirm = await Swal.fire({
      title: "Delete Line?",
      text: "Are you sure you want to delete this line?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    });

    if (confirm.isConfirmed) {
      try {
        const res = await deleteResource("advanceClaimsLines", {
          primaryKey: ["documentNo", "documentType", "lineNo"],
          data: {
            documentNo: row.documentNo,
            documentType: decodeDocumentType(row.documentType),
            lineNo: row.lineNo,
          },
        });

        if (res?.error) throw new Error(res.error.message || "Delete failed");

        Swal.fire("Deleted!", "The line has been deleted.", "success");
        refetchClaimData();
      } catch (err: any) {
        Swal.fire("Error", err.message, "error");
      }
    }
  };

  const expenseOptions = expenseCodes.map((code) => ({
    value: code.code,
    label: code.description,
  }));

  const getExpenseCodeLabel = (code: string) => {
    const found = expenseCodes.find((exp) => exp.code === code);
    return found ? found.description : code;
  };

  const totalAmount = existingLines.reduce(
    (sum, line) => sum + (Number(line.amount) || 0),
    0
  );

  if (loading) {
    return (
      <div className="text-center py-4">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
        <p className="mt-2 text-muted">Loading claim lines...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Summary Card */}
      <div className="card bg-light">
        <div className="card-body py-2">
          <div className="row align-items-center">
            <div className="col-sm-6">
              <small className="text-muted">Total Expenses:</small>
              <span className="fw-bold ms-2">{existingLines.length}</span>
            </div>
            <div className="col-sm-6 text-sm-end">
              <small className="text-muted">Total Amount:</small>
              <span className="fw-bold ms-2 text-success">
                {totalAmount.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Add New Line Button/Form */}
      {isEditable && (
        <div className="mb-3">
          {!showAddForm ? (
            <button
              className="btn btn-outline-danger btn-sm w-100"
              onClick={() => setShowAddForm(true)}
            >
              <Plus size={16} className="me-1" />
              Add New Expense
            </button>
          ) : (
            <div className="card border-danger">
              <div className="card-header bg-danger text-white py-2">
                <div className="d-flex justify-content-between align-items-center">
                  <small className="fw-medium">Add New Expense</small>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-light text-white d-flex align-items-center"
                    onClick={resetForm}
                    title="Close"
                  >
                    <X size={16} className="me-1 text-white" />
                    Close
                  </button>
                </div>
              </div>
              <div className="card-body py-3">
                <form onSubmit={handleSubmit}>
                  <div className="row g-2 mb-2">
                    <div className="col-md-6">
                      <Select
                        options={expenseOptions}
                        value={expenseOptions.find(
                          (opt) => opt.value === expenseCode
                        )}
                        onChange={(selected) =>
                          setExpenseCode(selected?.value || null)
                        }
                        isClearable
                        placeholder="Select expense code"
                        className="text-sm"
                      />
                    </div>
                    <div className="col-md-6">
                      <input
                        type="number"
                        className="form-control "
                        required
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Amount"
                      />
                    </div>
                  </div>
                  <div className="mb-2">
                    <input
                      type="text"
                      className="form-control "
                      value={lineDescription}
                      onChange={(e) => setLineDescription(e.target.value)}
                      placeholder="Description (optional)"
                    />
                  </div>
                  <button
                    className="btn btn-success btn-sm d-flex align-items-center"
                    type="submit"
                    disabled={submitting || !expenseCode || !amount}
                  >
                    <Check size={16} className="me-1" />
                    {submitting ? "Adding..." : "Save Expense"}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Existing Lines - Compact Cards */}
      <div className="mt-3">
        {existingLines.length === 0 ? (
          <div className="text-center py-4 text-muted">
            <Plus size={32} className="mb-2 opacity-50" />
            <p className="mb-0">No expense items added yet</p>
            <small>Click "Add New Expense" to get started</small>
          </div>
        ) : (
          <div className="row g-2">
            {existingLines.map((line, index) => (
              <div key={line.lineNo || index} className="col-12">
                {editingLineId === line.lineNo ? (
                  // Editing Mode
                  <div className="card border-warning">
                    <div className="card-header bg-warning text-dark py-2">
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="fw-medium">Edit expense Item</small>
                        <button
                          className="btn btn-sm btn-outline-dark"
                          onClick={resetForm}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                    <div className="card-body py-3">
                      <form onSubmit={(e) => handleSubmit(e, line)}>
                        <div className="row g-2 mb-2">
                          <div className="col-md-6">
                            <Select
                              options={expenseOptions}
                              value={expenseOptions.find(
                                (opt) => opt.value === expenseCode
                              )}
                              onChange={(selected) =>
                                setExpenseCode(selected?.value || null)
                              }
                              isClearable
                              placeholder="Select expense code"
                            />
                          </div>
                          <div className="col-md-6">
                            <input
                              type="number"
                              className="form-control "
                              required
                              value={amount}
                              onChange={(e) => setAmount(e.target.value)}
                              placeholder="Amount"
                            />
                          </div>
                        </div>
                        <div className="mb-2">
                          <input
                            type="text"
                            className="form-control "
                            value={lineDescription}
                            onChange={(e) => setLineDescription(e.target.value)}
                            placeholder="Description (optional)"
                          />
                        </div>
                        <div className="d-flex gap-2">
                          <button
                            className="btn btn-warning btn-sm d-flex align-items-center"
                            type="submit"
                          >
                            <Check size={16} className="me-1" />
                            {submitting ? "Updating..." : "Update"}
                          </button>

                          <button
                            className="btn btn-outline-secondary btn-sm d-flex align-items-center"
                            type="button"
                            onClick={resetForm}
                          >
                            <X size={16} className="me-1" />
                            Cancel
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                ) : (
                  // Display Mode
                  <div className="card">
                    <div className="card-body py-2">
                      <div className="row align-items-center">
                        <div className="col-md-4">
                          <div className="fw-medium text-primary">
                            {getExpenseCodeLabel(line.expenseCode)}
                          </div>
                          <small className="text-muted">
                            {line.expenseCode}
                          </small>
                        </div>
                        <div className="col-md-3">
                          <div className="fw-bold text-end">
                            {Number(line.amount).toLocaleString(undefined, {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            })}
                          </div>
                        </div>
                        <div className="col-md-3">
                          <div className="text-muted small">
                            {line.description || "-"}
                          </div>
                        </div>
                        {isEditable && (
                          <div className="col-md-2 text-end">
                            <div className="d-flex gap-2 justify-content-end">
                              <button
                                className="btn btn-sm btn-light text-primary border-0 rounded-circle d-flex align-items-center justify-content-center"
                                onClick={() => startEdit(line)}
                                title="Edit line"
                                style={{ width: "32px", height: "32px" }}
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                className="btn btn-sm btn-light text-danger border-0 rounded-circle d-flex align-items-center justify-content-center"
                                onClick={() => handleDelete(line)}
                                title="Delete line"
                                style={{ width: "32px", height: "32px" }}
                              >
                                <Trash size={14} />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
