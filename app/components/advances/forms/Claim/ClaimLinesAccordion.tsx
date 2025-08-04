"use client";

import { Accordion } from "react-bootstrap";
import {
  Loader2,
  List,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";
import ClaimLinesForm from "./ClaimLinesForm";
import { formatCurrency } from "@/app/utils/helpers";
import {TemporaryLine} from "@/app/types/advance";

interface Props {
  claimNo: string;
  existingLines: any[];
  loading: boolean;
  refetchClaimData: () => void;
  status?: string;
  saveTemporaryLine?: (line: any) => void;
  attachmentCount?: number;
  expenseType: { label: string; value: string } | null;
  currencyCode?: string;
  totalAmount?: number;
  temporaryLines: any[]; // Add this
  emporaryLines: TemporaryLine[];
  setTemporaryLines: React.Dispatch<React.SetStateAction<TemporaryLine[]>>;
}

export default function ClaimLinesAccordion({
  claimNo,
  existingLines,
  loading,
  refetchClaimData,
  status,
  saveTemporaryLine,
  attachmentCount,
  expenseType,
  currencyCode,
  totalAmount = 0,
  temporaryLines,
  setTemporaryLines,
}: Props) {
  const hasLines = existingLines.length > 0;
  const isCompleted = hasLines && !loading;

  return (
    <div className="mb-3">
      <style jsx>{`
        .beautiful-accordion {
          border: none;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
          background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
        }

        .beautiful-accordion .accordion-item {
          border: none;
          background: transparent;
        }

        .beautiful-accordion .accordion-header {
          border-radius: 12px !important;
        }

        .beautiful-accordion .accordion-button {
          background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%);
          border: 2px solid transparent;
          border-radius: 12px !important;
          padding: 1rem 1.25rem;
          font-weight: 600;
          font-size: 0.95rem;
          color: #2c3e50;
          box-shadow: none;
          transition: all 0.3s ease;
          position: relative;
          overflow: hidden;
        }

        .beautiful-accordion .accordion-button::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: -1;
        }

        .beautiful-accordion .accordion-button:hover::before {
          opacity: 0.7;
        }

        .beautiful-accordion .accordion-button:hover {
          border-color: #4caf50;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(76, 175, 80, 0.15);
        }

        .beautiful-accordion .accordion-button:not(.collapsed) {
          background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%);
          color: white;
          border-color: #388e3c;
          box-shadow: 0 4px 16px rgba(76, 175, 80, 0.3);
        }

        .beautiful-accordion .accordion-button:not(.collapsed)::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23ffffff'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
        }

        .beautiful-accordion .accordion-button.collapsed::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%236c757d'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
        }

        .beautiful-accordion .accordion-body {
          background: #ffffff;
          border-top: 2px solid #e8f5e8;
          padding: 0.75rem 1.25rem 1.25rem;
        }

        .step-indicator {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 28px;
          height: 28px;
          border-radius: 50%;
          font-weight: 700;
          font-size: 0.875rem;
          margin-right: 0.75rem;
          transition: all 0.3s ease;
        }

        .step-indicator.pending {
          background: linear-gradient(135deg, #e8f5e8 0%, #c8e6c9 100%);
          color: #388e3c;
          border: 2px solid #4caf50;
        }

        .step-indicator.loading {
          background: linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%);
          color: #f57c00;
          border: 2px solid #ff9800;
        }

        .step-indicator.completed {
          background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%);
          color: white;
          border: 2px solid #4caf50;
        }

        .step-indicator.required {
          background: linear-gradient(135deg, #ffebee 0%, #f44336 100%);
          color: white;
          border: 2px solid #f44336;
        }

        .expense-count {
          background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          margin-left: 0.5rem;
          box-shadow: 0 2px 4px rgba(76, 175, 80, 0.3);
        }

        .total-amount {
          background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          margin-left: 0.5rem;
          box-shadow: 0 2px 4px rgba(33, 150, 243, 0.3);
        }

        .loading-shimmer {
          background: linear-gradient(
            90deg,
            #f0f0f0 25%,
            #e0e0e0 50%,
            #f0f0f0 75%
          );
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
        }

        @keyframes shimmer {
          0% {
            background-position: -200% 0;
          }
          100% {
            background-position: 200% 0;
          }
        }

        .status-badge {
          font-size: 0.7rem;
          padding: 0.2rem 0.5rem;
          border-radius: 8px;
          font-weight: 600;
          margin-left: 0.5rem;
        }

        .status-badge.expense-type {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          color: #6c757d;
          border: 1px solid #adb5bd;
        }
      `}</style>

      <Accordion
        defaultActiveKey="0"
        alwaysOpen
        className="beautiful-accordion"
      >
        <Accordion.Item eventKey="0">
          <Accordion.Header>
            <div className="d-flex align-items-center flex-grow-1">
              <div
                className={`step-indicator ${
                  loading
                    ? "loading"
                    : isCompleted
                    ? "completed"
                    : hasLines
                    ? "pending"
                    : "required"
                }`}
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isCompleted ? (
                  <CheckCircle size={16} />
                ) : hasLines ? (
                  <List size={14} />
                ) : (
                  <AlertTriangle size={14} />
                )}
              </div>

              <div className="d-flex align-items-center flex-grow-1">
                <span className="me-2">Expense Categories</span>

                {expenseType && (
                  <span className="status-badge expense-type">
                    {expenseType.label}
                  </span>
                )}

                {hasLines && (
                  <>
                    <span className="expense-count">
                      {existingLines.length} item
                      {existingLines.length !== 1 ? "s" : ""}
                    </span>
                    {totalAmount > 0 && (
                      <span className="total-amount">
                        {formatCurrency(totalAmount, currencyCode)}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>
          </Accordion.Header>

          <Accordion.Body>
            {loading ? (
              <div className="text-center py-3">
                <div
                  className="loading-shimmer rounded p-3 mb-2"
                  style={{ height: "60px" }}
                >
                  <div className="d-flex align-items-center justify-content-center h-100">
                    <Loader2
                      size={20}
                      className="text-primary animate-spin me-2"
                    />
                    <span className="text-muted">
                      Loading expense categories...
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <ClaimLinesForm
                claimNo={claimNo}
                existingLines={existingLines}
                loading={loading}
                refetchClaimData={refetchClaimData}
                status={status}
                attachmentCount={attachmentCount}
                expenseType={expenseType}
                temporaryLines={temporaryLines}
                setTemporaryLines={setTemporaryLines}
              />
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
}
