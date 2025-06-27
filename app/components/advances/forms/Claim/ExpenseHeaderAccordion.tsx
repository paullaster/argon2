import { Accordion } from "react-bootstrap";
import { Loader2, FileText, CheckCircle, Settings } from "lucide-react";
import ExpenseHeaderForm from "./ExpenseHeaderForm";

export interface Option {
  label: string;
  value: string;
}

interface Props {
  isEditable: boolean;
  loading?: boolean;
  existingClaim?: any;
  onChange?: (data: {
    expenseType: Option | null;
    travelRequest?: Option | null;
    costCenter: Option | null;
    operationCenter?: Option | null;
    project?: Option | null;
  }) => void;
}

export default function ExpenseHeaderAccordion({
  isEditable,
  loading = false,
  existingClaim,
  onChange,
}: Props) {
  // We'll need to track if form is completed - for now, assume completed if existingClaim exists
  const isCompleted = existingClaim?.cashType || false;
  const hasExpenseType = existingClaim?.cashType;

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
          background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: -1;
        }

        .beautiful-accordion .accordion-button:hover::before {
          opacity: 0.7;
        }

        .beautiful-accordion .accordion-button:hover {
          border-color: #2196f3;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(33, 150, 243, 0.15);
        }

        .beautiful-accordion .accordion-button:not(.collapsed) {
          background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
          color: white;
          border-color: #f57c00;
          box-shadow: 0 4px 16px rgba(255, 152, 0, 0.3);
        }

        .beautiful-accordion .accordion-button:not(.collapsed)::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23ffffff'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
        }

        .beautiful-accordion .accordion-button.collapsed::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%236c757d'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
        }

        .beautiful-accordion .accordion-body {
          background: #ffffff;
          border-top: 2px solid #fff3e0;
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
          background: linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%);
          color: #f57c00;
          border: 2px solid #ff9800;
        }

        .step-indicator.loading {
          background: linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%);
          color: #f57c00;
          border: 2px solid #ff9800;
        }

        .step-indicator.completed {
          background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
          color: white;
          border: 2px solid #ff9800;
        }

        .step-indicator.required {
          background: linear-gradient(135deg, #ffebee 0%, #f44336 100%);
          color: white;
          border: 2px solid #f44336;
        }

        .expense-type-badge {
          background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          margin-left: 0.5rem;
          box-shadow: 0 2px 4px rgba(255, 152, 0, 0.3);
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

        .status-badge.required {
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
                  loading ? "loading" : isCompleted ? "completed" : "required"
                }`}
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isCompleted ? (
                  <CheckCircle size={16} />
                ) : (
                  <Settings size={14} />
                )}
              </div>

              <div className="d-flex align-items-center flex-grow-1">
                <span className="me-2">Expense Details</span>
                <span className="status-badge required">required *</span>

                {hasExpenseType && (
                  <span className="expense-type-badge">
                    <FileText size={10} className="me-1" />
                    {existingClaim.cashType}
                  </span>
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
                      Loading expense details...
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <ExpenseHeaderForm
                onChange={onChange}
                isEditable={isEditable}
                loading={loading}
                existingClaim={existingClaim}
              />
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
}
