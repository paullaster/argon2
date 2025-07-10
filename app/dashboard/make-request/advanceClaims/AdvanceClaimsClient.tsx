"use client";

import dynamic from "next/dynamic";
import { ToastContainer } from "react-toastify";
import { useSession } from "next-auth/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getResource } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import SummaryCards from "@/app/components/cards/SummaryCards";
import { decodeValue, formatNumber } from "@/app/utils/helpers";
import {
  BadgeCheck,
  ClipboardList,
  FileClock,
  Layers,
  Wallet,
} from "lucide-react";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";
import { AdvanceClaim } from "@/app/types/advanceClaim";
import CustomModal from "@/app/components/modals/CustomModal";
import AdvanceClaimForm from "@/app/components/advances/forms/AdvanceClaimForm";
import { useRouter } from "next/navigation";

const AdvanceClaimsTable = dynamic(
  () => import("@/app/components/advances/AdvanceClaimsTable"),
  { ssr: false }
);

export default function AdvanceClaimsClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [claims, setClaims] = useState<AdvanceClaim[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeStatusTab, setActiveStatusTab] = useState("Open");
  const [showModal, setShowModal] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);
  const { setBreadcrumb } = useBreadcrumb();

  const userType = session?.user?.profile?.type?.toLowerCase?.();
  const isVisitor = userType === "visitor";

  useEffect(() => {
    if (status === "authenticated" && isVisitor) {
      router.replace("/dashboard");
    }
  }, [status, isVisitor, router]);

  const fetchClaims = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getResource("advanceClaims", {
        params: {
          $filter: `employeeNo eq '${session?.user?.profile?.no}'`,
        },
      });
      if (res.error) throw new Error(res.error.message);
      setClaims(res.value);
    } catch (error: any) {
      Swal.fire("Error fetching advance claims", error.message, "error");
    } finally {
      setLoading(false);
    }
  }, [session?.user?.profile?.no]);

  useEffect(() => {
    if (!isVisitor) {
      fetchClaims();
    }
  }, [fetchClaims, isVisitor]);

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", path: "/dashboard" },
      { label: "Make Request", path: "/dashboard/make-request" },
      {
        label: "Advance Claim Requests",
        path: "/dashboard/make-request/advanceClaims",
      },
    ]);
  }, [setBreadcrumb]);

  const openCount = useMemo(
    () => claims.filter((c) => c.status === "Open").length,
    [claims]
  );
  const pendingCount = useMemo(
    () =>
      claims.filter((c) => decodeValue(c.status) === "Pending Approval").length,
    [claims]
  );
  const approvedCount = useMemo(
    () => claims.filter((c) => c.status === "Released").length,
    [claims]
  );
  const totalCount = useMemo(() => claims.length, [claims]);

  const scrollToTable = (tab: string) => {
    setActiveStatusTab(tab);
    setTimeout(() => {
      tableRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const cards = useMemo(
    () => [
      {
        title: "Open Claims",
        value: `${formatNumber(openCount)} Open`,
        description: "Open advance claims",
        icon: <FileClock size={28} />,
        bgColorClass: "bg-light-info",
        textColorClass: "text-info",
        onClick: () => scrollToTable("Open"),
      },
      {
        title: "Pending Claims",
        value: `${formatNumber(pendingCount)} Pending`,
        description: "Pending advance claims",
        icon: <ClipboardList size={28} />,
        bgColorClass: "bg-light-success",
        textColorClass: "text-success",
        onClick: () => scrollToTable("Pending Approval"),
      },
      {
        title: "Approved Claims",
        value: `${formatNumber(approvedCount)} Approved`,
        description: "Approved advance claims",
        icon: <BadgeCheck size={28} />,
        bgColorClass: "bg-light-warning",
        textColorClass: "text-danger",
        onClick: () => scrollToTable("Released"),
      },
      {
        title: "Total Claims",
        value: `${formatNumber(totalCount)} Total`,
        description: "All advance claims",
        icon: <Layers size={28} />,
        bgColorClass: "bg-light-info",
        textColorClass: "text-secondary",
        onClick: () => scrollToTable("Open"),
      },
    ],
    [openCount, pendingCount, approvedCount, totalCount]
  );

  if (status === "loading" || isVisitor) return null;

  return (
    <div className="page-content dashboard-container p-3">
      <ToastContainer position="top-right" autoClose={5000} />
      <div className="row gx-1 mb-1">
        <div className="col-12">
          <SummaryCards
            cards={cards}
            layout="horizontal"
            currentPlacement="top"
            actionButton={
              <button
                className="btn bg-danger text-white btn-md"
                onClick={() => setShowModal(true)}
              >
                <i className="fa fa-plus me-1" />
                Create Expense
              </button>
            }
          />
        </div>
      </div>

      <div ref={tableRef}>
        <AdvanceClaimsTable
          data={claims}
          loading={loading}
          activeTab={activeStatusTab}
          refetch={fetchClaims}
          onTabChange={(tab) => setActiveStatusTab(tab)}
        />
      </div>

      <CustomModal
        show={showModal}
        onClose={() => setShowModal(false)}
        title="Create Expense"
        size="xl"
        titleIcon={<Wallet size={18} className="text-white" />}
      >
        <AdvanceClaimForm
          refetch={fetchClaims}
          onSuccess={() => setShowModal(false)}
          onClose={() => setShowModal(false)}
        />
      </CustomModal>
    </div>
  );
}
