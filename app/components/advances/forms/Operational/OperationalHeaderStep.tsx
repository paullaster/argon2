"use client";

import React from "react";
import { FormData } from "../../../../types/advance";
import { useMySetups } from "../../../../context/SetupContext";
import { findObjectFromArray } from "../../../../utils/helpers";
import { useAdvance } from "../../../../context/AdvanceContext";
import Select from "react-select";

interface OperationalHeaderStepProps {
  formData: FormData;
  onFormChange: (field: keyof FormData, value: string) => void;
  buttonsArray?: any;
}

export default function OperationalHeaderStep({
  formData,
  onFormChange,
  buttonsArray,
}: OperationalHeaderStepProps) {
  const {
    imprestTypes,
    travelRequests,
    banks,
    bankBranches,
    paymentMethods,
    globalCurrencies,
    PROJECT,
    DEPARTMENTS,
    OC,
  } = useMySetups();

  const { isNew, showAssociatedTravelRequestControl } = useAdvance();

  const buttonSet = buttonsArray(
    isNew
      ? "isNew"
      : formData?.imprestStatus === "Issued"
      ? "Issued"
      : formData?.status === "Open" || formData?.status === "Pending Approval"
      ? formData?.status
      : "default"
  );

  const renderViewByTypes = (method: string) => {
    if (!method) return null;
    const type: string = findObjectFromArray(paymentMethods, "code", method)
      ?.type as string;
    switch (type) {
      case "Mpesa": {
        return (
          <div className="fade-in">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="mpesa-phone" className="form-label">
                  Mpesa Phone Number
                </label>
                <div className="input-group">
                  <span className="input-group-text">+254</span>
                  <input
                    type="tel"
                    className="form-control"
                    style={
                      !["Draft", undefined, null, ""].includes(
                        formData?.imprestStatus
                      )
                        ? {
                            backgroundColor: "#f1f1f1",
                            color: "#6b7280",
                            cursor: "not-allowed",
                          } // Light gray bg, dim text, not-allowed cursor
                        : {}
                    }
                    id="mpesa-phone"
                    value={formData?.phoneNo}
                    onChange={(e) => onFormChange("phoneNo", e.target.value)}
                    maxLength={25}
                    disabled={
                      !["Draft", undefined, null, ""].includes(
                        formData?.imprestStatus
                      )
                    }
                  />
                </div>
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="id-passport" className="form-label">
                  ID/Passport Number
                </label>
                <input
                  type="text"
                  className="form-control"
                  style={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                      ? {
                          backgroundColor: "#f1f1f1",
                          color: "#6b7280",
                          cursor: "not-allowed",
                        } // Light gray bg, dim text, not-allowed cursor
                      : {}
                  }
                  id="id-passport"
                  value={formData?.idPassportNumber}
                  onChange={(e) =>
                    onFormChange("idPassportNumber", e.target.value)
                  }
                  placeholder="Enter ID or Passport number"
                  disabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                />
              </div>
            </div>
          </div>
        );
      }
      case "Cheques":
      case "Bank_x0020_Transfer": {
        return (
          <div className="fade-in">
            <div className="row">
              <div className="col-md-4 mb-3">
                <label htmlFor="account-no" className="form-label">
                  Account No.
                </label>
                <input
                  type="text"
                  className="form-control"
                  style={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                      ? {
                          backgroundColor: "#f1f1f1",
                          color: "#6b7280",
                          cursor: "not-allowed",
                        } // Light gray bg, dim text, not-allowed cursor
                      : {}
                  }
                  id="account-no"
                  value={formData?.accountNo}
                  onChange={(e) => onFormChange("accountNo", e.target.value)}
                  disabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                />
              </div>
              <div className="col-md-4 mb-3">
                <label htmlFor="account-no" className="form-label">
                  Account Name
                </label>
                <input
                  type="text"
                  className="form-control"
                  style={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                      ? {
                          backgroundColor: "#f1f1f1",
                          color: "#6b7280",
                          cursor: "not-allowed",
                        } // Light gray bg, dim text, not-allowed cursor
                      : {}
                  }
                  id="account-no"
                  value={formData?.collectingAccountName}
                  onChange={(e) =>
                    onFormChange("collectingAccountName", e.target.value)
                  }
                  disabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                />
              </div>
              <div className="col-md-4 mb-3">
                <label htmlFor="bank" className="form-label">
                  Select Bank
                </label>
                <Select
                  isDisabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                  value={
                    banks.find((b) => b.no === formData.bankCode)
                      ? {
                          value: formData.bankCode,
                          label: banks.find((b) => b.no === formData.bankCode)
                            ?.name,
                        }
                      : null
                  }
                  onChange={(selected) => {
                    onFormChange("bankCode", selected?.value || "");
                  }}
                  options={banks.map((bank) => ({
                    value: bank.no,
                    label: bank.name,
                  }))}
                  classNamePrefix="react-select"
                  className="basic-single"
                />
              </div>
            </div>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="branch" className="form-label">
                  Select Branch
                </label>
                <Select
                  isDisabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                  value={
                    bankBranches.find(
                      (b) => b.branchNo === formData.bankBranchCode
                    )
                      ? {
                          value: formData.bankBranchCode,
                          label: bankBranches.find(
                            (b) => b.branchNo === formData.bankBranchCode
                          )?.name,
                        }
                      : null
                  }
                  onChange={(selected) => {
                    onFormChange("bankBranchCode", selected?.value || "");
                  }}
                  options={bankBranches.map((branch) => ({
                    value: branch.branchNo,
                    label: branch.name,
                  }))}
                  classNamePrefix="react-select"
                  className="basic-single"
                />
              </div>

              <div className="col-6 mb-3">
                <label htmlFor="swift-code" className="form-label">
                  Swift Code
                </label>
                <input
                  type="text"
                  className="form-control"
                  style={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                      ? {
                          backgroundColor: "#f1f1f1",
                          color: "#6b7280",
                          cursor: "not-allowed",
                        } // Light gray bg, dim text, not-allowed cursor
                      : {}
                  }
                  id="swift-code"
                  value={formData?.swiftCode}
                  onChange={(e) => onFormChange("swiftCode", e.target.value)}
                  disabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                />
              </div>
            </div>
          </div>
        );
      }
      case "Cash": {
        return (
          <div className="fade-in">
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="cash-collection-date" className="form-label">
                  Cash Collection Date
                </label>
                <input
                  type="date"
                  id="cash-collection-date"
                  className="form-control"
                  style={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                      ? {
                          backgroundColor: "#f1f1f1",
                          color: "#6b7280",
                          cursor: "not-allowed",
                        } // Light gray bg, dim text, not-allowed cursor
                      : {}
                  }
                  value={formData?.cashCollectionDate}
                  onChange={(e) =>
                    onFormChange("cashCollectionDate", e.target.value)
                  }
                  min={new Date().toISOString().split("T")[0]}
                  disabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                  required
                />
              </div>
              <div className="col-md-6 mb-3 fade-in">
                <label htmlFor="cash-hours" className="form-label">
                  Collection Time
                </label>
                <select
                  id="cash-hours"
                  className="form-select"
                  style={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                      ? {
                          backgroundColor: "#f1f1f1",
                          color: "#6b7280",
                          cursor: "not-allowed",
                        } // Light gray bg, dim text, not-allowed cursor
                      : {}
                  }
                  value={formData?.cashHours}
                  onChange={(e) => onFormChange("cashHours", e.target.value)}
                  disabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                  required
                >
                  <option value="Morning">Morning (8:00 AM - 12:00 PM)</option>
                  <option value="Afternoon">
                    Afternoon (1:00 PM - 5:00 PM)
                  </option>
                </select>
              </div>
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="card mb-4 border-secondary">
      <div className="card-header bg-primary-subtle d-flex justify-content-between align-items-center">
        <h5 className="mb-0 text-dark">Step 1: Advance Request</h5>
        {formData?.amountToPayHeader && (
          <div className="badge text-dark fs-6">
            Total Advance:{" "}
            {(findObjectFromArray(
              globalCurrencies,
              "code",
              formData?.currencyCode
            )?.description as string) || "KES"}{" "}
            {formData?.amountToPayHeader}
          </div>
        )}
      </div>
      <div className="card-body">
        <form className="p-2 pt-3">
          <div className="row">
            <div className="col-md-4 mb-3">
              <label htmlFor="advance_type" className="form-label">
                Advance Type
              </label>
              <select
                id="advance_type"
                className="form-select"
                value={formData?.imprestType}
                onChange={(e) => onFormChange("imprestType", e.target.value)}
                disabled={
                  !["Draft", undefined, null, ""].includes(
                    formData?.imprestStatus
                  )
                }
              >
                <option defaultValue={formData?.imprestType}>
                  {(findObjectFromArray(
                    imprestTypes,
                    "code",
                    formData?.imprestType
                  )?.description as string) || ""}
                </option>

                {imprestTypes.map((type: Record<string, any>) => {
                  return (
                    <option value={type.code} key={type.code}>
                      {type.description}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="col-md-4 mb-3">
              <label htmlFor="payment-method" className="form-label">
                Payment Method
              </label>
              <select
                id="payment-method"
                className="form-select"
                style={
                  !["Draft", undefined, null, ""].includes(
                    formData?.imprestStatus
                  )
                    ? {
                        backgroundColor: "#f1f1f1",
                        color: "#6b7280",
                        cursor: "not-allowed",
                      } // Light gray bg, dim text, not-allowed cursor
                    : {}
                }
                value={formData?.paymentMethod}
                onChange={(e) => onFormChange("paymentMethod", e.target.value)}
                disabled={
                  !["Draft", undefined, null, ""].includes(
                    formData?.imprestStatus
                  )
                }
              >
                <option defaultValue={""}> -- Select payment method -- </option>
                {paymentMethods.map((method: Record<string, any>) => {
                  return (
                    <option value={method.code} key={method.code}>
                      {method.description}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="col-md-4 mb-3">
              <label htmlFor="currency" className="form-label">
                Currency
              </label>
              <select
                id="currency"
                className="form-select"
                value={
                  formData?.currencyCode
                    ? formData?.currencyCode
                    : formData?.currencyCode === " " ||
                      formData?.currencyCode === ""
                    ? "KES"
                    : "KES"
                }
                onChange={(e) => onFormChange("currencyCode", e.target.value)}
                disabled={
                  !["Draft", undefined, null, ""].includes(
                    formData?.imprestStatus
                  ) ||
                  findObjectFromArray(
                    paymentMethods,
                    "code",
                    formData.paymentMethod
                  )?.type === "Mpesa"
                }
              >
                <option defaultValue="KES"> Kenya Shillings </option>
                {globalCurrencies.map((currency: Record<string, any>) => {
                  return (
                    <option value={currency.code} key={currency.code}>
                      {currency.displayName}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>
          {renderViewByTypes(formData?.paymentMethod)}
          <div className="row">
            {showAssociatedTravelRequestControl && (
              <div className="col-md-6 mb-3">
                <label htmlFor="reletedTravelRequest" className="form-label">
                  Releted Travel Request
                </label>
                <select
                  id="reletedTravelRequest"
                  className="form-select"
                  value={formData?.relatedDocNo}
                  onChange={(e) => onFormChange("relatedDocNo", e.target.value)}
                  disabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                >
                  <option defaultValue={""}>
                    {" "}
                    --Select associated Travel request--{" "}
                  </option>
                  {travelRequests.map((request: Record<string, any>) => {
                    return (
                      <option value={request.no} key={request.no}>
                        {`${request.no} - ${request.purposeOfTravel}`}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}

            <div className="row">
              <div className="col-md-4 mb-3">
                <label htmlFor="operationCenter" className="form-label">
                  Operation Center
                </label>
                <Select
                  isDisabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                  value={
                    OC.find(
                      (o) =>
                        o.code ===
                        formData[
                          `shortcutDimension${OC?.[0]?.globalDimensionNo}Code`
                        ]
                    )
                      ? {
                          value:
                            formData[
                              `shortcutDimension${OC?.[0]?.globalDimensionNo}Code`
                            ],
                          label: `${
                            formData[
                              `shortcutDimension${OC?.[0]?.globalDimensionNo}Code`
                            ]
                          } - ${
                            OC.find(
                              (o) =>
                                o.code ===
                                formData[
                                  `shortcutDimension${OC?.[0]?.globalDimensionNo}Code`
                                ]
                            )?.name
                          }`,
                        }
                      : null
                  }
                  onChange={(selected) => {
                    const selectedDimention = OC.find(
                      (o) => o.code === selected?.value
                    );
                    if (selectedDimention) {
                      onFormChange("operationCenter", selected.value);
                      onFormChange(
                        `shortcutDimension${selectedDimention.globalDimensionNo}Code`,
                        selected.value
                      );
                    }
                  }}
                  options={OC.map((o) => ({
                    value: o.code,
                    label: `${o.code} - ${o.name}`,
                  }))}
                  classNamePrefix="react-select"
                  className="basic-single"
                />
              </div>

              <div className="col-md-4 mb-3">
                <label htmlFor="costCenter" className="form-label">
                  Cost Center
                </label>
                <Select
                  isDisabled={
                    !["Draft", undefined, null, ""].includes(
                      formData?.imprestStatus
                    )
                  }
                  value={
                    DEPARTMENTS.find(
                      (d) =>
                        d.code ===
                        formData[
                          `shortcutDimension${DEPARTMENTS?.[0]?.globalDimensionNo}Code`
                        ]
                    )
                      ? {
                          value:
                            formData[
                              `shortcutDimension${DEPARTMENTS?.[0]?.globalDimensionNo}Code`
                            ],
                          label: `${
                            formData[
                              `shortcutDimension${DEPARTMENTS?.[0]?.globalDimensionNo}Code`
                            ]
                          } - ${
                            DEPARTMENTS.find(
                              (d) =>
                                d.code ===
                                formData[
                                  `shortcutDimension${DEPARTMENTS?.[0]?.globalDimensionNo}Code`
                                ]
                            )?.name
                          }`,
                        }
                      : null
                  }
                  onChange={(selected) => {
                    const selectedDimention = DEPARTMENTS.find(
                      (d) => d.code === selected?.value
                    );
                    if (selectedDimention) {
                      onFormChange("costCenter", selected.value);
                      onFormChange(
                        `shortcutDimension${selectedDimention.globalDimensionNo}Code`,
                        selected.value
                      );
                    }
                  }}
                  options={DEPARTMENTS.map((d) => ({
                    value: d.code,
                    label: `${d.code} - ${d.name}`,
                  }))}
                  classNamePrefix="react-select"
                  className="basic-single"
                />
              </div>

              <div className="col-md-4 mb-3">
                <label htmlFor="project" className="form-label">
                  Project
                </label>
                <Select
                  isDisabled={
                    !["Draft", undefined, null, "Open", ""].includes(
                      formData?.imprestStatus || formData?.status
                    )
                  }
                  value={
                    PROJECT.find(
                      (p) =>
                        p.code ===
                        formData[
                          `shortcutDimension${PROJECT?.[0]?.globalDimensionNo}Code`
                        ]
                    )
                      ? {
                          value:
                            formData[
                              `shortcutDimension${PROJECT?.[0]?.globalDimensionNo}Code`
                            ],
                          label: `${
                            formData[
                              `shortcutDimension${PROJECT?.[0]?.globalDimensionNo}Code`
                            ]
                          } - ${
                            PROJECT.find(
                              (p) =>
                                p.code ===
                                formData[
                                  `shortcutDimension${PROJECT?.[0]?.globalDimensionNo}Code`
                                ]
                            )?.name
                          }`,
                        }
                      : null
                  }
                  onChange={(selected) => {
                    const selectedDimention = PROJECT.find(
                      (p) => p.code === selected?.value
                    );
                    if (selectedDimention) {
                      onFormChange("project", selected.value);
                      onFormChange(
                        `shortcutDimension${selectedDimention.globalDimensionNo}Code`,
                        selected.value
                      );
                    }
                  }}
                  options={PROJECT.map((p) => ({
                    value: p.code,
                    label: `${p.code} - ${p.name}`,
                  }))}
                  classNamePrefix="react-select"
                  className="basic-single"
                />
              </div>
            </div>
            <div
              className={
                showAssociatedTravelRequestControl
                  ? "col-md-6 mb-3"
                  : "col-md-12 mb-3"
              }
            >
              <label htmlFor="purpose" className="form-label">
                Purpose
              </label>
              <input
                type="text"
                id="purpose"
                className="form-control"
                style={
                  !["Draft", undefined, null, ""].includes(
                    formData?.imprestStatus
                  )
                    ? {
                        backgroundColor: "#f1f1f1",
                        color: "#6b7280",
                        cursor: "not-allowed",
                      }
                    : {}
                }
                placeholder="e.g. Fuel, petty cash..."
                value={formData?.Purpose}
                onChange={(e) => onFormChange("Purpose", e.target.value)}
                disabled={
                  !["Draft", undefined, null, ""].includes(
                    formData?.imprestStatus
                  )
                }
              />
            </div>
          </div>

          <div className="row mt-4">
            <div className="col-12 d-flex justify-content-end gap-3">
              {buttonSet
                .filter((btn: any) => {
                  return btn.stepOne;
                })
                .map((button: any) => {
                  return (
                    <button
                      key={button.id}
                      type="button"
                      className={button.classes}
                      onClick={button.action}
                    >
                      {button.icon}
                      {button.label}
                    </button>
                  );
                })}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
