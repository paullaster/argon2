"use client";

import { useState, useMemo, useReducer } from "react";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import { getResource } from "../../lib/api/http";
import ApprovalDetailsModal from "../../components/approvals/ApprovalDetailsModal";
import Swal from "sweetalert2";
import { ApprovalEntry, ApprovalDocs } from "../../types/approvalEntry";
import { formatDate } from "@/app/utils/dateFormats";

// ======== Constants and Types ========
interface ApprovalDataTableProps {
  data: ApprovalEntry[];
  loading: boolean;
  onRefresh?: () => void;
}

type ApprovalReducerAction =
  | { type: 'MERGE_DOCS'; payload: ApprovalDocs[] }
  | { type: 'CLEAR_DOCS' };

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
const approvalDocumentsReducer = (state: ApprovalDocs[], action: ApprovalReducerAction) => {
  switch (action.type) {
    case 'MERGE_DOCS':
      return [...state, ...action.payload];
    case 'CLEAR_DOCS':
      return [];
    default:
      return state;
  }
};

// ======== Main Component ========
export default function ApprovalDataTable({data, loading, onRefresh,}: ApprovalDataTableProps) {
  // State management
  const [opening, setOpening] = useState(false);
  const [allApprovalDocuments, dispatch] = useReducer(approvalDocumentsReducer, initialState);
  const [currentDocument, setCurrentDocument] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<ApprovalEntry>()

  const fetchApprovalAttachments = async (approval: ApprovalEntry) => {
    const approvalAttachment = await getResource('approvalAttachments', {
      params: {
        filters: {
          no: approval.documentNo,
        }
      }
    });
    return approvalAttachment.value;
  };

  // Event handlers
  const handleShowDetails = async (approval: ApprovalEntry) => {
    setShowModal(true);
    setOpening(true);
    setSelectedEntry(approval);

    try {
      const approvalDocument = await getResource('approvalEntriesReport', {
        params: {
          filters: {
            entryNo: approval.entryNo
          }
        }
      });

      if (approvalDocument.error) {
        throw new Error("Error fetching approval document");
      }

      dispatch({type: 'MERGE_DOCS', payload: approvalDocument?.value});
      let attachments = await fetchApprovalAttachments(approval);

      if (!Array.isArray(attachments)) attachments = [attachments];
      const processedAttachments = attachments.map(item => ({
        ...item,
        pdfAttachment: item.base64Attachment
      }));

      dispatch({type: "MERGE_DOCS", payload: processedAttachments});
    } catch (error: any) {
      Swal.fire("Error", error.message, "error");
      setShowModal(false);
    } finally {
      setOpening(false);
    }
  };

  const handleModalToggle = (value: boolean) => {
    if (!value) {
      dispatch({type: 'CLEAR_DOCS'});
      setCurrentDocument(0);
    }
    setShowModal(value);
  };

  const documentNavigationHandler = (index: number) => {
    setCurrentDocument(prev => prev + index);
  };

  // Memoized values
  const columns = useMemo(() => [
    {
      name: "Document No",
      sortable: true,
      style: {minWidth: "140px"},
      cell: (row: ApprovalEntry) => (
        <span className="text-dark">{row.documentNo}</span>
      ),
    },
    {
      name: "Submitted By",
      selector: (row: ApprovalEntry) => row.sendByName,
      sortable: true,
      grow: 2,
      cell: (row: ApprovalEntry) => <span>{row.sendByName.trim() || 'N/A'}</span>,
    },
    {
      name: "Status",
      selector: (row: ApprovalEntry) => row.status,
      sortable: true,
      grow: 1,
      style: {minWidth: "160px"},
      cell: (row: ApprovalEntry) => (
        <span className={BADGE_CLASSES[row.status]}>
          <i className={ICON_CLASSES[row.status]}/> {row.status}
        </span>
      ),
    },
    {
      name: "Due Date",
      selector: (row: ApprovalEntry) => row.dueDate,
      sortable: true,
      grow: 1.2,
      cell: (row: ApprovalEntry) => <span>{formatDate(row.dueDate) || ""}</span>,
    },
    {
      name: "Actions",
      cell: (row: ApprovalEntry) => (
        <div className="d-flex gap-2">
          <button
            className="text-success border-0 bg-transparent"
            title="View"
            onClick={() => handleShowDetails(row)}
          >
            <i className="las la-eye fs-18"/>
          </button>
        </div>
      ),
      ignoreRowClick: true,
      style: {minWidth: "100px"},
    },
  ], []);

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

        <ApprovalDetailsModal
          showModal={showModal}
          setShowModal={handleModalToggle}
          loading={opening}
          currentDocument={currentDocument}
          entry={selectedEntry}
          documentNavigationHandler={documentNavigationHandler}
          onActionCompleted={onRefresh}
          allApprovalDocuments={allApprovalDocuments}
        >
          <></>
        </ApprovalDetailsModal>
      </div>
    </>
  );
}