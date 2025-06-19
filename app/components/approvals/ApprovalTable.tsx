"use client";

import { useEffect, useState, useMemo, useCallback, useReducer } from "react";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import { getResource } from "../../lib/api/http";
import ApprovalDetailsModal from "../../components/approvals/ApprovalDetailsModal";
import ApprovalStatsCard from "../../components/approvals/StatsCard";
import Swal from "sweetalert2";
import { ApprovalEntry, ApprovalDocs } from "../../types/approvalEntry";
import { formatDate } from "@/app/utils/dateFormats";

// ======== Constants and Types ========
interface ApprovalDataTableProps {
  employeeNo?: string;
}

type ApprovalReducerAction =
  | { type: 'MERGE_DOCS'; payload: ApprovalDocs[] }
  | { type: 'CLEAR_DOCS' };

const BADGE_CLASSES = {
  Open: "badge bg-info-subtle text-info",
  Released: "badge bg-success-subtle text-success",
  "Pending Approval": "badge bg-warning-subtle text-warning",
};

const ICON_CLASSES = {
  Open: "fas fa-folder-open me-1",
  Released: "fas fa-check-circle me-1",
  "Pending Approval": "fas fa-clock me-1",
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

// ======== Utility Functions ========
const groupAndCountBy = <T extends Record<string, any>>(
  array: T[],
  key: keyof T
): Record<string, { count: number; items: T[] }> => {
  return array.reduce((acc, item) => {
    const groupKey = item[key] as string;
    if (!acc[groupKey]) {
      acc[groupKey] = {count: 0, items: []};
    }
    acc[groupKey].count += 1;
    acc[groupKey].items.push(item);
    return acc;
  }, {} as Record<string, { count: number; items: T[] }>);
};

// ======== Main Component ========
export default function ApprovalDataTable({employeeNo}: ApprovalDataTableProps) {
  // State management
  const [data, setData] = useState<ApprovalEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [opening, setOpening] = useState(false);
  const [search] = useState("");
  const [allApprovalDocuments, dispatch] = useReducer(approvalDocumentsReducer, initialState);
  const [currentDocument, setCurrentDocument] = useState(0);
  const [showModal, setShowModal] = useState(false);

  // Data fetching
  const fetchApprovals = useCallback(async () => {
    if (!employeeNo) return;
    setLoading(true);
    try {
      const res = await getResource('approvalEntries', {
        params: {
          filters: {
            status: "Open",
            approverID: employeeNo
          }
        }
      });

      const advanceData = res.value;
      const sorted = [...advanceData].sort(
        (a, b) =>
          new Date(b.dateTimeSentForApproval).getTime() -
          new Date(a.dateTimeSentForApproval).getTime()
      );
      setData(sorted);
    } catch (err) {
      console.error("❌ Failed to fetch approval entries:", err);
    } finally {
      setLoading(false);
    }
  }, [employeeNo]);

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
      setShowModal(false);
      Swal.fire("Error", error.message, "error");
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

  const filteredData = useMemo(() => {
    return data.filter(item =>
      item.sendByName.toLowerCase().includes(search.toLowerCase())
    );
  }, [search, data]);

  const groupedData = useMemo(() =>
      groupAndCountBy(data, 'approveForType'),
    [data]
  );

  // Side effects
  useEffect(() => {
    fetchApprovals();
  }, [fetchApprovals]);

  // Render
  return (
    <>
      <div className="card quick-actions-card w-100">
        <div className="card-body">
          <div className="row align-items-center mb-3">
            <div className="col">
              <h5 className="card-title mb-0 d-flex align-items-center">
                <i className="iconoir-coins text-primary me-2"></i>
                Approvals Summary
              </h5>
            </div>
          </div>

          <div className="row gx-1">
            <div className="col-lg-12">
              <div className="row g-1">
                {Object.entries(groupedData).map(([groupKey, groupData]) => (
                  <ApprovalStatsCard
                    key={groupKey}
                    header={groupKey}
                    headerCount={groupData?.count}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card h-100 p-2">
        <ApprovalDetailsModal
          showModal={showModal}
          setShowModal={handleModalToggle}
          loading={opening}
          currentDocument={currentDocument}
          documentNavigationHandler={documentNavigationHandler}
          onActionCompleted={fetchApprovals}
          allApprovalDocuments={allApprovalDocuments}
        >
          <></>
        </ApprovalDetailsModal>

        <SkeletonDataTable
          title="Approval Requests"
          columns={columns}
          data={loading ? [] : filteredData}
          searchPlaceholder="Search by Document No"
          loading={loading}
        />
      </div>
    </>
  );
}