"use client";

import {useState, useReducer, useMemo, useEffect} from "react";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import { getResource } from "../../lib/api/http";
import ApprovalDetailsModal from "../../components/approvals/ApprovalDetailsModal";
import Swal from "sweetalert2";
import { ApprovalEntry, ApprovalDocs } from "../../types/approvalEntry";
import { formatDate } from "@/app/utils/dateFormats";
import { Tabs, Tab } from "react-bootstrap";
import { PlusCircle } from "lucide-react";
import CustomModal from "@/app/components/modals/CustomModal";
import {Advance} from "@/app/types/advance";

interface ApprovalDataTableProps {
  data: ApprovalEntry[];
  loading: boolean;
  onRefresh?: () => void;
  parentActiveTab;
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

export default function ApprovalDataTable({
  data,
  loading,
  onRefresh,
  parentActiveTab,
}: ApprovalDataTableProps) {
  const [opening, setOpening] = useState(false);
  const [allApprovalDocuments, dispatch] = useReducer(
    approvalDocumentsReducer,
    initialState
  );
  const [currentDocument, setCurrentDocument] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<ApprovalEntry>();
  const [activeTab, setActiveTab] = useState<"Open" | "Approved" | "Rejected">(
    "Open"
  );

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

  const handleActionCompleted = () => {
    handleCloseModal();
    onRefresh?.();
  };

  const documentNavigationHandler = (index: number) => {
    setCurrentDocument((prev) => prev + index);
  };

  const entriesByStatus = useMemo(() => {
    return {
      Open: data.filter((entry) => entry.status === "Open"),
      Approved: data.filter((entry) => entry.status === "Approved"),
      Rejected: data.filter((entry) => entry.status === "Rejected"),
    };
  }, [data]);

  const columns = [
    {
      name: "Document No",
      selector: (row: ApprovalEntry) => row.documentNo,
      cell: (row: ApprovalEntry) => (
          <span
              className="text-blue text-decoration-underline cursor-pointer"
              onClick={() => handleShowDetails(row)}
          >
          {row.documentNo}
        </span>
      ),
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

  useEffect(() => {
    setActiveTab(parentActiveTab)
  }, [parentActiveTab]);

  return (
    <>
      <div className="card h-100 p-2">
        <Tabs
          activeKey={activeTab}
          onSelect={(k) => setActiveTab(k as "Open" | "Approved" | "Rejected")}
        >
          {["Open", "Approved", "Rejected"].map((status) => (
            <Tab
              key={status}
              eventKey={status}
              title={`${status} (${entriesByStatus[status].length})`}
            >
              <div className="pt-3">
                <SkeletonDataTable
                  columns={columns}
                  data={loading ? [] : entriesByStatus[status]}
                  searchPlaceholder="Search..."
                  loading={loading}
                />
              </div>
            </Tab>
          ))}
        </Tabs>

        <CustomModal
          show={showModal}
          size="xl"
          onClose={handleCloseModal}
          title="Approval Details"
          titleIcon={<PlusCircle size={18} className="text-white" />}
        >
          <ApprovalDetailsModal
            loading={opening}
            currentDocument={currentDocument}
            entry={selectedEntry}
            documentNavigationHandler={documentNavigationHandler}
            onActionCompleted={handleActionCompleted}
            allApprovalDocuments={allApprovalDocuments}
          />
        </CustomModal>
      </div>
    </>
  );
}
