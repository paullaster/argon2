"use client";

import React, {useState} from "react";
import { FormData } from "../../../../types/advance";
import { useMySetups } from "../../../../context/SetupContext";
import { findObjectFromArray } from "../../../../utils/helpers";
import { useAdvance } from "../../../../context/AdvanceContext";
import Select from "react-select";
import FormSwitch from "@/app/components/inputs/FormSwitch";

const customSelectStyles = {
  control: (base: any, state: any) => ({
    ...base,
    borderColor: state.isFocused ? "#198754" : base.borderColor,
    minHeight: 38,
  }),
  menu: (base: any) => ({
    ...base,
    zIndex: 9999,
  }),
};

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
    currencies,
    PROJECT,
    DEPARTMENTS,
    OC,
    cashHours,
    travelPurpose,
    userProfiles,
  } = useMySetups();

  const { isNew, showAssociatedTravelRequestControl } = useAdvance();
    const [showOtherProjectInput, setShowOtherProjectInput] = useState(false);
    const [showPurposeInput, setShowPurposeInput] = useState(false);

  const buttonSet = buttonsArray(
      isNew
          ? "isNew"
          : formData?.imprestStatus === "Issued"
              ? "Issued"
              : formData?.status === "Open" || formData?.status === "Rejected" || formData?.status === "Pending Approval"
                  ? formData?.status
                  : "default"
  );

  const readOnlyStyle =
      !["Open", "Rejected", ""].includes(status)
          ? { backgroundColor: "#f1f1f1", color: "#6b7280", cursor: "not-allowed" }
          : {};

    const getDisabledStyle = (status: string | undefined | null) => {
        return !["Draft", "Rejected", undefined, null, ""].includes(status)
            ? {
                backgroundColor: "#f1f1f1",
                color: "#6b7280",
                cursor: "not-allowed",
            }
            : {};
    };

    const isEditable = ["Draft", "Rejected", undefined, null, ""].includes(formData?.imprestStatus);
  const handleBankChange = (selectedOption: any) => {
    // Clear bank-related fields when bank changes
    onFormChange("bankCode", selectedOption?.no ?? "");
    onFormChange("bankBranchCode", "");
    onFormChange("collectingAccountName", "");
    onFormChange("accountNo", "");
    onFormChange("swiftCode", "");
  };

  const newBank = {
    no: "OTHER",
    name: "OTHER",
    searchName: "OTHER",
    name2: "",
    address: "",
    city: "",
    contact: "",
    phoneNo: "",
    transitNo: "",
    territoryCode: ""
  };


  const newProject = {
    code: "OTHER",
    name: "",
  };

  const newProfiles = {
    no: "NEW",
    firstName: "Add New Visitor",
    secondName: "",
    lastName: "",
  };

    const newPurpose = {
        entryNo: 100,
        description	: "Other",
    };

    const allPurposes = [...travelPurpose, newPurpose]

    const updatedBanks = [...banks, newBank];
    const updatedProjects = [...PROJECT, newProject];
    const allUserProfiles = [newProfiles, ...userProfiles];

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
                          !["Draft", "Rejected", undefined, null, ""].includes(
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
                          !["Draft", "Rejected", undefined, null, ""].includes(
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
                        !["Draft", "Rejected", undefined, null, ""].includes(
                            formData?.imprestStatus
                        )
                            ? {
                              backgroundColor: "#f1f1f1",
                              color: "#6b7280",
                              cursor: "not-allowed",
                            }
                            : {}
                      }
                      id="id-passport"
                      value={formData?.idPassportNumber}
                      onChange={(e) =>
                          onFormChange("idPassportNumber", e.target.value)
                      }
                      placeholder="Enter ID or Passport number"
                      disabled={
                        !["Draft", "Rejected", undefined, null, ""].includes(
                            formData?.imprestStatus
                        )
                      }
                  />
                </div>
              </div>
            </div>
        );
      }
      case "Bank_x0020_Transfer": {
        return (
            <div className="fade-in">
              <div className="row">
                <div className="col-md-4 mb-3">
                  <label htmlFor="bank" className="form-label">
                      {formData.bankCode === "OTHER" ? "Enter Bank Name" : "Select Bank"}
                  </label>
                    {formData.bankCode === "OTHER" ? (
                        <input
                            type="text"
                            className="form-control"
                            style={
                                !['Draft', undefined, null, ""].includes(formData?.imprestStatus)
                                    ? { backgroundColor: '#f1f1f1', color: '#6b7280', cursor: 'not-allowed' }
                                    : {}
                            }
                            id="account-no"
                            value={formData?.bankName}
                            onChange={(e) => onFormChange("bankName", e.target.value)}
                            disabled={!['Draft', undefined, null, ""].includes(formData?.imprestStatus)}
                        />
                        ): (
                        <Select
                            value={updatedBanks.find((b) => b.no === formData?.bankCode)}
                            onChange={handleBankChange}
                            getOptionLabel={(option) => option.name}
                            getOptionValue={(option) => option.no}
                            options={updatedBanks}
                            isSearchable
                            placeholder="--Select bank--"
                            isDisabled={
                                !["Draft", "Rejected", undefined, null, ""].includes(
                                    formData?.imprestStatus
                                )
                            }
                        />
                    )}

                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="branch" className="form-label">
                      {formData.bankCode === "OTHER" ? "Enter Branch Name" : "Select Branch"}
                  </label>
                    {formData.bankCode === "OTHER" ? (
                        <input
                            type="text"
                            className="form-control"
                            style={
                                !['Draft', undefined, null, ""].includes(formData?.imprestStatus)
                                    ? { backgroundColor: '#f1f1f1', color: '#6b7280', cursor: 'not-allowed' }
                                    : {}
                            }
                            id="account-no"
                            value={formData?.bankBranchName}
                            onChange={(e) => onFormChange("bankBranchName", e.target.value)}
                            disabled={!['Draft', undefined, null, ""].includes(formData?.imprestStatus)}
                        />
                    ) : (
                        <Select
                            value={
                                (bankBranches ?? []).find(
                                    (b) =>
                                        b?.branchNo === formData?.bankBranchCode &&
                                        b?.mainBank === formData?.bankCode
                                ) ?? null
                            }
                            onChange={(selected) => {
                                onFormChange("bankBranchCode", selected?.branchNo || "");
                            }}
                            getOptionLabel={(option) => option.name}
                            getOptionValue={(option) => option.branchNo}
                            options={bankBranches}
                            isSearchable
                            isClearable
                            placeholder="--Select branch--"
                            noOptionsMessage={() => "No branches available"}
                            isDisabled={
                                !["Draft", "Rejected", undefined, null, ""].includes(
                                    formData?.imprestStatus
                                )
                            }
                        />
                    )
                    }
                </div>
                <div className="col-md-4 mb-3">
                  <label htmlFor="account-no" className="form-label">
                    Account Name
                  </label>
                  <input
                      type="text"
                      className="form-control"
                      style={
                        !['Draft', 'Rejected', undefined, null, ""].includes(formData?.imprestStatus)
                            ? { backgroundColor: '#f1f1f1', color: '#6b7280', cursor: 'not-allowed' }
                            : {}
                      }
                      id="account-no"
                      value={formData?.collectingAccountName}
                      onChange={(e) => onFormChange("collectingAccountName", e.target.value)}
                      disabled={!['Draft', 'Rejected', undefined, null, ""].includes(formData?.imprestStatus)}
                  />
                </div>
              </div>
              <div className="row">
                <div className="col-md-6 mb-3">
                  <label htmlFor="account-no" className="form-label">
                    Account No.
                  </label>
                  <input
                      type="text"
                      className="form-control"
                      style={
                        !["Draft", "Rejected", undefined, null, ""].includes(
                            formData?.imprestStatus
                        )
                            ? {
                              backgroundColor: "#f1f1f1",
                              color: "#6b7280",
                              cursor: "not-allowed",
                            }
                            : {}
                      }
                      id="account-no"
                      value={formData?.accountNo}
                      onChange={(e) => onFormChange("accountNo", e.target.value)}
                      disabled={
                        !["Draft", "Rejected", undefined, null, ""].includes(
                            formData?.imprestStatus
                        )
                      }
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
                        !['Draft', 'Rejected', undefined, null, ""].includes(formData?.imprestStatus)
                            ? { backgroundColor: '#f1f1f1', color: '#6b7280', cursor: 'not-allowed' }
                            : {}
                      }
                      id="swift-code"
                      value={formData?.swiftCode}
                      onChange={(e) => onFormChange("swiftCode", e.target.value)}
                      disabled={!['Draft', 'Rejected', undefined, null, ""].includes(formData?.imprestStatus)}
                  />
                </div>
              </div>
                {formData.bankCode === "OTHER" && (
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label htmlFor="bank-city" className="form-label">
                                Bank City
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                style={
                                    !['Draft', undefined, null, ""].includes(formData?.imprestStatus)
                                        ? { backgroundColor: '#f1f1f1', color: '#6b7280', cursor: 'not-allowed' }
                                        : {}
                                }
                                id="bank-city"
                                value={formData?.bankCity}
                                onChange={(e) => onFormChange("bankCity", e.target.value)}
                                disabled={!['Draft', undefined, null, ""].includes(formData?.imprestStatus)}
                            />
                        </div>
                        <div className="col-md-6 mb-3">
                            <label htmlFor="bank-country" className="form-label">
                                Bank Country
                            </label>
                            <input
                                type="text"
                                className="form-control"
                                style={
                                    !['Draft', undefined, null, ""].includes(formData?.imprestStatus)
                                        ? { backgroundColor: '#f1f1f1', color: '#6b7280', cursor: 'not-allowed' }
                                        : {}
                                }
                                id="bank-country"
                                value={formData?.bankCountry}
                                onChange={(e) => onFormChange("bankCountry", e.target.value)}
                                disabled={!['Draft', undefined, null, ""].includes(formData?.imprestStatus)}
                            />
                        </div>
                    </div>
                )}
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
                        !["Draft", "Rejected", undefined, null, ""].includes(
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
                        !["Draft", "Rejected", undefined, null, ""].includes(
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
                        !["Draft", "Rejected", undefined, null, ""].includes(formData?.imprestStatus)
                            ? {
                              backgroundColor: "#f1f1f1",
                              color: "#6b7280",
                              cursor: "not-allowed",
                            }
                            : {}
                      }
                      value={formData?.cashHours}
                      onChange={(e) => onFormChange("cashHours", e.target.value)}
                      disabled={!isEditable}
                      required
                  >
                    <option value="">Select time slot</option>
                    {cashHours.map((item) => (
                        <option key={item.name} value={item.name}>
                          {item.name}
                        </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
        );
      }
      case "Cheques": return null;
      case "Credit_x0020_Card": break
    }
  };

  return (
      <div className="card mb-4 border-secondary">
        <div className="card-header bg-primary-subtle d-flex justify-content-between align-items-center">
          <h5 className="mb-0 text-dark">Step 1: Advance Request</h5>
          {formData?.totalAmount && (
              <div className="badge text-dark fs-6">
                Total Advance:{" "}
                {(findObjectFromArray(
                    currencies,
                    "code",
                    formData?.currencyCode
                )?.description as string) || "KES"}{" "}
                {formData?.totalAmount}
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
                      !["Draft", "Rejected", undefined, null, ""].includes(
                          formData?.imprestStatus
                      )
                    }
                >
                  {/*<option defaultValue={formData?.imprestType ?? ""}>{findObjectFromArray(imprestTypes, "code", formData?.imprestType)?.description as string ?? "--Select Advance Type--"}</option>*/}

                  {imprestTypes.filter(type => type.documentType === "Imprest").map((type: Record<string, any>) => {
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
                      !["Draft", "Rejected", undefined, null, ""].includes(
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
                      !["Draft", "Rejected", undefined, null, ""].includes(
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
                        !["Draft", "Rejected", undefined, null, ""].includes(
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
                  {currencies.filter((c: Record<string, any>) => !c.isPayrollCurrency).map((currency: Record<string, any>) => {
                    return (
                        <option value={currency.code} key={currency.code}>
                          {currency.description}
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
                          !["Draft", "Rejected", undefined, null, ""].includes(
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
                    OC/Section
                  </label>
                  <Select
                      value={OC.find(option =>
                          option.code === formData[`shortcutDimension${OC?.[0]?.["globalDimensionNo"]}Code`]
                      )}
                      onChange={(selectedOption) => {
                        const selectedDimension = selectedOption; // react-select passes the full option object
                        if (selectedDimension) {
                          onFormChange("operationCenter", selectedDimension.code);
                          onFormChange(
                              `shortcutDimension${selectedDimension.globalDimensionNo}Code`,
                              selectedDimension.code
                          );
                        }
                      }}
                      getOptionLabel={(option) => `${option.code}-${option.name}`}
                      getOptionValue={(option) => option.code}
                      options={OC}
                      styles={{
                        ...customSelectStyles,
                        ...( !["Draft", "Rejected", undefined, null, ""].includes(
                            formData?.imprestStatus
                        ) ? readOnlyStyle : {}),
                      }}
                      isSearchable
                      placeholder="Search and select OC/Section"
                      isDisabled={
                        !["Draft", "Rejected", undefined, null, ""].includes(
                            formData?.imprestStatus
                        )
                      }
                  />
                </div>

                <div className="col-md-4 mb-3">
                  <label htmlFor="costCenter" className="form-label">
                    Cost Center
                  </label>
                  <Select
                      value={DEPARTMENTS.find(
                          option => option.code === formData[`shortcutDimension${DEPARTMENTS?.[0]?.["globalDimensionNo"]}Code`]
                      )}
                      onChange={(selectedOption) => {
                        if (selectedOption) {
                          onFormChange("costCenter", selectedOption.code);
                          onFormChange(
                              `shortcutDimension${selectedOption.globalDimensionNo}Code`,
                              selectedOption.code
                          );
                        }
                      }}
                      getOptionLabel={(option) => `${option.code}-${option.name}`}
                      getOptionValue={(option) => option.code}
                      options={DEPARTMENTS}
                      styles={{
                        ...customSelectStyles,
                        ...( !["Draft", "Rejected", undefined, null, ""].includes(
                            formData?.imprestStatus
                        ) ? readOnlyStyle : {}),
                      }}
                      isSearchable
                      placeholder="Search and select  Cost Center"
                      isDisabled={
                        !["Draft", "Rejected", undefined, null, ""].includes(
                            formData?.imprestStatus
                        )
                      }
                  />
                </div>

                <div className="col-md-4 mb-3">
                    <label htmlFor="project" className="form-label">
                        Project
                    </label>

                    {formData?.projectCode || showOtherProjectInput ? (
                        <input
                            type="text"
                            className="form-control"
                            style={
                                !['Draft', undefined, null, ""].includes(formData?.imprestStatus)
                                    ? { backgroundColor: '#f1f1f1', color: '#6b7280', cursor: 'not-allowed' }
                                    : {}
                            }
                            id="account-no"
                            value={formData?.projectCode}
                            onChange={(e) => onFormChange("projectCode", e.target.value)}
                            disabled={!['Draft', undefined, null, ""].includes(formData?.imprestStatus)}
                            placeholder="Enter Project"
                        />
                    ) : (
                        <Select
                            value={updatedProjects.find(
                                option => option.code === formData[`shortcutDimension${updatedProjects?.[0]?.["globalDimensionNo"]}Code`]
                            )}
                            onChange={(selectedOption) => {
                                if (selectedOption) {
                                    if (selectedOption.code === "OTHER") {
                                        setShowOtherProjectInput(true);
                                    } else {
                                        setShowOtherProjectInput(false);
                                        onFormChange("project", selectedOption.code);
                                        onFormChange("projectCode", "");
                                        onFormChange(
                                            `shortcutDimension${selectedOption.globalDimensionNo}Code`,
                                            selectedOption.code
                                        );
                                    }
                                } else {
                                    // Handle clear/empty selection
                                    setShowOtherProjectInput(false);
                                    onFormChange("project", "");
                                    onFormChange("projectCode", "");
                                    onFormChange(
                                        `shortcutDimension${updatedProjects?.[0]?.["globalDimensionNo"]}Code`,
                                        ""
                                    );
                                }
                            }}
                            getOptionLabel={(option) => `${option.code} ${option.name}`}
                            getOptionValue={(option) => option.code}
                            options={updatedProjects}
                            styles={{
                                ...customSelectStyles,
                                ...( !["Draft", "Rejected", undefined, null, ""].includes(
                                    formData?.imprestStatus
                                ) ? readOnlyStyle : {}),
                            }}
                            isSearchable
                            placeholder="Search and select project"
                            isClearable
                            isDisabled={!isEditable}
                        />
                    )
                    }
                </div>
              </div>
                <div className="row">
                    <div
                        className={
                            showAssociatedTravelRequestControl
                                ? "col-md-9 mb-3"
                                : "col-md-9 mb-3"
                        }
                    >
                        <label htmlFor="purpose" className="form-label">
                            Purpose
                        </label>

                        {imprestTypes.some(type => type.isTravel && type.code === formData.imprestType) && !showPurposeInput ? (
                            <select
                                id="travel-purpose"
                                className="form-select"
                                style={
                                    !["Draft", "Rejected", undefined, null, ""].includes(formData?.imprestStatus)
                                        ? {
                                            backgroundColor: "#f1f1f1",
                                            color: "#6b7280",
                                            cursor: "not-allowed",
                                        }
                                        : {}
                                }
                                value={formData?.Purpose}
                                onChange={(e) => {
                                    if (e.target.value === "Other") {
                                        onFormChange("Purpose", "")
                                        setShowPurposeInput(true);
                                    } else {
                                        setShowPurposeInput(false);
                                        onFormChange("Purpose", e.target.value)
                                    }
                                } }
                                disabled={!isEditable}
                                required
                            >
                                <option value="">Select travel purpose</option>
                                {allPurposes.map((item) => (
                                    <option key={item.entryNo} value={item.description}>
                                        {item.description}
                                    </option>
                                ))}
                            </select>
                        ) : (
                            <input
                                type="text"
                                id="purpose"
                                className="form-control"
                                style={
                                    !["Draft", "Rejected", undefined, null, ""].includes(formData?.imprestStatus)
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
                                disabled={!isEditable}
                            />
                        )}
                    </div>
                    <div className="col-md-3">
                        <label htmlFor="purpose" className="form-label">
                            Visitor Request
                        </label>
                        <FormSwitch
                            label=""
                            id="isVisitor"
                            value={formData.isVisitor}
                            onChange={(value) => {
                                onFormChange('isVisitor', value);
                            }}
                            disabled={!isEditable}
                        />
                    </div>
                </div>

                {formData.isVisitor && (
                    <div className="row">
                        {/* Recipient */}
                        <div className={formData.visitorNo || formData.visitorName ? 'col-sm-3' : 'col-sm-12'}>
                            <label htmlFor="recipient" className="form-label">
                                Select Recipient
                            </label>
                            { userProfiles.length === 0 ? (
                                <div className="form-text text-danger">
                                    No recipients available.
                                </div>
                            ) : (<>

                                {formData.visitorNo === 'NEW' || formData.visitorName ? (
                                        <input
                                            type="text"
                                            id="visitor"
                                            className="form-control"
                                            style={
                                                !["Draft", "Rejected", undefined, null, ""].includes(formData?.imprestStatus)
                                                    ? {
                                                        backgroundColor: "#f1f1f1",
                                                        color: "#6b7280",
                                                        cursor: "not-allowed",
                                                    }
                                                    : {}
                                            }
                                            placeholder="Enter visitor Name"
                                            value={formData?.visitorName}
                                            onChange={(e) => {
                                                onFormChange("visitorName", e.target.value);
                                                onFormChange("visitorNo", "");
                                            }}
                                            disabled={!isEditable}
                                        />
                                    ) : (
                                        <Select
                                            value={allUserProfiles.find(u => u.no === formData.visitorNo) ? {
                                                value: formData.visitorNo,
                                                label: `${allUserProfiles.find(u => u.no === formData.visitorNo)?.firstName || ''} 
                             ${allUserProfiles.find(u => u.no === formData.visitorNo)?.secondName || ''} 
                             ${allUserProfiles.find(u => u.no === formData.visitorNo)?.lastName || ''}`
                                            } : null}
                                            onChange={(selectedOption) => {
                                                if (selectedOption) {
                                                    onFormChange("visitorNo", selectedOption.value);
                                                }
                                            }}
                                            options={allUserProfiles.map(user => ({
                                                value: user.no,
                                                label: `${user.firstName} ${user?.secondName} ${user?.lastName}`
                                            }))}
                                            isSearchable
                                            placeholder="Search and select recipient"
                                            isDisabled={!["Draft", "Rejected", undefined, null, ""].includes(formData?.imprestStatus)}
                                            styles={{
                                                ...customSelectStyles,
                                                ...( !["Draft", "Rejected", undefined, null, ""].includes(
                                                    formData?.imprestStatus
                                                ) ? readOnlyStyle : {}),
                                            }}
                                        />
                                    )}

                                </>
                            )}
                        </div>

                        {(formData.visitorNo || formData.visitorName )&&
                            <>
                                {/* Mission */}
                                <div className="col-sm-3">
                                    <label htmlFor="mission" className="form-label">
                                        Mission
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="mission"
                                        value={formData.mission || ""}
                                        onChange={(e) => onFormChange("mission", e.target.value)}
                                        placeholder="Enter Mission"
                                        disabled={!isEditable}
                                        style={getDisabledStyle(formData?.imprestStatus)}
                                    />
                                </div>
                                {/* Visitor Role */}
                                <div className="col-sm-3">
                                    <label htmlFor="role" className="form-label">
                                        Role
                                    </label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        id="mission"
                                        value={formData.visitorRole || ""}
                                        onChange={(e) => onFormChange("visitorRole", e.target.value)}
                                        placeholder="Enter Visitor Role"
                                        disabled={!isEditable}
                                        style={getDisabledStyle(formData?.imprestStatus)}
                                    />
                                </div>
                                {/* Visitor Email */}
                                <div className="col-sm-3">
                                    <label htmlFor="role" className="form-label">
                                        Visitor Email
                                    </label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        id="visitorEmail"
                                        value={formData.visitorEmail || ""}
                                        onChange={(e) => onFormChange("visitorEmail", e.target.value)}
                                        placeholder="Enter Visitor email"
                                        disabled={!isEditable}
                                        style={getDisabledStyle(formData?.imprestStatus)}
                                    />
                                </div>
                            </>
                        }

                    </div>
                )}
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