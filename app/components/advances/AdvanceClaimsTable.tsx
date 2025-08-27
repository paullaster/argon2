"use client";

import { useMemo, useState } from "react";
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
  activeTab: string;
  onTabChange?: (tab: string) => void;
  refetch?: () => void;
}

const BADGE_CLASSES = {
  Open: "badge bg-info-subtle text-info",
  "Pending Approval": "badge bg-warning-subtle text-warning",
  Released: "badge bg-success-subtle text-success",
};

export default function AdvanceClaimsTable({
  data,
  loading,
  activeTab,
  onTabChange,
  refetch,
}: AdvanceClaimsTableProps) {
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
    const open = data.filter((entry) => entry.status === "Open");
    const pending = data.filter((entry) => entry.status === "Pending Approval");
    const released = data.filter((entry) => entry.status === "Released");
    const rejected = data.filter((entry) => entry.status === "Rejected");
    const paid = data.filter((entry) => entry.posted === true);
    return {
      Open: [...open].reverse(),
      "Pending Approval": [...pending].reverse(),
      Rejected: [...rejected].reverse(),
      Released: [...released].reverse(),
      Paid: [...paid].reverse(),
    };
  }, [data]);

  const columns = [
    {
      name: "Claim No",
      selector: (row: AdvanceClaim) => row.no,
      sortable: true,
      cell: (row: AdvanceClaim) => (
        <span
          className="text-blue text-decoration-underline cursor-pointer"
          onClick={() => openModal(row)}
        >
          {row.no}
        </span>
      ),
      style: { minWidth: "150px" },
    },
    {
      name: "Payment Method",
      selector: (row: AdvanceClaim) => row.paymentMethod,
      sortable: true,
      cell: (row: AdvanceClaim) => <span>{row.paymentMethod}</span>,
      style: { minWidth: "140px", whiteSpace: "nowrap" },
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
      cell: (row: AdvanceClaim) => {
        const currency = row.currencyCode || "KES";
        return (
          <span>
            {currency}{" "}
            {row.totalAmount?.toLocaleString(undefined, {
              minimumFractionDigits: 2,
            })}
          </span>
        );
      },
      style: { minWidth: "150px" },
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

  const statusTabs = [
    { key: "Open", label: "Open" },
    { key: "Pending Approval", label: "Pending Approval" },
    { key: "Rejected", label: "Rejected" },
    { key: "Released", label: "Approved" },
    { key: "Paid", label: "Paid" },
  ];

  return (
    <>
      <div className="card h-100 p-2">
        <Tabs
          activeKey={activeTab}
          onSelect={(key) => onTabChange?.(key || "Open")}
        >
          {statusTabs.map(({ key, label }) => (
            <Tab
              key={key}
              eventKey={key}
              title={`${label} (${entriesByStatus[key].length})`}
            >
              <div className="pt-3">
                <SkeletonDataTable
                  columns={columns}
                  data={loading ? [] : entriesByStatus[key]}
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
