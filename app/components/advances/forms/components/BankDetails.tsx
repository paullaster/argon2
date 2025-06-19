"use client";

import React from "react";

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
}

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
}: BankDetailsProps) {
  const isRTGS = paymentMethod === "RTGS";
  const isEFT = paymentMethod === "EFT";
  const isCHEQUE = paymentMethod === "CHEQUE";

  const isRequired = isRTGS || isCHEQUE || isEFT;
  const isDisabled =
    isViewMode || status === "Pending Approval" || status === "Released";

  const readOnlyStyle =
    !["Open", ""].includes(status) || isDisabled
      ? { backgroundColor: "#f1f1f1", color: "#6b7280", cursor: "not-allowed" }
      : {};

  return (
    <div className="fade-in">
      <div className="grid-bank">
        {/* Account No */}
        <div className="form-group">
          <label htmlFor="account-no" className="form-label">
            Account No. {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <div
              className="skeleton-box"
              style={{ height: "38px", borderRadius: "0.375rem" }}
            />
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

        {/* Select Bank */}
        <div className="form-group">
          <label htmlFor="bank" className="form-label">
            Select Bank {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <div
              className="skeleton-box"
              style={{ height: "38px", borderRadius: "0.375rem" }}
            />
          ) : (
            <select
              id="bank"
              className="form-select"
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              required={isRequired}
              disabled={isDisabled}
              style={readOnlyStyle}
            >
              <option value="">Select Bank</option>
              {banks.map((b) => (
                <option key={b.no} value={b.no}>
                  {b.no} — {b.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Select Branch */}
        <div className="form-group">
          <label htmlFor="branch" className="form-label">
            Select Branch {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <div
              className="skeleton-box"
              style={{ height: "38px", borderRadius: "0.375rem" }}
            />
          ) : (
            <select
              id="branch"
              className="form-select"
              value={branch}
              onChange={(e) => setBranch(e.target.value)}
              required={isRequired}
              disabled={!bank || isDisabled}
              style={readOnlyStyle}
            >
              <option value="">Select Branch</option>
              {filteredBranches.map((bb) => (
                <option key={bb.branchNo} value={bb.branchNo}>
                  {bb.branchNo} — {bb.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Account Name */}
        <div className="form-group">
          <label htmlFor="account-name" className="form-label">
            Account Name {isRequired && <span className="text-danger">*</span>}
          </label>
          {isLoading ? (
            <div
              className="skeleton-box"
              style={{ height: "38px", borderRadius: "0.375rem" }}
            />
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

        {/* Swift Code */}
        {(isRTGS || isEFT) && (
          <div className="form-group full-span">
            <label htmlFor="swift-code" className="form-label">
              Swift Code {isRTGS && <span className="text-danger">*</span>}
            </label>
            {isLoading ? (
              <div
                className="skeleton-box"
                style={{ height: "38px", borderRadius: "0.375rem" }}
              />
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
        .grid-bank {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 1rem;
          margin-bottom: 1rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .full-span {
          grid-column: span 2;
        }

        @media (max-width: 768px) {
          .full-span {
            grid-column: span 1;
          }
        }
      `}</style>
    </div>
  );
}
