"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Tabs, Tab } from "react-bootstrap";
import { Eye } from "lucide-react";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import { AdvanceClaim } from "@/app/types/advanceClaim";
import { formatDate } from "@/app/utils/dateFormats";
import CustomModal from "../modals/CustomModal";
import AdvanceClaimForm from "./forms/AdvanceClaimForm";

interface AdvanceClaimsTableProps {
  data: AdvanceClaim[];
  loading: boolean;
  initialTab?: string;
  refetch?: () => void;
}

const BADGE_CLASSES = {
  Open: "badge bg-info-subtle text-info",
  Approved: "badge bg-success-subtle text-success",
  Rejected: "badge bg-danger-subtle text-danger",
};

export default function AdvanceClaimsTable({
  data,
  loading,
  initialTab = "Open",
  refetch,
}: AdvanceClaimsTableProps) {
  const [activeTab, setActiveTab] = useState<string>(initialTab);
  const didSetInitialTab = useRef(false);

  const [showModal, setShowModal] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<AdvanceClaim | null>(null);

  const openModal = (claim: AdvanceClaim) => {
    setSelectedClaim(claim);
    setShowModal(true);
  };

  const closeModal = () => {
    setSelectedClaim(null);
    setShowModal(false);
  };

  const entriesByStatus = useMemo(() => {
    return {
      Open: data.filter((entry) => entry.status === "Open"),
      Approved: data.filter((entry) => entry.status === "Approved"),
      Rejected: data.filter((entry) => entry.status === "Rejected"),
    };
  }, [data]);

  useEffect(() => {
    if (!didSetInitialTab.current && initialTab) {
      setActiveTab(initialTab);
      didSetInitialTab.current = true;
    }
  }, [initialTab]);

  const columns = [
    {
      name: "Claim No",
      selector: (row: AdvanceClaim) => row.no,
      sortable: true,
      cell: (row: AdvanceClaim) => (
        <span
          className="text-blue text-decoration-underline cursor-pointer"
          style={{ textDecoration: "underline" }}
          onClick={() => openModal(row)}
        >
          {row.no}
        </span>
      ),
      style: { minWidth: "150px" },
    },
    {
      name: "Payee",
      selector: (row: AdvanceClaim) => row.payeeName,
      sortable: true,
      style: { minWidth: "180px" },
    },
    {
      name: "Status",
      selector: (row: AdvanceClaim) => row.status,
      sortable: true,
      cell: (row: AdvanceClaim) => (
        <span className={BADGE_CLASSES[row.status] || "badge bg-secondary"}>
          {row.status}
        </span>
      ),
    },
    {
      name: "Posting Date",
      selector: (row: AdvanceClaim) => row.postingDate,
      sortable: true,
      cell: (row: AdvanceClaim) => <span>{formatDate(row.postingDate)}</span>,
    },
    {
      name: "Amount",
      selector: (row: AdvanceClaim) => row.totalAmount,
      sortable: true,
      cell: (row: AdvanceClaim) => (
        <span>
          {row.totalAmount?.toLocaleString(undefined, {
            minimumFractionDigits: 2,
          })}
        </span>
      ),
    },
    {
      name: "Actions",
      cell: (row: AdvanceClaim) => (
        <button
          className="btn btn-sm btn-light text-primary"
          onClick={() => openModal(row)}
          title="View Claim"
        >
          <Eye size={18} />
        </button>
      ),
      ignoreRowClick: true,
    },
  ];

  return (
    <>
      <div className="card h-100 p-2">
        <Tabs
          activeKey={activeTab}
          onSelect={(key) => setActiveTab(key || "Open")}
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
                  loading={loading}
                  searchPlaceholder="Search advance claims..."
                />
              </div>
            </Tab>
          ))}
        </Tabs>
      </div>

      <CustomModal
        show={showModal}
        onClose={closeModal}
        title="Advance Claim Details"
        size="xl"
      >
        <AdvanceClaimForm refetch={refetch} existingClaim={selectedClaim} />
      </CustomModal>
    </>
  );
}
