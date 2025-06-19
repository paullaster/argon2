"use client";

import { useState, useReducer } from "react";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import { getResource } from "../../lib/api/http";
import ApprovalDetailsModal from "../../components/approvals/ApprovalDetailsModal";
import Swal from "sweetalert2";
import { ApprovalEntry, ApprovalDocs } from "../../types/approvalEntry";
import { formatDate } from "@/app/utils/dateFormats";
import { PlusCircle } from "lucide-react";
import CustomModal from "@/app/components/modals/CustomModal";

// ======== Constants and Types ========
interface ApprovalDataTableProps {
  data: ApprovalEntry[];
  loading: boolean;
  onRefresh?: () => void;
}

type ApprovalReducerAction =
  | { type: "MERGE_DOCS"; payload: ApprovalDocs[] }
  | { type: "CLEAR_DOCS" };

const BADGE_CLASSES = {
  Open: "badge bg-info-subtle text-info",
  Approved: "badge bg-success-subtle text-success",
  Rejected: "badge bg-danger-subtle text-danger",
};

const ICON_CLASSES = {
  Open: "fas fa-folder-open me-1",
  Approved: "fas fa-check-circle me-1",
  Rejected: "fas fa-times-circle me-1",
};

const initialState: ApprovalDocs[] = [];

// ======== Reducer ========
const approvalDocumentsReducer = (
  state: ApprovalDocs[],
  action: ApprovalReducerAction
) => {
  switch (action.type) {
    case "MERGE_DOCS":
      return [...state, ...action.payload];
    case "CLEAR_DOCS":
      return [];
    default:
      return state;
  }
};

// ======== Main Component ========
export default function ApprovalDataTable({
  data,
  loading,
  onRefresh,
}: ApprovalDataTableProps) {
  // State management
  const [opening, setOpening] = useState(false);
  const [allApprovalDocuments, dispatch] = useReducer(
    approvalDocumentsReducer,
    initialState
  );
  const [currentDocument, setCurrentDocument] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<ApprovalEntry>();

  const fetchApprovalAttachments = async (approval: ApprovalEntry) => {
    const approvalAttachment = await getResource("approvalAttachments", {
      params: {
        filters: {
          no: approval.documentNo,
        },
      },
    });
    return approvalAttachment.value;
  };

  // Event handlers
  const handleShowDetails = async (approval: ApprovalEntry) => {
    setShowModal(true);
    setOpening(true);
    setSelectedEntry(approval);

    try {
      const approvalDocument = await getResource("approvalEntriesReport", {
        params: {
          filters: {
            entryNo: approval.entryNo,
          },
        },
      });

      if (approvalDocument.error) {
        throw new Error("Error fetching approval document");
      }

      dispatch({ type: "MERGE_DOCS", payload: approvalDocument?.value });
      let attachments = await fetchApprovalAttachments(approval);

      if (!Array.isArray(attachments)) attachments = [attachments];
      const processedAttachments = attachments.map((item) => ({
        ...item,
        pdfAttachment: item.base64Attachment,
      }));

      dispatch({ type: "MERGE_DOCS", payload: processedAttachments });
    } catch (error: any) {
      Swal.fire("Error", error.message, "error");
      setShowModal(false);
    } finally {
      setOpening(false);
    }
  };

  const handleCloseModal = () => {
    dispatch({ type: "CLEAR_DOCS" });
    setCurrentDocument(0);
    setShowModal(false);
  };

  const documentNavigationHandler = (index: number) => {
    setCurrentDocument((prev) => prev + index);
  };

  const handleActionCompleted = () => {
    handleCloseModal();
    onRefresh();
  }

  const columns = [
    {
      name: "Document No",
      selector: (row: ApprovalEntry) => row.documentNo,
      sortable: true,
      style: { minWidth: "150px" },
    },
    {
      name: "Submitted By",
      selector: (row) => row.sendByName,
      sortable: true,
      style: { minWidth: "180px" },
    },
    {
      name: "Status",
      selector: (row) => row.status,
      sortable: true,
      style: { minWidth: "160px" },
      cell: (row: ApprovalEntry) => (
        <span className={BADGE_CLASSES[row.status]}>
          <i className={ICON_CLASSES[row.status]} /> {row.status}
        </span>
      ),
    },
    {
      name: "Due Date",
      selector: (row) => row.dueDate,
      sortable: true,
      style: { minWidth: "160px" },
      cell: (row: ApprovalEntry) => <span>{formatDate(row.dueDate)}</span>,
    },
    {
      name: "Actions",
      style: { minWidth: "100px" },
      cell: (row: ApprovalEntry) => (
        <button
          className="text-success border-0 bg-transparent"
          title="View"
          onClick={() => handleShowDetails(row)}
        >
          <i className="las la-eye fs-18" />
        </button>
      ),
      ignoreRowClick: true,
    },
  ];

  // Render
  return (
    <>
      <div className="card h-100 p-2">
        <SkeletonDataTable
          title="Approval Requests"
          columns={columns}
          data={loading ? [] : data}
          searchPlaceholder="Search by Document No"
          loading={loading}
        />

        <CustomModal
          show={showModal}
          size={"xl"}
          onClose={handleCloseModal}
          title="Approval Details"
          titleIcon={<PlusCircle size={18} className="text-white"/>}
        >
          <ApprovalDetailsModal
            loading={opening}
            currentDocument={currentDocument}
            entry={selectedEntry}
            documentNavigationHandler={documentNavigationHandler}
            onActionCompleted={handleActionCompleted}
            allApprovalDocuments={allApprovalDocuments}
          >
            <></>
          </ApprovalDetailsModal>
        </CustomModal>
      </div>
    </>
  );
}
