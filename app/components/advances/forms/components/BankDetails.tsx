"use client";

import React, { useEffect } from "react";
import Select from "react-select";

interface BankDetailsProps {
  accountNo: string;
  setAccountNo: (val: string) => void;
  bank: string;
  setBank: (val: string) => void;
  branch: string;
  setBranch: (val: string) => void;
  chequeName: string;
  setChequeName: (val: string) => void;
  swiftCode: string;
  setSwiftCode: (val: string) => void;
  paymentMethod: string;
  banks: any[];
  filteredBranches: any[];
  isLoading?: boolean;
  isViewMode?: boolean;
  status?: string;
  onManualBankChange?: () => void;
}

const SkeletonSelect = () => (
  <div
    className="skeleton-box"
    style={{
      height: "38px",
      borderRadius: "0.375rem",
      backgroundColor: "#f1f3f4",
      animation: "pulse 1.5s ease-in-out infinite",
    }}
  />
);

const SkeletonInput = () => (
  <div
    className="skeleton-box"
    style={{
      height: "38px",
      borderRadius: "0.375rem",
      backgroundColor: "#f1f3f4",
      animation: "pulse 1.5s ease-in-out infinite",
    }}
  />
);

export default function BankDetails({
  accountNo,
  setAccountNo,
  bank,
  setBank,
  branch,
  setBranch,
  chequeName,
  setChequeName,
  swiftCode,
  setSwiftCode,
  paymentMethod,
  banks,
  filteredBranches,
  isLoading = false,
  isViewMode = false,
  status = "",
  onManualBankChange,
}: BankDetailsProps) {
  useEffect(() => {
    console.log("📍 [BankDetails] branch prop updated:", branch);
  }, [branch]);

  const isRTGS = paymentMethod === "RTGS";
  const isEFT = paymentMethod === "EFT";
  const isCHEQUE = paymentMethod === "CHEQUE";

  const isRequired = isRTGS || isCHEQUE || isEFT;
  const isDisabled =
    isViewMode || status === "Pending Approval" || status === "Released";

  const readOnlyStyle =
    !["Open", "Rejected", ""].includes(status) || isDisabled
      ? { backgroundColor: "#f1f1f1", color: "#6b7280", cursor: "not-allowed" }
      : {};

  const defaultBankOption = { value: "", label: "-- Select Bank --" };
  const defaultBranchOption = { value: "", label: "-- Select Branch --" };

  const bankOptions = [
    defaultBankOption,
    ...banks.map((b) => ({
      value: b.no,
      label: `${b.no} — ${b.name}`,
    })),
  ];

  const branchOptions = [
    defaultBranchOption,
    ...filteredBranches.map((b) => ({
      value: b.branchNo,
      label: `${b.branchNo} — ${b.name}`,
    })),
  ];

  return (
    <div className="fade-in">
      {isLoading && (
        <div className="mb-3">
          <div className="d-flex align-items-center gap-2 text-muted">
            <div
              className="spinner-border spinner-border-sm"
              style={{ width: "1rem", height: "1rem" }}
              role="status"
            >
              <span className="visually-hidden">Loading...</span>
            </div>
            <span className="small">Loading banking information...</span>
          </div>
        </div>
      )}

      <div className="row">
        <div className="col-12 col-md-6 mb-3">
          <label htmlFor="bank" className="form-label">
            Select Bank {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <SkeletonSelect />
          ) : (
            <Select
              id="bank"
              options={bankOptions}
              value={
                bankOptions.find((b) => b.value === bank) || defaultBankOption
              }
              onChange={(option) => {
                setBank(option?.value || "");
                onManualBankChange?.();
              }}
              isDisabled={isDisabled}
              isClearable
              placeholder="Select Bank"
              styles={{ control: (base) => ({ ...base, ...readOnlyStyle }) }}
            />
          )}
        </div>

        <div className="col-12 col-md-6 mb-3">
          <label htmlFor="branch" className="form-label">
            Select Branch {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <SkeletonSelect />
          ) : (
            <Select
              id="branch"
              options={branchOptions}
              value={
                branch ? branchOptions.find((b) => b.value === branch) : null
              }
              onChange={(option) => setBranch(option?.value || "")}
              isDisabled={!bank || isDisabled}
              isClearable
              placeholder="-- Select Branch --"
              styles={{ control: (base) => ({ ...base, ...readOnlyStyle }) }}
            />
          )}
        </div>
      </div>

      <div className="row">
        <div className="col-12 col-md-6 mb-3">
          <label htmlFor="account-name" className="form-label">
            Account Name {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <SkeletonInput />
          ) : (
            <input
              id="account-name"
              type="text"
              className="form-control"
              value={chequeName}
              onChange={(e) => setChequeName(e.target.value)}
              required={isRequired}
              disabled={isDisabled}
              style={readOnlyStyle}
            />
          )}
        </div>

        <div className="col-12 col-md-6 mb-3">
          <label htmlFor="account-no" className="form-label">
            Account No. {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <SkeletonInput />
          ) : (
            <input
              id="account-no"
              type="text"
              className="form-control"
              value={accountNo}
              onChange={(e) => setAccountNo(e.target.value)}
              required={isRequired}
              disabled={isDisabled}
              style={readOnlyStyle}
            />
          )}
        </div>
      </div>

      {(isRTGS || isEFT) && (
        <div className="row">
          <div className="col-12 mb-3">
            <label htmlFor="swift-code" className="form-label">
              Swift Code {isRTGS && <span className="text-danger">*</span>}
            </label>
            {isLoading ? (
              <SkeletonInput />
            ) : (
              <input
                id="swift-code"
                type="text"
                className="form-control"
                value={swiftCode}
                onChange={(e) => setSwiftCode(e.target.value)}
                required={isRTGS}
                disabled={isDisabled}
                style={readOnlyStyle}
              />
            )}
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse {
          0%,
          100% {
            opacity: 1;
          }
          50% {
            opacity: 0.5;
          }
        }
      `}</style>
    </div>
  );
}
