import { Check, Loader, X } from "lucide-react";

export default function ClaimFormActions({
  submitting,
  handleSubmit,
  isEditable,
  isApprovalPending,
}: {
  isEditable: boolean;
  submitting: boolean;
  handleSubmit: (e: React.FormEvent) => Promise<void>;
  isApprovalPending: boolean;
}) {
  if (!isEditable && !isApprovalPending) return null;

  return (
    <div className="d-flex gap-2 mt-3">
      <button
        className={`btn ${
          isApprovalPending ? "btn-outline-danger" : "btn-primary"
        } px-4`}
        onClick={handleSubmit}
        disabled={submitting}
      >
        {submitting ? (
          <>
            <Loader size={16} className="me-2 animate-spin" />
            Processing...
          </>
        ) : (
          <>
            {isApprovalPending ? (
              <>
                <X size={16} className="me-2" />
                Cancel Approval Request
              </>
            ) : (
              <>
                <Check size={16} className="me-2" />
                Submit Expense
              </>
            )}
          </>
        )}
      </button>
    </div>
  );
}
