"use client";

import React, {useEffect, useMemo, useState} from "react";
import Swal from "sweetalert2";
import Select from "react-select";
import { useMySetups } from "@/app/context/SetupContext";
import {
  createResource,
  patchResource,
  deleteResource,
} from "@/app/lib/api/http";
import { Pencil, Trash, Plus, X, Check, Loader2 } from "lucide-react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { formatCurrency, pluralize } from "@/app/utils/helpers";
import FormNumberInput from "@/app/components/inputs/FormNumberInput";
import {PER_DIEM_TYPES, TemporaryLine} from "@/app/types/advance";

interface ClaimLinesFormProps {
  claimNo: string;
  existingLines: any[];
  loading: boolean;
  refetchClaimData: () => void;
  status?: string;
  attachmentCount?: number;
  expenseType: { label: string; value: string } | null;
  temporaryLines: any[];
  setTemporaryLines: (lines: (prev) => TemporaryLine[]) => void;
}

export default function ClaimLinesForm({
                                         claimNo,
                                         existingLines,
                                         loading,
                                         refetchClaimData,
                                         status,
                                         expenseType,
                                         temporaryLines,
                                         setTemporaryLines,
                                       }: ClaimLinesFormProps) {
  const [expenseCode, setExpenseCode] = useState<string | null>(null);
  const [expenseCurrencyAmount, setExpenseCurrencyAmount] = useState<number | string>("");
  const [currencyCode, setCurrencyCode] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [deletingLineId, setDeletingLineId] = useState<string | null>(null);
  const [refetching, setRefetching] = useState(false);
  const isEditable = !status || ["open", "rejected"].includes(status.toLowerCase());
  const [expenseDate, setExpenseDate] = useState<string>("");
  const [missionType, setMissionType] = useState<string>("");
  const [missionCountry, setMissionCountry] = useState<string>("");
  const [Quantity, setQuantity] = useState<number | null>(null);
  const [perdiemType, setPerdiemType] = useState<string>("");

  const {expenseCodes, globalCurrencies, missionTypes, countriesRegions, fetchSetups} = useMySetups();
  const setupsLoading = expenseCodes.length === 0;

  function decodeDocumentType(value: string): string {
    return value.replace(/_x0020_/g, " ");
  }

  useEffect(() => {
    fetchSetups([
      "expenseCodes",
      "globalCurrencies",
      "countriesRegions",
      "missionTypes"
    ], true);
  }, [fetchSetups]);

  const filteredExpenseCodes = expenseCodes.filter((code) => {
    if (!expenseType?.value) return false;
    return code.imprestType === expenseType.value && code.isClaim === true;
  });

  const resetForm = () => {
    setExpenseCode(null);
    setExpenseCurrencyAmount("");
    setCurrencyCode("");
    setExpenseDate("");
    setMissionType("");
    setMissionCountry("");
    setQuantity(null);
    setPerdiemType("");
    setShowAddForm(false);
    setEditingLineId(null);
  };

  const handleError = (error: any, context: string) => {
    console.error(`❌ ${context}:`, error);
    resetForm();
    const errorMessage = error?.message || error || "An unexpected error occurred";
    Swal.fire("Error", errorMessage, "error");
  };

  const handleSubmit = async (e?: React.FormEvent, editingLine?: any) => {
    e?.preventDefault();

    if (
        !expenseCode ||
        (!Quantity && !expenseCurrencyAmount) ||
        !expenseDate ||
        !currencyCode
    ) {
      Swal.fire("Missing Info", "Fill all required fields", "warning");
      return;
    }

    const selectedDate = new Date(expenseDate);
    const today = new Date();
    today.setHours(23, 59, 59, 999);

    if (selectedDate > today) {
      Swal.fire("Invalid Date", "Expense date cannot be in the future", "warning");
      return;
    }

    setSubmitting(true);

    try {
      const basePayload = {
        documentNo: claimNo,
        expenseCode,
        expenseCurrencyCode: currencyCode === "KES" ? "" : currencyCode,
        expenseDate,
        // ...(missionType || missionCountry ? {} : {
        //   ...(!Quantity && { expenseCurrencyAmount: Number(expenseCurrencyAmount) })
        // }),
        expenseCurrencyAmount: Number(expenseCurrencyAmount),
        ...(missionType && { missionType }),
        ...(missionCountry && { missionCountry }),
        ...(Quantity && { Quantity }),
        ...(perdiemType && { perdiemType })
      };

      console.log('basePayload', basePayload)

      if (editingLine?.lineNo) {
        if (editingLine.isTemporary) {
          // Update temporary line in state
          setTemporaryLines(prev =>
              prev.map(line =>
                  line.lineNo === editingLine.lineNo
                      ? { ...basePayload, lineNo: editingLine.lineNo, isTemporary: true }
                      : line
              )
          );

          toast.success("Temporary expense updated", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: true,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: false,
            theme: "light",
          });

          resetForm();
          return;
        }

        // Update persisted line via API
        const res = await patchResource("advanceClaimsLines", {
          primaryKey: ["documentNo", "documentType", "lineNo"],
          data: {
            ...basePayload,
            documentType: decodeDocumentType(editingLine.documentType),
            lineNo: editingLine.lineNo,
          },
        });

        if (res?.error) {
          throw new Error(res.error.message || "Failed to update expense line");
        }
      } else {
        const hasValidClaimNo = claimNo && claimNo !== "" && claimNo !== "temp";
        const hasExistingClaimData = existingLines.some(line => !line.isTemporary);

        if (!hasValidClaimNo || !hasExistingClaimData) {
          // Add new temporary line
          const tempLine = {
            ...basePayload,
            documentNo: claimNo || "temp",
            lineNo: `temp_${Date.now()}`,
            isTemporary: true,
          };

          setTemporaryLines(prev => [...prev, tempLine]);

          toast.success("Expense category saved (will be submitted with claim)", {
            position: "top-right",
            autoClose: 3000,
            hideProgressBar: true,
            closeOnClick: true,
            pauseOnHover: true,
            draggable: false,
            theme: "light",
          });

          resetForm();
          return;
        }

        // Add new persisted line via API
        const res = await createResource("advanceClaimsLines", {data: basePayload});
        if (res?.error) {
          throw new Error(res.error.message || "Failed to save expense line");
        }
      }

      // Success handling
      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.addEventListener("mouseenter", Swal.stopTimer);
          toast.addEventListener("mouseleave", Swal.resumeTimer);
        },
      });

      Toast.fire({
        icon: "success",
        title: editingLine ? "Expense updated successfully" : "Expense saved successfully",
      });

      resetForm();
      setRefetching(true);
      await refetchClaimData();
      setRefetching(false);
    } catch (err: any) {
      const hasValidClaimNo = claimNo && claimNo !== "" && claimNo !== "temp";
      if (hasValidClaimNo) {
        try {
          setRefetching(true);
          await refetchClaimData();
          setRefetching(false);
        } catch (refetchError) {
          console.error("❌ Failed to refetch after error:", refetchError);
          setRefetching(false);
        }
      }

      handleError(err, "Expense submission");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (row: any) => {
    const confirm = await Swal.fire({
      title: "Delete Line?",
      text: "Are you sure you want to delete this line?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, delete it!",
    });

    if (!confirm.isConfirmed) return;

    if (row.isTemporary) {
      setTemporaryLines(prev => prev.filter(line => line.lineNo !== row.lineNo));
      Swal.fire("Deleted!", "The line has been deleted.", "success");
      return;
    }

    setDeletingLineId(row.lineNo);

    try {
      const res = await deleteResource("advanceClaimsLines", {
        primaryKey: ["documentNo", "documentType", "lineNo"],
        data: {
          documentNo: row.documentNo,
          documentType: decodeDocumentType(row.documentType),
          lineNo: row.lineNo,
        },
      });

      if (res?.error) {
        throw new Error(res.error.message || "Delete failed");
      }

      Swal.fire("Deleted!", "The line has been deleted.", "success");
      setRefetching(true);
      await refetchClaimData();
      setRefetching(false);
    } catch (err: any) {
      const hasValidClaimNo = claimNo && claimNo !== "" && claimNo !== "temp";
      if (hasValidClaimNo) {
        try {
          setRefetching(true);
          await refetchClaimData();
          setRefetching(false);
        } catch (refetchError) {
          console.error("❌ Failed to refetch after delete error:", refetchError);
          setRefetching(false);
        }
      }

      console.error("❌ Expense deletion:", err);
      const errorMessage = err?.message || err || "Failed to delete expense line";
      Swal.fire("Error", errorMessage, "error");
    } finally {
      setDeletingLineId(null);
    }
  };

  const startEdit = (line: any) => {
    setExpenseCode(line.expenseCode || null);
    setExpenseCurrencyAmount(line.expenseCurrencyAmount || "");
    setCurrencyCode(line.expenseCurrencyCode || "");
    setExpenseDate(line.expenseDate || "");
    setMissionType(line.missionType || "");
    setMissionCountry(line.missionCountry || "");
    setQuantity(line.Quantity || null);
    setPerdiemType(line.perdiemType || "");
    setEditingLineId(line.lineNo);
  };

  const expenseOptions = filteredExpenseCodes.map((code) => ({
    value: code.code,
    label: code.description,
  }));

  const getExpenseCodeLabel = (code: string) => {
    const found = expenseCodes.find((exp) => exp.code === code);
    return found ? found.description : code;
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return dateString;
    }
  };

  useEffect(() => {
    if ((missionType || missionCountry || Quantity) && perdiemType === "Full Board") {
      setExpenseCurrencyAmount("");
    }
  }, [missionType, missionCountry, Quantity]);

  const displayedLines = useMemo(() => {
    const uniqueLines = new Map();

    // Add existing lines first
    existingLines.forEach(line => {
      uniqueLines.set(`${line.expenseCode}-${line.expenseDate}`, line);
    });

    // Add temporary lines if they don't conflict
    temporaryLines.forEach(line => {
      const key = `${line.expenseCode}-${line.expenseDate}`;
      if (!uniqueLines.has(key)) {
        uniqueLines.set(key, line);
      }
    });

    return Array.from(uniqueLines.values());
  }, [existingLines, temporaryLines]);

  if (!expenseType) {
    return (
        <div className="text-center py-4">
          <div className="alert alert-info">
            <h6 className="mb-2">Select Expense Type First</h6>
            <p className="mb-0 small">
              Please select an expense type in the Expense Details section above
              to add expense categories.
            </p>
          </div>
        </div>
    );
  }

  if (loading) {
    return (
        <div className="text-center py-4">
          <div className="d-flex flex-column align-items-center">
            <Loader2 size={24} className="mb-2 text-primary animate-spin"/>
            <p className="mt-1 text-muted small mb-0">Loading claim lines...</p>
          </div>
        </div>
    );
  }

  return (
      <div className="p-0">
        <div className="card bg-primary bg-opacity-10 border-primary border-opacity-25 mb-2">
          <div className="card-body p-2">
            <div className="d-flex align-items-center">
              <small className="text-primary fw-medium">
                Expense Type: <span className="fw-bold">{expenseType.label}</span>
              </small>
              <small className="text-muted ms-auto">
                {pluralize(filteredExpenseCodes.length, 'category', 'categories')} available
              </small>
            </div>
          </div>
        </div>

        <div className="card bg-light border-0 mb-2 position-relative">
          {refetching && (
              <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-white bg-opacity-75 rounded">
                <Loader2 size={16} className="text-primary animate-spin"/>
              </div>
          )}
          <div className="card-body p-2">
            <div className="d-flex justify-content-between align-items-center">
              <small className="text-muted">
                Items: <span className="fw-bold">{displayedLines.length}</span>
              </small>
              {isEditable && !showAddForm && (
                  <button
                      className="btn btn-outline-primary btn-sm py-1 px-2 ms-2"
                      onClick={() => setShowAddForm(true)}
                      disabled={setupsLoading || filteredExpenseCodes.length === 0}
                      style={{fontSize: "12px"}}
                  >
                    {setupsLoading ? (
                        <>
                          <Loader2 size={12} className="me-1 animate-spin"/>
                          Loading...
                        </>
                    ) : filteredExpenseCodes.length === 0 ? (
                        <>No Categories</>
                    ) : (
                        <>
                          <Plus size={12} className="me-1"/>
                          Add
                        </>
                    )}
                  </button>
              )}
            </div>
          </div>
        </div>

        {isEditable && showAddForm && (
            <div className="mb-2">
              <div className="card border-secondary">
                <div className="card-header bg-secondary text-white py-1 px-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <small className="fw-medium">Add Expense</small>
                    <button
                        type="button"
                        className="btn btn-sm p-0 text-white"
                        onClick={resetForm}
                        style={{fontSize: "12px"}}
                        disabled={submitting}
                    >
                      <X size={14}/>
                    </button>
                  </div>
                </div>
                <div className="card-body p-2">
                  <div className="">
                    <div className="row g-1">
                      <div className="col-3 mb-3">
                        <label className="form-label mb-1 small">Category</label>
                        <Select
                            options={expenseOptions}
                            value={expenseOptions.find((opt) => opt.value === expenseCode)}
                            onChange={(selected) => setExpenseCode(selected?.value || null)}
                            isClearable
                            isSearchable
                            isLoading={setupsLoading}
                            isDisabled={submitting || setupsLoading}
                            placeholder={setupsLoading ? "Loading..." : "Select category"}
                            noOptionsMessage={() => "No categories available for this expense type"}
                            key={`add-form-${showAddForm}`}
                            styles={{
                              control: (provided, state) => ({
                                ...provided,
                                minHeight: "31px",
                                height: "31px",
                                fontSize: "14px",
                                borderRadius: "0.375rem",
                                borderColor: state.isFocused ? "#86b7fe" : "#ced4da",
                                boxShadow: state.isFocused
                                    ? "0 0 0 0.25rem rgba(13, 110, 253, 0.25)"
                                    : "none",
                                "&:hover": {
                                  borderColor: "#ced4da",
                                },
                                opacity: submitting || setupsLoading ? 0.6 : 1,
                              }),
                              valueContainer: (provided) => ({
                                ...provided,
                                height: "29px",
                                padding: "0 8px",
                              }),
                              input: (provided) => ({
                                ...provided,
                                margin: "0px",
                                padding: "0px",
                              }),
                              indicatorsContainer: (provided) => ({
                                ...provided,
                                height: "31px",
                              }),
                              indicatorSeparator: () => ({
                                display: "none",
                              }),
                              dropdownIndicator: (provided) => ({
                                ...provided,
                                padding: "4px",
                              }),
                              clearIndicator: (provided) => ({
                                ...provided,
                                padding: "4px",
                              }),
                              menu: (provided) => ({
                                ...provided,
                                fontSize: "14px",
                                zIndex: 9999,
                              }),
                              option: (provided) => ({
                                ...provided,
                                fontSize: "14px",
                                padding: "8px 12px",
                              }),
                            }}
                        />
                      </div>
                      <div className="col-3 mb-3">
                        <label className="form-label mb-1 small">Type</label>
                        <select
                            className="form-select"
                            value={perdiemType}
                            onChange={(e) => setPerdiemType(e.target.value)}
                            disabled={!isEditable || expenseCode !== "PERDIEM"}
                            required
                            style={{
                              minHeight: "31px",
                              height: "32px",
                              fontSize: "14px",
                              borderRadius: "0.375rem"
                            }}
                        >
                          <option value="">-- Select Type --</option>
                          {PER_DIEM_TYPES.map((type: any) => (
                              <option className="form-select" value={type} key={type}>
                                {type}
                              </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-3 mb-3">
                        <label className="form-label mb-1 small">Amount</label>
                        <input
                            type="number"
                            className="form-control form-control-sm"
                            required
                            value={expenseCurrencyAmount}
                            onChange={(e) => setExpenseCurrencyAmount(e.target.value)}
                            placeholder="0.00"
                            disabled={
                                !isEditable ||
                                (expenseCode === "PERDIEM" && perdiemType === "Full Board")
                            }
                            style={{fontSize: "14px"}}
                        />
                      </div>
                      <div className="col-3 mb-3">
                        <label className="form-label mb-1 small">Currency Code</label>
                        <select
                            className="form-select"
                            value={currencyCode}
                            onChange={(e) => setCurrencyCode(e.target.value)}
                            disabled={submitting}
                            required
                            style={{
                              minHeight: "31px",
                              height: "34px",
                              fontSize: "14px",
                              borderRadius: "0.375rem"
                            }}
                        >
                          <option value="">-- Select Currency --</option>
                          <option value="KES">Kenyan Shilling</option>
                          {globalCurrencies.map((c: any) => (
                              <option key={c.code} value={c.code}>
                                {c.description}
                              </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-3 mb-3">
                        <label className="form-label mb-1 small">Expense Date</label>
                        <input
                            type="date"
                            className="form-control form-control-sm"
                            value={expenseDate}
                            onChange={(e) => setExpenseDate(e.target.value)}
                            max={new Date().toISOString().split("T")[0]}
                            required
                            disabled={submitting}
                            style={{fontSize: "14px"}}
                        />
                      </div>
                      <div className="col-3 mb-3">
                        <label className="form-label mb-1 small">Select Mission</label>
                        <select
                            className="form-select"
                            value={missionType}
                            onChange={(e) => setMissionType(e.target.value)}
                            disabled={!isEditable || expenseCode !== "PERDIEM"}
                            style={
                              !isEditable || expenseCode !== "PERDIEM"
                                  ? { backgroundColor: '#F1F1F1', color: '#6B7280', cursor: 'not-allowed' }
                                  : {}
                            }
                        >
                          <option value="">-- Select Mission Type --</option>
                          {missionTypes.map((mission) => (
                              <option key={mission.code} value={mission.code}>
                                {mission.description}
                              </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-3 mb-3">
                        <label className="form-label mb-1 small">Select Country</label>
                        <Select
                            className="basic-single"
                            classNamePrefix="select"
                            value={countriesRegions.find(country => country.code === missionCountry) || null}
                            onChange={(selectedOption) => {
                              setMissionCountry(selectedOption?.code || "")
                            }}
                            options={countriesRegions}
                            getOptionLabel={(option) => option.name}
                            getOptionValue={(option) => option.code}
                            isSearchable
                            placeholder="Select Country"
                            isDisabled={!isEditable || expenseCode !== "PERDIEM"}
                            styles={{
                              control: (provided) => ({
                                ...provided,
                                minHeight: '38px',
                              }),
                              option: (provided, state) => ({
                                ...provided,
                                color: '#1F2937',
                                backgroundColor: state.isSelected ? '#E5E7EB' : state.isFocused ? '#F3F4F6' : 'white',
                              }),
                              singleValue: (provided) => ({
                                ...provided,
                                color: !isEditable ? '#6B7280' : provided.color,
                              }),
                            }}
                        />
                      </div>
                      <div className="col-3 mb-3">
                        <label className="form-label mb-1 small">Number of Days</label>
                        <FormNumberInput
                            value={Quantity}
                            onChange={(value) => setQuantity(value)}
                            required
                            styles="mb-0"
                            disabled={
                                !isEditable || expenseCode !== "PERDIEM" ||
                                (expenseCodes?.find(item => item.code === expenseCode)?.isSecurityMoney ?? false)
                            }
                            placeholder="Enter amount"
                        />
                      </div>
                    </div>
                    <div className="d-flex justify-content-end">
                      <div className="">
                        <button
                            className="btn btn-success btn-sm w-100 d-flex align-items-center justify-content-center gap-1"
                            type="button"
                            onClick={handleSubmit}
                            disabled={
                                submitting ||
                                setupsLoading ||
                                !expenseCode ||
                                !expenseDate ||
                                !currencyCode
                            }
                            style={{fontSize: "12px", height: "31px"}}
                        >
                          {submitting ? (
                              <Loader2 size={12} className="animate-spin"/>
                          ) : (
                              <>
                                <Check size={12}/>
                                Save
                              </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        )}

        <div>
          {displayedLines.length === 0 ? (
              <div className="text-center py-2 text-muted">
                <Plus size={20} className="mb-1 opacity-50"/>
                <p className="mb-0 small">No expenses added</p>
              </div>
          ) : (
              <div className="d-flex flex-column gap-1">
                {displayedLines.map((line, index) => (
                    <div key={`${line.lineNo}-${line.isTemporary ? 'temp' : 'perm'}-${index}`}>
                      {editingLineId === line.lineNo ? (
                          <div className="card border-warning">
                            <div className="card-header bg-secondary text-white py-1 px-2">
                              <div className="d-flex justify-content-between align-items-center">
                                <small className="fw-medium">Edit Expense</small>
                                <button
                                    className="btn btn-sm p-0 text-white"
                                    onClick={resetForm}
                                    disabled={submitting}
                                >
                                  <X size={14}/>
                                </button>
                              </div>
                            </div>
                            <div className="card-body p-2">
                              <div>
                                <div className="row g-1">
                                  <div className="col-3">
                                    <label className="form-label mb-1 small">Category</label>
                                    <Select
                                        options={expenseOptions}
                                        value={expenseOptions.find((opt) => opt.value === expenseCode)}
                                        onChange={(selected) => setExpenseCode(selected?.value || null)}
                                        isClearable
                                        isSearchable
                                        isDisabled={submitting}
                                        placeholder="Select category"
                                        key={`edit-form-${editingLineId}`}
                                        styles={{
                                          control: (provided, state) => ({
                                            ...provided,
                                            minHeight: "31px",
                                            height: "31px",
                                            fontSize: "14px",
                                            borderRadius: "0.375rem",
                                            borderColor: state.isFocused ? "#86b7fe" : "#ced4da",
                                            boxShadow: state.isFocused
                                                ? "0 0 0 0.25rem rgba(13, 110, 253, 0.25)"
                                                : "none",
                                            "&:hover": {
                                              borderColor: "#ced4da",
                                            },
                                            opacity: submitting ? 0.6 : 1,
                                          }),
                                          valueContainer: (provided) => ({
                                            ...provided,
                                            height: "29px",
                                            padding: "0 8px",
                                          }),
                                          input: (provided) => ({
                                            ...provided,
                                            margin: "0px",
                                            padding: "0px",
                                          }),
                                          indicatorsContainer: (provided) => ({
                                            ...provided,
                                            height: "31px",
                                          }),
                                          indicatorSeparator: () => ({
                                            display: "none",
                                          }),
                                          dropdownIndicator: (provided) => ({
                                            ...provided,
                                            padding: "4px",
                                          }),
                                          clearIndicator: (provided) => ({
                                            ...provided,
                                            padding: "4px",
                                          }),
                                          menu: (provided) => ({
                                            ...provided,
                                            fontSize: "14px",
                                            zIndex: 9999,
                                          }),
                                          option: (provided) => ({
                                            ...provided,
                                            fontSize: "14px",
                                            padding: "8px 12px",
                                          }),
                                        }}
                                    />
                                  </div>
                                  <div className="col-3 mb-3">
                                    <label className="form-label mb-1 small">Type</label>
                                    <select
                                        className="form-select"
                                        value={perdiemType}
                                        onChange={(e) => setPerdiemType(e.target.value)}
                                        disabled={!isEditable || expenseCode !== "PERDIEM"}
                                        required
                                        style={{
                                          minHeight: "31px",
                                          height: "32px",
                                          fontSize: "14px",
                                          borderRadius: "0.375rem"
                                        }}
                                    >
                                      <option value="">-- Select Type --</option>
                                      {PER_DIEM_TYPES.map((type: any) => (
                                          <option className="form-select" value={type} key={type}>
                                            {type}
                                          </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="col-3">
                                    <label className="form-label mb-1 small">Amount</label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm"
                                        required
                                        value={expenseCurrencyAmount}
                                        onChange={(e) => setExpenseCurrencyAmount(e.target.value)}
                                        placeholder="0.00"
                                        disabled={
                                            !isEditable ||
                                            (expenseCode === "PERDIEM" && perdiemType === "Full Board")
                                        }
                                        style={{fontSize: "14px"}}
                                    />
                                  </div>
                                  <div className="col-3">
                                    <label className="form-label mb-1 small">Currency Code</label>
                                    <select
                                        className="form-select"
                                        value={currencyCode}
                                        onChange={(e) => setCurrencyCode(e.target.value)}
                                        disabled={submitting}
                                        required
                                        style={{
                                          minHeight: "31px",
                                          height: "34px",
                                          fontSize: "14px",
                                          borderRadius: "0.375rem"
                                        }}
                                    >
                                      <option value="">-- Select Currency --</option>
                                      <option value="KES">Kenyan Shilling</option>
                                      {globalCurrencies.map((c: any) => (
                                          <option key={c.code} value={c.code}>
                                            {c.description}
                                          </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="col-3">
                                    <label className="form-label mb-1 small">Expense Date</label>
                                    <input
                                        type="date"
                                        className="form-control form-control-sm"
                                        value={expenseDate}
                                        onChange={(e) => setExpenseDate(e.target.value)}
                                        max={new Date().toISOString().split("T")[0]}
                                        required
                                        disabled={submitting}
                                        style={{fontSize: "14px"}}
                                    />
                                  </div>
                                  <div className="col-3 mb-3">
                                    <label className="form-label mb-1 small">Select Mission</label>
                                    <select
                                        className="form-select"
                                        value={missionType}
                                        onChange={(e) => setMissionType(e.target.value)}
                                        disabled={!isEditable || expenseCode !== "PERDIEM"}
                                        style={
                                          !isEditable || expenseCode !== "PERDIEM"
                                              ? { backgroundColor: '#F1F1F1', color: '#6B7280', cursor: 'not-allowed' }
                                              : {}
                                        }
                                    >
                                      <option value="">-- Select Mission Type --</option>
                                      {missionTypes.map((mission) => (
                                          <option key={mission.code} value={mission.code}>
                                            {mission.description}
                                          </option>
                                      ))}
                                    </select>
                                  </div>
                                  <div className="col-3 mb-3">
                                    <label className="form-label mb-1 small">Select Country</label>
                                    <Select
                                        className="basic-single"
                                        classNamePrefix="select"
                                        value={countriesRegions.find(country => country.code === missionCountry) || null}
                                        onChange={(selectedOption) => {
                                          setMissionCountry(selectedOption?.code || "")
                                        }}
                                        options={countriesRegions}
                                        getOptionLabel={(option) => option.name}
                                        getOptionValue={(option) => option.code}
                                        isSearchable
                                        placeholder="Select Country"
                                        isDisabled={!isEditable || expenseCode !== "PERDIEM"}
                                        styles={{
                                          control: (provided) => ({
                                            ...provided,
                                            minHeight: '38px',
                                          }),
                                          option: (provided, state) => ({
                                            ...provided,
                                            color: '#1F2937',
                                            backgroundColor: state.isSelected ? '#E5E7EB' : state.isFocused ? '#F3F4F6' : 'white',
                                          }),
                                          singleValue: (provided) => ({
                                            ...provided,
                                            color: !isEditable ? '#6B7280' : provided.color,
                                          }),
                                        }}
                                    />
                                  </div>
                                  <div className="col-3 mb-3">
                                    <label className="form-label mb-1 small">Number of Days</label>
                                    <FormNumberInput
                                        value={Quantity}
                                        onChange={(value) => setQuantity(value)}
                                        required
                                        styles="mb-0"
                                        disabled={
                                            !isEditable || expenseCode !== "PERDIEM" ||
                                            (expenseCodes?.find(item => item.code === expenseCode)?.isSecurityMoney ?? false)
                                        }
                                        placeholder="Enter amount"
                                    />
                                  </div>
                                </div>
                                <div className="d-flex justify-content-end">
                                  <label className="form-label mb-1 small">&nbsp;</label>
                                  <div className="d-flex gap-1">
                                    <button
                                        className="btn btn-warning btn-sm flex-fill"
                                        type="button"
                                        onClick={(e) => handleSubmit(e, line)}
                                        disabled={
                                            submitting ||
                                            !expenseCode ||
                                            (perdiemType !== "Full Board" && !expenseCurrencyAmount) ||
                                            !expenseDate ||
                                            !currencyCode
                                        }
                                        style={{fontSize: "12px", height: "31px"}}
                                    >
                                      {submitting ? (
                                          <Loader2 size={12} className="animate-spin"/>
                                      ) : (
                                          <Check size={12}/>
                                      )}
                                    </button>
                                    <button
                                        className="btn btn-outline-secondary btn-sm"
                                        type="button"
                                        onClick={resetForm}
                                        disabled={submitting}
                                        style={{fontSize: "12px", height: "31px"}}
                                    >
                                      <X size={12}/>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                      ) : (
                          <div className={`card border-0 bg-light position-relative ${
                              deletingLineId === line.lineNo ? "opacity-50" : ""
                          }`}>
                            {deletingLineId === line.lineNo && (
                                <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center bg-white bg-opacity-75 rounded">
                                  <Loader2 size={16} className="text-danger animate-spin"/>
                                </div>
                            )}
                            <div className="card-body p-1">
                              <div className="d-flex align-items-center justify-content-between">
                                <div className="flex-grow-1 me-2">
                                  <div className="fw-medium text-primary small">
                                    {getExpenseCodeLabel(line.expenseCode)}
                                    {line.expenseDate && (
                                        <span className="text-muted ms-2" style={{fontSize: "11px"}}>
                                | Expense Date: {formatDate(line.expenseDate)}
                              </span>
                                    )}
                                    {line.isTemporary && (
                                        <span className="badge bg-warning text-dark ms-2" style={{fontSize: "10px"}}>
                                Pending
                              </span>
                                    )}
                                  </div>
                                </div>
                                <div className="text-end me-2">
                                  <div className="fw-bold small">
                                    {isNaN(Number(line.expenseCurrencyAmount))
                                        ? "-"
                                        : formatCurrency(line.expenseCurrencyAmount, line.expenseCurrencyCode)}
                                  </div>
                                </div>
                                {isEditable && (
                                    <div className="d-flex gap-1">
                                      <button
                                          className="btn btn-sm btn-light text-primary border-0 p-1"
                                          onClick={() => startEdit(line)}
                                          title="Edit"
                                          disabled={deletingLineId === line.lineNo || submitting}
                                          style={{width: "24px", height: "24px"}}
                                      >
                                        <Pencil size={12}/>
                                      </button>
                                      <button
                                          className="btn btn-sm btn-light text-danger border-0 p-1"
                                          onClick={() => handleDelete(line)}
                                          title="Delete"
                                          disabled={deletingLineId === line.lineNo || submitting}
                                          style={{width: "24px", height: "24px"}}
                                      >
                                        {deletingLineId === line.lineNo ? (
                                            <Loader2 size={12} className="animate-spin"/>
                                        ) : (
                                            <Trash size={12}/>
                                        )}
                                      </button>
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