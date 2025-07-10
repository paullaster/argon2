"use client";

import { Accordion } from "react-bootstrap";
import {
  Loader2,
  Paperclip,
  CheckCircle,
  AlertTriangle,
  Hash,
} from "lucide-react";
import ClaimAttachmentsUpload from "./ClaimAttachmentsUpload";

interface Props {
  claimNo: string;
  status: string;
  canEdit: boolean;
  uploadedFiles: any[];
  setUploadedFiles: React.Dispatch<React.SetStateAction<any[]>>;
  onAttachmentCountChange?: (count: number) => void;
  loading?: boolean;
  onAccordionOpen?: () => void; // New prop for lazy loading
}

// Helper function for status badge styling
function getStatusBadgeClass(status?: string): string {
  if (!status) return "bg-secondary";

  const statusLower = status.toLowerCase();

  switch (statusLower) {
    case "open":
      return "bg-primary";
    case "pending approval":
      return "bg-warning text-dark";
    case "approved":
      return "bg-success";
    case "rejected":
      return "bg-danger";
    case "paid":
      return "bg-info";
    default:
      return "bg-secondary";
  }
}

export default function ClaimAttachmentsAccordion({
  claimNo,
  status,
  canEdit,
  uploadedFiles,
  setUploadedFiles,
  onAttachmentCountChange,
  loading = false,
  onAccordionOpen,
}: Props) {
  const hasAttachments = uploadedFiles.length > 0;
  const isCompleted = hasAttachments && !loading;
  const hasMetadataOnly = uploadedFiles.some((file) => file.metadataOnly);

  // Handle accordion toggle to trigger lazy loading
  const handleAccordionToggle = (eventKey: string | null) => {
    if (eventKey === "0" && onAccordionOpen && hasMetadataOnly) {
      onAccordionOpen();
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
          background: linear-gradient(135deg, #2196f3 0%, #1976d2 100%);
          color: white;
          border-color: #1976d2;
          box-shadow: 0 4px 16px rgba(33, 150, 243, 0.3);
        }

        .beautiful-accordion .accordion-button:not(.collapsed)::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%23ffffff'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
        }

        .beautiful-accordion .accordion-button.collapsed::after {
          background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%236c757d'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
        }

        .beautiful-accordion .accordion-body {
          background: #ffffff;
          border-top: 2px solid #e3f2fd;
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
          background: linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%);
          color: #1976d2;
          border: 2px solid #2196f3;
        }

        .step-indicator.loading {
          background: linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%);
          color: #f57c00;
          border: 2px solid #ff9800;
        }

        .step-indicator.completed {
          background: linear-gradient(135deg, #e8f5e8 0%, #4caf50 100%);
          color: white;
          border: 2px solid #4caf50;
        }

        .step-indicator.required {
          background: linear-gradient(135deg, #ffebee 0%, #f44336 100%);
          color: white;
          border: 2px solid #f44336;
        }

        .attachment-count {
          background: linear-gradient(135deg, #4caf50 0%, #388e3c 100%);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          margin-left: 0.5rem;
          box-shadow: 0 2px 4px rgba(76, 175, 80, 0.3);
        }

        .claim-number-badge {
          background: linear-gradient(135deg, #6c757d 0%, #495057 100%);
          color: white;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          margin-left: 0.5rem;
          box-shadow: 0 2px 4px rgba(108, 117, 125, 0.3);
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

        .status-badge.mandatory {
          background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
          color: #6c757d;
          border: 1px solid #adb5bd;
        }

        .lazy-load-badge {
          background: linear-gradient(135deg, #fff3e0 0%, #ffcc02 100%);
          color: #f57c00;
          font-size: 0.65rem;
          font-weight: 600;
          padding: 0.15rem 0.4rem;
          border-radius: 8px;
          margin-left: 0.5rem;
        }
      `}</style>

      <Accordion
        defaultActiveKey="0"
        alwaysOpen
        className="beautiful-accordion"
        onSelect={handleAccordionToggle}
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
                    : hasAttachments
                    ? "pending"
                    : "required"
                }`}
              >
                {loading ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : isCompleted ? (
                  <CheckCircle size={16} />
                ) : hasAttachments ? (
                  <Paperclip size={14} />
                ) : (
                  <AlertTriangle size={14} />
                )}
              </div>

              <div className="d-flex align-items-center flex-grow-1">
                <span className="me-2">Expense Receipts</span>

                {/* Only show mandatory badge if no claim number */}
                {!claimNo && (
                  <span className="status-badge mandatory">mandatory *</span>
                )}

                {hasAttachments && (
                  <>
                    <span className="attachment-count">
                      {uploadedFiles.length} file
                      {uploadedFiles.length !== 1 ? "s" : ""}
                    </span>
                    {/* Show indicator if files are metadata-only */}
                    {hasMetadataOnly && !loading && (
                      <span className="lazy-load-badge">Click to load</span>
                    )}
                  </>
                )}

                {/* Claim Number and Status in Header - Simple display */}
                {claimNo && (
                  <div className="ms-auto d-flex align-items-center">
                    <span className="claim-number-badge">
                      <Hash size={10} className="me-1" />
                      {claimNo}
                    </span>
                    {status && (
                      <span
                        className={`badge ms-2 ${getStatusBadgeClass(status)}`}
                      >
                        {status}
                      </span>
                    )}
                  </div>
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
                    <span className="text-muted">Loading attachments...</span>
                  </div>
                </div>
              </div>
            ) : hasMetadataOnly ? (
              /* Show placeholder when only metadata is loaded */
              <div className="text-center py-3">
                <div className="d-flex flex-column align-items-center">
                  <Paperclip size={24} className="text-muted mb-2" />
                  <p className="text-muted mb-2">
                    {uploadedFiles.length} attachment
                    {uploadedFiles.length !== 1 ? "s" : ""} available
                  </p>
                  <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={onAccordionOpen}
                  >
                    <Loader2 size={14} className="me-1" />
                    Load Attachments
                  </button>
                </div>
              </div>
            ) : (
              <ClaimAttachmentsUpload
                claimNo={claimNo}
                status={status}
                canEdit={canEdit}
                uploadedFiles={uploadedFiles}
                setUploadedFiles={setUploadedFiles}
                onAttachmentCountChange={onAttachmentCountChange}
                loading={loading}
              />
            )}
          </Accordion.Body>
        </Accordion.Item>
      </Accordion>
    </div>
  );
}
