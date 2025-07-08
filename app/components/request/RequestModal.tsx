"use client";

import { PlusCircle } from "lucide-react";
import CustomModal from "../modals/CustomModal";
import SalaryAdvanceForm from "../advances/forms/SalaryAdvanceForm";
import OperationalAdvanceForm from "../advances/forms/OperationalAdvanceForm";
import RequisitionForm from "../requisitions/forms/RequisitionForm";
import AdvanceSettlementForm from "../advances/forms/AdvanceSettlement";
import AdvanceClaimForm from "../advances/forms/AdvanceClaimForm";
import { useAdvance } from "../../context/AdvanceContext";

interface RequestModalProps {
  show: boolean;
  onClose: () => void;
  requestType: "Advance" | "Expense" | "Requisition" | "ExpenseClaim" | null;
  advanceType: "Salary" | "Other" | null;
  fetchAdvances?: () => void;
  fetchClaims?: () => void;
}

export default function RequestModal({
                                       show,
                                       onClose,
                                       requestType,
                                       advanceType,
                                       fetchAdvances,
                                       fetchClaims,
                                     }: RequestModalProps) {
  const {actions} = useAdvance();
  const {dispatcher, otherAdvances} = actions;

  const handleCloseModal = (modal = "") => {
    onClose();
    dispatcher({
      type: "ADVANCE_CREATION_STATUSES",
      payload: {isNew: false, isEditing: false, setForView: false},
    });
    dispatcher({
      type: "SET_EXISTING_ADVANCE_LINES",
      payload: [],
    });
    dispatcher({
      type: "OPEN_EXISTING_ADVANCE",
      payload: {
        imprestType: "",
        Purpose: "",
        amountToPayHeader: null,
        currencyCode: "KES",
        paymentMethod: "",
        cashCollectionDate: "",
        cashHours: "",
        idPassportNumber: "",
        accountNo: "",
        bankNo: "",
        branch: "",
        swiftCode: "",
        phoneNo: "",
        accountName: "",
        no: "",
        imprestStatus: "",
        status: "",
        operationCenter: "",
        costCenter: "",
        project: "",
      },
    });

    if (modal === "other") {
      otherAdvances();
    }
  };

  return (
    <CustomModal
      show={show}
      onClose={handleCloseModal}
      title={
        requestType === "Expense"
          ? "Record Expense"
          : requestType === "Requisition"
            ? "New Requisition"
            : requestType === "ExpenseClaim"
              ? "New Expense Claim"
              : advanceType === "Salary"
                ? "New Salary Advance"
                : `Request Advance`
      }
      size="xxl"
      titleIcon={<PlusCircle size={18} className="text-white"/>}
    >
      <div className="row">
        {requestType === "Advance" && advanceType === "Salary" && (
          <SalaryAdvanceForm
            onSuccess={(status, shouldClose) => {
              fetchAdvances?.();
              if (shouldClose) handleCloseModal();
            }}
            advance={null}
            setSelectedRowHandler={() => handleCloseModal()}
          />
        )}
        {requestType === "Advance" && advanceType === "Other" && (
          <div className="col-md-12">
            <OperationalAdvanceForm closeModalHandler={() => handleCloseModal("other")}/>
          </div>
        )}
        {requestType === "Expense" && (
          <div className="col-md-12">
            <AdvanceSettlementForm/>
          </div>
        )}
        {requestType === "ExpenseClaim" && (
          <div className="col-md-12">
            <AdvanceClaimForm
              refetch={fetchClaims}
              onSuccess={() => {
                fetchClaims?.();
                handleCloseModal();
              }}
            />
          </div>
        )}
        {requestType === "Requisition" && (
          <div className="col-md-12">
            <RequisitionForm onClose={handleCloseModal}/>
          </div>
        )}
      </div>
    </CustomModal>
  );
}