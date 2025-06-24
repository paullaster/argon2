"use client";

import dynamic from "next/dynamic";
import { ToastContainer } from "react-toastify";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ApprovalEntry } from "@/app/types/approvalEntry";
import { getResource } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import SummaryCards from "@/app/components/cards/SummaryCards";
import { decodeValue, formatNumber } from "@/app/utils/helpers";
import { BadgeCheck, CircleXIcon, FileClock, Layers } from "lucide-react";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";

const ApprovalDataTableTable = dynamic(
  () => import("../../components/approvals/ApprovalTable"),
  { ssr: false }
);

export default function ApprovalsClient() {
  const { data: employee } = useSession();
  const [approvalEntries, setApprovalEntries] = useState<ApprovalEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const { setBreadcrumb } = useBreadcrumb();
  const [statusFilter, setStatusFilter] = useState("Open");

  const fetchApprovalEntries = useCallback(async () => {
    try {
      setLoading(true);

      const res = await getResource("approvalEntries", {
        params: {
          $filter: `approverID eq '${employee?.user?.profile?.no}' and status ne 'Canceled'`,
        },
      });

      if (res.error) {
        throw new Error(res.error.message);
      }

      setApprovalEntries(res.value);
    } catch (error: any) {
      Swal.fire("Error fetching approval entries", error.message, "error");
    } finally {
      setLoading(false);
    }
  }, [employee?.user?.profile?.no]);

  useEffect(() => {
    fetchApprovalEntries();
  }, [fetchApprovalEntries]);

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", path: "/dashboard" },
      { label: "Approval Requests", path: "/dashboard/approvals" },
    ]);
  }, [setBreadcrumb]);

  const openRequestsCounts = useMemo(() => {
    return approvalEntries.filter((request) => request.status === "Open")
      .length;
  }, [approvalEntries]);

  const approvedRequestsCounts = useMemo(() => {
    return approvalEntries.filter(
      (request) => decodeValue(request.status) === "Approved"
    ).length;
  }, [approvalEntries]);

  const rejectedRequestsCounts = useMemo(() => {
    return approvalEntries.filter((request) => request.status === "Rejected")
      .length;
  }, [approvalEntries]);

  const totalRequestsCounts = useMemo(() => {
    return approvalEntries.length;
  }, [approvalEntries]);

  const cards = useMemo(() => {
    return [
      {
        title: "Open Requests",
        value: `${formatNumber(openRequestsCounts)} Open`,
        description: "Open Requests",
        icon: <FileClock size={28} />,
        bgColorClass: "bg-light-info",
        textColorClass: "text-info",
        onClick: () => setStatusFilter("Open"),
      },
      {
        title: "Approved Requests",
        value: `${formatNumber(approvedRequestsCounts)} Approved`,
        description: "Approved Requests",
        icon: <BadgeCheck size={28} />,
        bgColorClass: "bg-light-success",
        textColorClass: "text-success",
        onClick: () => setStatusFilter("Approved"),
      },
      {
        title: "Rejected Requests",
        value: `${formatNumber(rejectedRequestsCounts)} Rejected`,
        description: "Rejected Requests",
        icon: <CircleXIcon size={28} />,
        bgColorClass: "bg-light-warning",
        textColorClass: "text-danger",
        onClick: () => setStatusFilter("Rejected"),
      },
      {
        title: "Total Requests",
        value: `${formatNumber(totalRequestsCounts)} Total`,
        description: "Total Requests",
        icon: <Layers size={28} />,
        bgColorClass: "bg-light-info",
        textColorClass: "text-secondary",
        onClick: () => setStatusFilter("all"),
      },
    ];
  }, [
    approvedRequestsCounts,
    openRequestsCounts,
    rejectedRequestsCounts,
    totalRequestsCounts,
  ]);

  const filteredData = useMemo(() => {
    return approvalEntries.filter(
      (entry) => statusFilter === "all" || entry.status === statusFilter
    );
  }, [approvalEntries, statusFilter]);

  return (
    <div className="page-content dashboard-container p-3">
      <ToastContainer position="top-right" autoClose={5000} />
      <div className="row gx-1 mb-1">
        <div className="col-12">
          <SummaryCards
            cards={cards}
            layout="horizontal"
            currentPlacement="top"
          />
        </div>
      </div>

      <ApprovalDataTableTable
        data={filteredData}
        loading={loading}
        onRefresh={fetchApprovalEntries}
      />
    </div>
  );
}
