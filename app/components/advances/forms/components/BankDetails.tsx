"use client";

import React, { useEffect } from "react";
import FormInput from "@/app/components/inputs/FormInput";
import FormSelect from "@/app/components/inputs/FormSelect";

interface BankDetailsProps {
  accountNo: string;
  setAccountNo: (val: string) => void;
  bank: string;
  setBank: (val: string) => void;
  bankName?: string;
  setBankName?: (val: string) => void;
  branch: string;
  setBranch: (val: string) => void;
  branchName?: string;
  setBranchName?: (val: string) => void;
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
  addOther?: boolean,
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
                                      bankName,
                                      setBankName,
                                      branch,
                                      setBranch,
                                      branchName,
                                      setBranchName,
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
                                      addOther = false,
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
      ? {backgroundColor: "#f1f1f1", color: "#6b7280", cursor: "not-allowed"}
      : {};

  let bankOptions = [
    {code: "", description: "-- Select Bank --"},
    ...banks.map((b) => ({
      code: b.no,
      description: `${b.no} — ${b.name}`,
    })),
  ];

  if (addOther) {
    bankOptions = [...bankOptions, {code: "OTHER", description: "Other Bank"}];
  }

  let branchOptions = [
    {code: "", description: "-- Select Branch --"},
    ...filteredBranches.map((b) => ({
      code: b.branchNo,
      description: `${b.branchNo} — ${b.name}`,
    })),
  ];

  if (addOther) {
    branchOptions = [...branchOptions, {code: "OTHER", description: "Other Branch"}];
  }

  return (
    <div className="fade-in">
      {isLoading && (
        <div className="mb-3">
          <div className="d-flex align-items-center gap-2 text-muted">
            <div
              className="spinner-border spinner-border-sm"
              style={{width: "1rem", height: "1rem"}}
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
          {isLoading ? (
            <SkeletonSelect/>
          ) : (
            bank === 'OTHER' || (bank === '' && bankName) ? (
              <FormInput
                label="Bank Name"
                value={bankName}
                onChange={(value) => {
                  setBankName(value);
                }}
                placeholder="Enter bank name"
                required
                disabled={isDisabled}
              />
            ) : (
              <FormSelect
                id="bank"
                label="Specify Bank"
                value={bank}
                onChange={(value) => {
                  setBank(value || "");
                  onManualBankChange?.();
                  if (value === "OTHER") {
                    setBranch("OTHER");
                  }
                }}
                options={bankOptions}
                isSearchable={true}
                required
                disabled={isDisabled}
              />
            )
          )}
        </div>

        <div className="col-12 col-md-6 mb-3">
          {isLoading ? (
            <SkeletonSelect/>
          ) : (
            branch === 'OTHER' || (branch === '' && branchName) ? (
              <FormInput
                label="Branch Name"
                value={branchName}
                onChange={(value) => {
                  setBranchName(value);
                }}
                placeholder="Enter branch name"
                required
                disabled={isDisabled}
              />
            ) : (
              <FormSelect
                id="branch"
                label="Specify Branch"
                value={branch}
                onChange={(value) => {
                  setBranch(value || "");
                }}
                options={branchOptions}
                isSearchable={true}
                required
                disabled={isDisabled}
              />
            )
          )}
        </div>

        <div className="col-12 col-md-6 mb-3">
          <label htmlFor="account-name" className="form-label">
            Account Name {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <SkeletonInput/>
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
            <SkeletonInput/>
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

        {(isRTGS || isEFT) && (
          <div className="col-12 col-md-6 mb-3">
            <label htmlFor="swift-code" className="form-label">
              Swift Code {isRTGS && <span className="text-danger">*</span>}
            </label>
            {isLoading ? (
              <SkeletonInput/>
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
        )}
      </div>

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
