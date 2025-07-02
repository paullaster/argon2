import { useCallback, useState, FormEvent } from "react";
import { codeUnit } from "../../lib/api/http";
import Swal from "sweetalert2";
import { ApprovalDocs, ApprovalEntry } from "../../types/approvalEntry";
import { toast } from "react-toastify";
import SectionLoader from "@/app/components/loaders/SectionLoader";
import { usePageLoader } from "@/app/context/PageLoaderContext";

interface ApprovalDetailsModalProps {
  allApprovalDocuments: ApprovalDocs[];
  loading: boolean;
  currentDocument: number;
  entry: ApprovalEntry;
  documentNavigationHandler: (value: number) => void;
  onActionCompleted: () => void;
}

const ApprovalDetailsModal = ({
  allApprovalDocuments,
  loading,
  currentDocument,
  entry,
  documentNavigationHandler,
  onActionCompleted,
}: ApprovalDetailsModalProps) => {
  const approvalDocument = allApprovalDocuments?.[0];
  const hasDocuments = allApprovalDocuments.length > 0;
  const isFirstDocument = currentDocument === 0;
  const isLastDocument = currentDocument === allApprovalDocuments.length - 1;

  const { actions } = usePageLoader();
  const { dispatcher } = actions;
  const [rejectionReason, setRejectionReason] = useState("");
  const [showRejectDropdown, setShowRejectDropdown] = useState(false);

  const handleApiError = useCallback((error: any) => {
    const rawMsg =
      error?.rawResponse?.error?.message ||
      error?.error?.message ||
      error?.error?.details?.[0]?.message ||
      "An unexpected error occurred";

    Swal.fire("Error", rawMsg, "error");
    return rawMsg;
  }, []);

  const delegateApproval = useCallback(async () => {
    try {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: true, message: "Delegating Approval Request" },
      });

      const res = await codeUnit("delegateApproval", {
        data: {
          docNo: entry.documentNo,
          employeeNo: entry.approverID,
        },
      });

      if (res.error || res.success === false) {
        throw res;
      }

      toast.success(
        `Approval Document #${entry.documentNo} delegated successfully!`
      );
      onActionCompleted();
    } catch (error: any) {
      handleApiError(error);
    } finally {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: false, message: "" },
      });
    }
  }, [
    entry.documentNo,
    entry.approverID,
    dispatcher,
    handleApiError,
    onActionCompleted,
  ]);

  const handleRejectApproval = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();

      if (!rejectionReason.trim()) {
        Swal.fire(
          "Validation Error",
          "Please provide a reason for rejection",
          "error"
        );
        return;
      }

      try {
        dispatcher({
          type: "PATCH_LOADING_STATE",
          payload: { loading: true, message: "Rejecting Approval Request" },
        });

        const res = await codeUnit("rejectApprovalDocument", {
          data: {
            docNo: approvalDocument?.documentNo,
            employeeNo: approvalDocument?.approverID,
            rejectReason: rejectionReason,
          },
        });

        if (res.error || res.success === false) {
          throw res;
        }

        toast.success("Approval request rejected successfully!");
        setRejectionReason("");
        setShowRejectDropdown(false);
        onActionCompleted();
      } catch (error: any) {
        handleApiError(error);
      } finally {
        dispatcher({
          type: "PATCH_LOADING_STATE",
          payload: { loading: false, message: "" },
        });
      }
    },
    [
      approvalDocument?.approverID,
      approvalDocument?.documentNo,
      rejectionReason,
      dispatcher,
      handleApiError,
      onActionCompleted,
    ]
  );

  const approveRequest = useCallback(async () => {
    try {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: true, message: "Approving Approval Request" },
      });

      const res = await codeUnit("approveDocument", {
        data: {
          docNo: approvalDocument?.documentNo,
          employeeNo: approvalDocument?.approverID,
        },
      });

      if (res.error || res.success === false) {
        throw res;
      }

      toast.success(
        `Approval Document #${approvalDocument?.documentNo} approved successfully!`
      );
      onActionCompleted();
    } catch (error: any) {
      handleApiError(error);
    } finally {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: false, message: "" },
      });
    }
  }, [
    approvalDocument?.approverID,
    approvalDocument?.documentNo,
    dispatcher,
    handleApiError,
    onActionCompleted,
  ]);

  const toggleRejectDropdown = useCallback(() => {
    setShowRejectDropdown((prev) => !prev);
  }, []);

  const renderActionButtons = () => (
    <div className="mb-2 gap-x-2 d-flex justify-content-end">
      <button
        className="btn btn-warning"
        disabled={!hasDocuments}
        onClick={delegateApproval}
      >
        Delegate
      </button>
      <button
        className="btn btn-success ms-2"
        disabled={!hasDocuments}
        onClick={approveRequest}
      >
        Approve
      </button>

      <div className="dropdown ms-2">
        <button
          type="button"
          className="btn btn-danger dropdown-toggle"
          data-bs-toggle="dropdown"
          onClick={toggleRejectDropdown}
          aria-expanded={showRejectDropdown}
          disabled={!hasDocuments}
        >
          Reject
        </button>
        <form onSubmit={handleRejectApproval} className="dropdown-menu p-2">
          <div className="mb-3">
            <label htmlFor="rejectionReason" className="form-label">
              Reason for rejection
            </label>
            <textarea
              className="form-control"
              id="rejectionReason"
              placeholder="Enter your comment here..."
              rows={4}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              required
            />
          </div>

          <div className="d-flex justify-content-end gap-2">
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setRejectionReason("");
                setShowRejectDropdown(false);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  const renderNavigationButtons = () => (
    <div className="mb-2 gap-x-2 d-flex justify-content-end">
      <button
        className="btn btn-warning"
        disabled={isFirstDocument}
        onClick={() => documentNavigationHandler(-1)}
      >
        Prev
      </button>
      <button
        className="btn btn-primary ms-2"
        disabled={isLastDocument}
        onClick={() => documentNavigationHandler(+1)}
      >
        Next
      </button>
    </div>
  );

  const renderDocumentViewer = () => {
    if (loading) {
      return (
        <div className="d-flex align-items-center justify-content-center">
          <SectionLoader size={24} />
        </div>
      );
    }

    const currentDoc = allApprovalDocuments.at(currentDocument);
    if (!currentDoc?.pdfAttachment) {
      return <div className="text-center py-4">No document available</div>;
    }

    const extension = currentDoc?.fileExtension?.toLowerCase() || "pdf";
    const base64 = currentDoc?.base64Attachment || currentDoc?.pdfAttachment;

    const mimeTypes: Record<string, string> = {
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      xls: "application/vnd.ms-excel",
      xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      ppt: "application/vnd.ms-powerpoint",
      pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
      gif: "image/gif",
      txt: "text/plain",
      csv: "text/csv",
      html: "text/html",
      json: "application/json",
      xml: "application/xml",
      svg: "image/svg+xml",
      mp4: "video/mp4",
      mp3: "audio/mpeg",
    };

    const mimeType = mimeTypes[extension] || "application/octet-stream";
    const dataUri = `data:${mimeType};base64,${base64}`;
    const supportedInIframe = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/gif",
      "text/plain",
      "text/html",
      "image/svg+xml",
    ];

    return supportedInIframe.includes(mimeType) ? (
        <iframe
            loading="eager"
            src={dataUri}
            width="100%"
            height="600px"
            title={`Document ${currentDocument + 1} of ${allApprovalDocuments.length}`}
        />
    ) : (
        <div className="text-center py-4">
          <p>Preview not supported for .{extension} files.</p>
          <a
              href={dataUri}
              download={currentDoc.fileName || `document-${currentDocument + 1}`}
              className="btn btn-primary"
          >
            Download File
          </a>
        </div>
    );
  };

  return (
    <>
      {entry?.status === "Open" && renderActionButtons()}

      <div className="document-viewer-container">{renderDocumentViewer()}</div>

      {renderNavigationButtons()}
    </>
  );
};

export default ApprovalDetailsModal;
