import React from "react";
import { ArrowLeft, Save, CircleCheckIcon, CircleX } from "lucide-react";
import { Requisition } from "@/app/types/requisition";
import { decodeValue } from "@/app/utils/helpers";

interface FormActionsProps {
  isReadOnly: boolean;
  formData: Requisition;
  formAction: "save" | "submit";
  onClose: () => void;
  setFormAction: (action: "save" | "submit") => void;
  handleCancelApprovalRequest: () => void;
}

const FormActions: React.FC<FormActionsProps> = ({
                                                   isReadOnly,
                                                   formData,
                                                   formAction,
                                                   onClose,
                                                   setFormAction,
                                                   handleCancelApprovalRequest,
                                                 }) => (
  <div className="d-flex justify-content-between mt-4">
    <div className="d-flex gap-2">
      <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={onClose}
      >
        <ArrowLeft size={16} className="me-1"/>
        Go Back
      </button>

      {!isReadOnly && (
        <>
          <button
            type="submit"
            className="btn btn-danger d-flex align-items-center gap-1"
            onClick={() => setFormAction("save")}
          >
            <Save size={16}/>
            Save
          </button>

          <button
            type="submit"
            className="btn btn-success d-flex align-items-center gap-1"
            onClick={() => setFormAction("submit")}
          >
            <CircleCheckIcon size={16}/>
            Submit for Approval
          </button>
        </>
      )}

      {decodeValue(formData.status) === "Pending Approval" && (
        <button
          type="button"
          className="btn btn-danger d-flex align-items-center gap-1"
          onClick={handleCancelApprovalRequest}
        >
          <CircleX size={16}/>
          Cancel Approval
        </button>
      )}
    </div>
  </div>
);

export default FormActions;