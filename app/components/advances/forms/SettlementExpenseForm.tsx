"use client";

import React from "react";
import {
  PlusCircle,
  FileChartColumnIncreasing,
  DollarSign,
  Paperclip,
} from "lucide-react";
import { useAdvance } from "../../../context/AdvanceContext";
import { useMySetups } from "../../../context/SetupContext";
import { findObjectFromArray } from "../../../utils/helpers";
import AccountingExpenseDetailsForm from "./AccountingExpenseDetailsForm";
import SettlementAttachmentsUpload from "./components/SettlementAttachmentsUpload";

interface Props {
  formData: Record<string, any>;
  saveAccountingLine?: (
      index: number,
      exp: Record<string, any>
  ) => Promise<void>;
  deleteDetailedExpesneLine?: (
      index: number,
      line: Record<string, any>
  ) => Promise<void>;
  selectedAdvanceLineForView?: Record<string, any>;
  selectedLineIndex?: number | null;
  setActiveLineIndex?: (index: number) => void;
  addNewEntryToAccount?: (exp: Record<string, any>) => void;
  handleViewLineAccountingDetails?: (
      index: number,
      exp: Record<string, any>
  ) => Promise<void>;
}

export default function SettlementExpenseForm({
                                                formData,
                                                saveAccountingLine,
                                                deleteDetailedExpesneLine,
                                                selectedAdvanceLineForView,
                                                selectedLineIndex,
                                                setActiveLineIndex,
                                                addNewEntryToAccount,
                                                handleViewLineAccountingDetails,
                                              }: Props) {
  const { expenses } = useAdvance();
  const { DEPARTMENTS, PROJECT, expenseCodes } = useMySetups();
  const perDiem = expenseCodes.find(code => code.isPerdiem);

  return (
      <div className="container-fluid px-0 my-3">
        <div className="row">
          <div className="col-12">
            <div className="card shadow-sm border-0">
              <div className="card-header bg-danger text-white py-3">
                <h5 className="card-title mb-0 d-flex align-items-center">
                  <FileChartColumnIncreasing size={20} className="me-2" />
                  Settlement Expense Details
                </h5>
              </div>
              <div className="card-body p-0">
                <div className="accordion" id="settlementAccordion">
                  {expenses.filter(line => !line.isCashBack && line.expenseCode !== perDiem?.code).map((exp, idx) => {
                    const departmentName = findObjectFromArray(
                        DEPARTMENTS,
                        "code",
                        exp[
                            `shortcutDimension${DEPARTMENTS[0]["globalDimensionNo"]}Code`
                            ]
                    )?.name as string;

                    const projectName = findObjectFromArray(
                        PROJECT,
                        "code",
                        exp[
                            `shortcutDimension${PROJECT[0]["globalDimensionNo"]}Code`
                            ]
                    )?.name as string;

                    const isCurrentLine =
                        selectedLineIndex === idx &&
                        selectedAdvanceLineForView?.lineNo === exp.lineNo;

                    return (
                        <div
                            className="accordion-item border-0 border-bottom"
                            key={`${exp?.expenseCode}-${exp?.lineNo}`}
                        >
                          <h2 className="accordion-header" id={`heading-${idx}`}>
                            <button
                                className="accordion-button collapsed bg-white text-black fw-medium py-2 px-3 border-0 shadow-none"
                                type="button"
                                data-bs-toggle="collapse"
                                data-bs-target={`#collapse-${idx}`}
                                aria-expanded="false"
                                aria-controls={`collapse-${idx}`}
                                onClick={() => {
                                  setActiveLineIndex?.(idx);
                                  handleViewLineAccountingDetails?.(idx, exp);
                                }}
                            >
                              <div className="d-flex align-items-center justify-content-between w-100 me-2">
                                <div className="d-flex align-items-center flex-grow-1">
                                  <div className="bg-danger rounded-circle p-1 me-2">
                                    <DollarSign size={12} className="text-white" />
                                  </div>
                                  <div className="me-3">
                                    <div className="fw-bold text-black small">
                                      {exp.description || exp.expenseCode}
                                    </div>
                                    <small className="text-black-50">
                                      Line #{exp.lineNo}
                                    </small>
                                  </div>
                                </div>
                                <div className="d-flex align-items-center gap-3 flex-shrink-0">
                                  <div className="text-center">
                                    <div className="small text-black-50">
                                      Cost Center
                                    </div>
                                    <div className="fw-medium small text-black">
                                      {departmentName || "N/A"}
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="small text-black-50">
                                      Project
                                    </div>
                                    <div className="fw-medium small text-black">
                                      {projectName || "N/A"}
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="small text-black-50">
                                      Amount
                                    </div>
                                    <span className="badge bg-danger text-white small">
                                  {exp.currencyCode === "" ? "KES" : exp.currencyCode} {exp.amountToPay?.toLocaleString()}
                                </span>
                                  </div>
                                  <div className="text-center">
                                    <div className="small text-black-50">
                                      Surrendered
                                    </div>
                                    <div className="fw-medium small text-black">
                                      <span>{exp.currencyCode === "" ? "KES" : exp.currencyCode}</span>
                                      <span style={{ marginLeft: '2px' }}>{exp?.accountedAmount?.toLocaleString() || "0"}</span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </button>
                          </h2>
                          <div
                              id={`collapse-${idx}`}
                              className="accordion-collapse collapse"
                              aria-labelledby={`heading-${idx}`}
                              data-bs-parent="#settlementAccordion"
                          >
                            <div className="accordion-body p-3 bg-white">
                              <div className="d-flex justify-content-between align-items-center">
                                <button
                                    type="button"
                                    className="btn btn-outline-danger btn-sm px-3 py-1"
                                    onClick={() => {
                                      addNewEntryToAccount?.(exp);
                                    }}
                                >
                                  <PlusCircle size={14} className="me-1" />
                                  Add Entry
                                </button>
                              </div>
                              {isCurrentLine && (
                                  <div className="mt-3">
                                    <div className="card border-danger border-1 shadow-sm">
                                      <div className="card-body p-3 bg-white">
                                        <AccountingExpenseDetailsForm
                                            saveAccountingLine={saveAccountingLine}
                                            deleteDetailedExpesneLine={
                                              deleteDetailedExpesneLine
                                            }
                                        />
                                      </div>
                                    </div>
                                  </div>
                              )}
                            </div>
                          </div>
                        </div>
                    );
                  })}

                  {/* ✅ Static Accordion for Attachments */}
                  <div className="accordion-item border-0">
                    <h2 className="accordion-header" id="attachments-heading">
                      <button
                          className="accordion-button collapsed bg-light text-black fw-medium py-2 px-3 border-0 shadow-none"
                          type="button"
                          data-bs-toggle="collapse"
                          data-bs-target="#attachments-collapse"
                          aria-expanded="false"
                          aria-controls="attachments-collapse"
                      >
                        <div className="d-flex align-items-center">
                          <Paperclip className="me-2 text-danger" size={16} />
                          Attachments
                        </div>
                      </button>
                    </h2>
                    <div
                        id="attachments-collapse"
                        className="accordion-collapse collapse"
                        aria-labelledby="attachments-heading"
                        data-bs-parent="#settlementAccordion"
                    >
                      <div className="accordion-body p-3 bg-white">
                        <p className="text-muted">
                          <SettlementAttachmentsUpload
                              settlementNo={formData.no}
                              status={formData.imprestStatus}
                          />
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
  );
}