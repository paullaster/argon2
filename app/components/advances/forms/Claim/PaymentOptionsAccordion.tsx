"use client";

import { Accordion } from "react-bootstrap";
import {
  Loader2,
  CreditCard,
  CheckCircle,
  AlertTriangle,
  Banknote,
  Smartphone,
} from "lucide-react";
import PaymentOptions from "./PaymentOptions";

interface PaymentOptionsAccordionProps {
  currencyCode: string;
  setCurrencyCode: (value: string) => void;
  paymentMethod: string;
  setPaymentMethod: (value: string) => void;
  currencies: any[];
  paymentMethods: any[];
  selectedMethod: any;
  isEditable: boolean;
  phone: string;
  setPhone: (value: string) => void;
  idNumber: string;
  setIdNumber: (value: string) => void;
  accountNo: string;
  setAccountNo: (value: string) => void;
  bank: string;
  setBank: (value: string) => void;
  branch: string;
  setBranch: (value: string) => void;
  chequeName: string;
  setChequeName: (value: string) => void;
  swiftCode: string;
  setSwiftCode: (value: string) => void;
  banks: any[];
  filteredBranches: any[];
  collectionDate: string;
  setCollectionDate: (value: string) => void;
  cashHour: string;
  setCashHour: (value: string) => void;
  cashHourOptions: any[];
  status?: string;
  loading?: boolean;
  onManualBankChange?: () => void;
  // NEW: API completion tracking props
  currenciesApiCompleted?: boolean;
  paymentMethodsApiCompleted?: boolean;
  banksApiCompleted?: boolean;
  employeeBanksApiCompleted?: boolean;
}

export default function PaymentOptionsAccordion(
  props: PaymentOptionsAccordionProps
) {
  const {
    loading = false,
    selectedMethod,
    currencyCode,
    paymentMethod,
    // NEW: Destructure API completion states
    currenciesApiCompleted = false,
    paymentMethodsApiCompleted = false,
    banksApiCompleted = false,
    employeeBanksApiCompleted = false,
  } = props;

  const hasPaymentMethod = paymentMethod && currencyCode;

  // UPDATED: Check if critical APIs have completed instead of just data presence
  const criticalApisCompleted =
    currenciesApiCompleted && paymentMethodsApiCompleted;
  const isCompleted = hasPaymentMethod && criticalApisCompleted && !loading;

  // Get payment method icon
  const getPaymentIcon = () => {
    if (!selectedMethod) return <CreditCard size={14} />;

    switch (selectedMethod.type) {
      case "Mpesa":
        return <Smartphone size={14} />;
      case "Cash":
        return <Banknote size={14} />;
      default:
        if (selectedMethod.type?.includes("Bank")) {
          return <CreditCard size={14} />;
        }
        return <CreditCard size={14} />;
    }
  };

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
          background: linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%);
          opacity: 0;
          transition: opacity 0.3s ease;
          z-index: -1;
        }

        .beautiful-accordion .accordion-button:hover::before {
          opacity: 0.7;
        }

        .beautiful-accordion .accordion-button:hover {
          border-color: #9c27b0;
          transform: translateY(-1px);
          box-shadow: 0 4px 12px rgba(156, 39, 176, 0.15);
        }

        .beautiful-accordion .accordion-button:not(.collapsed) {
          background: linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%);
          color: white;
          border-color: #7b1fa2;
          box-shadow: 0 4px 16px rgba(156, 39, 176, 0.3);
        }

        .beautiful-accordion .accordion-button:not(.collapsed)::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23ffffff'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
        }

        .beautiful-accordion .accordion-button.collapsed::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%236c757d'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
        }

        .beautiful-accordion .accordion-body {
          background: #ffffff;
          border-top: 2px solid #f3e5f5;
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
          background: linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%);
          color: #7b1fa2;
          border: 2px solid #9c27b0;
        }

        .step-indicator.loading {
          background: linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%);
          color: #f57c00;
          border: 2px solid #ff9800;
        }

        .step-indicator.completed {
          background: linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%);
          color: white;
          border: 2px solid #9c27b0;
        }

        .step-indicator.required {
          background: linear-gradient(135deg, #ffebee 0%, #f44336 100%);
          color: white;
          border: 2px solid #f44336;
        }

        .payment-method-badge {
          background: linear-gradient(135deg, #9c27b0 0%, #7b1fa2 100%);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          margin-left: 0.5rem;
          box-shadow: 0 2px 4px rgba(156, 39, 176, 0.3);
          display: inline-flex;
          align-items: center;
        }

        .currency-badge {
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

        .status-badge.required {
          background: linear-gradient(135deg, #ffebee 0%, #ffcdd2 100%);
          color: #d32f2f;
          border: 1px solid #f44336;
        }

        .mpesa-badge {
          background: linear-gradient(135deg, #00c851 0%, #00a843 100%);
        }

        .bank-badge {
          background: linear-gradient(135deg, #1976d2 0%, #1565c0 100%);
        }

        .cash-badge {
          background: linear-gradient(135deg, #ff9800 0%, #f57c00 100%);
        }

        .api-status-indicators {
          display: flex;
          gap: 0.25rem;
          margin-left: 0.5rem;
        }

        .api-status-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          transition: all 0.3s ease;
        }

        .api-status-dot.completed {
          background: #4caf50;
        }

        .api-status-dot.loading {
          background: #ff9800;
          animation: pulse 1.5s infinite;
        }

        .api-status-dot.failed {
          background: #f44336;
        }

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
                  loading || !criticalApisCompleted
                    ? "loading"
                    : isCompleted
                    ? "completed"
                    : hasPaymentMethod
                    ? "pending"
                    : "required"
                }`}
              >
                {loading || !criticalApisCompleted ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isCompleted ? (
                  <CheckCircle size={16} />
                ) : hasPaymentMethod ? (
                  getPaymentIcon()
                ) : (
                  <AlertTriangle size={14} />
                )}
              </div>

              <div className="d-flex align-items-center flex-grow-1">
                <span className="me-2">Payment Options</span>
                <span className="status-badge required">required *</span>

                {/* Show API status indicators in development/debug mode */}
                {process.env.NODE_ENV === "development" && (
                  <div
                    className="api-status-indicators"
                    title="API Status: Currencies | Payment Methods | Banks | Employee Banks"
                  >
                    <div
                      className={`api-status-dot ${
                        currenciesApiCompleted ? "completed" : "loading"
                      }`}
                    />
                    <div
                      className={`api-status-dot ${
                        paymentMethodsApiCompleted ? "completed" : "loading"
                      }`}
                    />
                    <div
                      className={`api-status-dot ${
                        banksApiCompleted ? "completed" : "loading"
                      }`}
                    />
                    <div
                      className={`api-status-dot ${
                        employeeBanksApiCompleted ? "completed" : "loading"
                      }`}
                    />
                  </div>
                )}

                {currencyCode && criticalApisCompleted && (
                  <span className="currency-badge">
                    {currencyCode === "KES" ? "KES" : currencyCode}
                  </span>
                )}

                {selectedMethod && criticalApisCompleted && (
                  <span
                    className={`payment-method-badge ${
                      selectedMethod.type === "Mpesa"
                        ? "mpesa-badge"
                        : selectedMethod.type?.includes("Bank")
                        ? "bank-badge"
                        : selectedMethod.type === "Cash"
                        ? "cash-badge"
                        : ""
                    }`}
                  >
                    {getPaymentIcon()}
                    <span className="ms-1">{selectedMethod.description}</span>
                  </span>
                )}
              </div>
            </div>
          </Accordion.Header>

          <Accordion.Body>
            {/* UPDATED: Show loading only if critical APIs haven't completed */}
            {loading || !criticalApisCompleted ? (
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
                      {!currenciesApiCompleted
                        ? "Loading currencies..."
                        : !paymentMethodsApiCompleted
                        ? "Loading payment methods..."
                        : "Loading payment options..."}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              // UPDATED: Pass all props including API completion states
              <PaymentOptions
                {...props}
                currenciesApiCompleted={currenciesApiCompleted}
                paymentMethodsApiCompleted={paymentMethodsApiCompleted}
                banksApiCompleted={banksApiCompleted}
                employeeBanksApiCompleted={employeeBanksApiCompleted}
              />
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
}
