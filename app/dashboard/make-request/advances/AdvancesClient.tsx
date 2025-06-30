"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useBreadcrumb } from "../../../context/BreadcrumbContext";
import SummaryCards from "../../../components/cards/SummaryCards";
import dynamic from "next/dynamic";
import SalaryAdvanceForm from "../../../components/advances/forms/SalaryAdvanceForm";
import CustomModal from "../../../components/modals/CustomModal";
import {
  FileClock,
  ClipboardList,
  BadgeCheck,
  Layers3,
  Wallet,
} from "lucide-react";
import { Advance } from "../../../types/advance";
import { useSearchParams } from "next/navigation";
import { useAdvance } from "../../../context/AdvanceContext";
import { useMySetups } from "../../../context/SetupContext";
import { Tooltip } from "react-tooltip";

const ReusableSalaryAdvanceTabs = dynamic(
  () => import("../../../components/tables/ReusableSalaryAdvanceTabs"),
  { ssr: false }
);

export default function AdvancesClient() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [advanceData, setAdvanceData] = useState<Advance[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAdvance, setSelectedAdvance] = useState<Advance | null>(null);
  const { setBreadcrumb } = useBreadcrumb();
  const { advanceCounts } = useAdvance();
  const searchParams = useSearchParams();
  const defaultTab = searchParams.get("tab") || "open";
  const [activeStatusTab, setActiveStatusTab] = useState(defaultTab);
  const { payrollPeriods, fetchSetups } = useMySetups();
  const [cutoffPassed, setCutoffPassed] = useState(false);
  const tableRef = useRef<HTMLDivElement>(null);

  const userType = session?.user?.profile?.type?.toLowerCase?.();
  const isVisitor = userType === "visitor";

  useEffect(() => {
    if (status === "authenticated" && isVisitor) {
      router.replace("/dashboard");
    }
  }, [status, isVisitor, router]);

  useEffect(() => {
    const fetchAndCheckCutoff = async () => {
      await fetchSetups([{ payrollPeriods: { filters: { current: true } } }]);

      const period = payrollPeriods?.[0];
      const cutoff = period?.advanceCutOffDate;

      if (cutoff && cutoff !== "0001-01-01") {
        const now = new Date();
        const cutoffDate = new Date(cutoff);
        if (now > cutoffDate) {
          setCutoffPassed(true);
        }
      }
    };

    fetchAndCheckCutoff();
  }, [fetchSetups, payrollPeriods]);

  const fetchAdvances = useCallback(async () => {
    const employeeNo = session?.user?.profile?.no;
    if (!employeeNo) return;
    setLoading(true);

    try {
      const res = await fetch(
        `/api/bc/advances/salary/requests?employeeNo=${employeeNo}`
      );
      const json = await res.json();

      const newAdvance = json["data"]?.["value"] || [];
      console.log("Fetched data: advance client", newAdvance);

      const open = newAdvance.filter(
        (entry: Advance) => entry.status === "Open"
      );
      const pending = newAdvance.filter(
        (entry: Advance) => entry.status === "Pending Approval"
      );
      const released = newAdvance.filter(
        (entry: Advance) => entry.status === "Released"
      );

      const sorted = [
        ...open.reverse(),
        ...pending.reverse(),
        ...released.reverse(),
      ];

      setAdvanceData(sorted);

      setSelectedAdvance((prev) => {
        if (prev) {
          return sorted.find((val) => val.no === prev.no);
        }
        return prev;
      });
    } catch (err) {
      console.error("❌ Parent failed to fetch advances:", err);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const [placement, setPlacement] = useState<
    "right" | "top" | "bottom" | "left"
  >("top");
  const [showModal, setShowModal] = useState(false);

  const handleChangePlacement = (newPlacement: typeof placement) => {
    setPlacement(newPlacement);
    localStorage.setItem("advancePlacement", newPlacement);
  };

  const handleNewRequestClick = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  const cards = [
    {
      title: "Open",
      value: `${advanceCounts?.open} Open`,
      description: "Open Advances",
      icon: <FileClock size={28} />,
      bgColorClass: "bg-light-warning",
      textColorClass: "text-warning",
      onClick: () => {
        setActiveStatusTab("Open");
        setTimeout(() => {
          tableRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      },
    },
    {
      title: "Approvals",
      value: `${advanceCounts?.pending} Pending`,
      description: "Pending Approval",
      icon: <ClipboardList size={28} />,
      bgColorClass: "bg-light-success",
      textColorClass: "text-success",
      onClick: () => {
        setActiveStatusTab("pending");
        setTimeout(() => {
          tableRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      },
    },
    {
      title: "Approved",
      value: `${advanceCounts?.released} Approved`,
      description: "Released Advances",
      icon: <BadgeCheck size={28} />,
      bgColorClass: "bg-light-info",
      textColorClass: "text-info",
      onClick: () => {
        setActiveStatusTab("released");
        setTimeout(() => {
          tableRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      },
    },
    {
      title: "Total",
      value: `${advanceCounts?.total} Total`,
      description: "Total Requests",
      icon: <Layers3 size={28} />,
      bgColorClass: "bg-light-warning",
      textColorClass: "text-secondary",
      onClick: () => {
        setActiveStatusTab("open");
        setTimeout(() => {
          tableRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
      },
    },
  ];

  const handleSetSelectedRow = (advance: Advance | null = null) => {
    console.log("advance Value: ", advance);
    if (advance) {
      setSelectedAdvance(advance);
      setShowModal(true);
    } else {
      setShowModal(false);
      setSelectedAdvance(null);
    }
  };

  useEffect(() => {
    if (!isVisitor) {
      fetchAdvances();
    }
  }, [fetchAdvances, isVisitor]);

  useEffect(() => {
    const saved = localStorage.getItem("advancePlacement") as
      | typeof placement
      | null;
    if (saved && saved !== placement) {
      setPlacement(saved);
    }
  }, [placement]);

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", path: "/dashboard" },
      { label: "Make Request", path: "/dashboard/make-request" },
      {
        label: "Salary Advance",
        path: "/dashboard/make-request/advance requests",
      },
    ]);
  }, [setBreadcrumb]);

  const renderSummary = () => (
    <SummaryCards
      title="Advance Requests"
      cards={cards}
      layout="horizontal"
      currentPlacement={placement}
      onPlacementChange={handleChangePlacement}
      actionButton={
        cutoffPassed ? (
          <span
            data-tooltip-id="newAdvanceTooltip"
            data-tooltip-content="Advance cutoff date has passed. You can no longer request."
            style={{ display: "inline-block" }}
          >
            <button
              className="btn bg-danger text-white btn-md"
              disabled
              style={{ pointerEvents: "none" }}
            >
              <i className="fa fa-plus me-1" />
              New Advance Request
            </button>
          </span>
        ) : (
          <button
            className="btn bg-danger text-white btn-md"
            onClick={handleNewRequestClick}
          >
            <i className="fa fa-plus me-1" />
            New Advance Request
          </button>
        )
      }
    />
  );

  if (status === "loading" || isVisitor) return null;

  return (
    <div className="page-content dashboard-container p-3">
      {(placement === "top" || placement === "bottom") && (
        <div className="row gx-1 mb-2">
          <div className="col-12">{renderSummary()}</div>
        </div>
      )}

      <div className="row gx-1">
        {placement === "left" && (
          <>
            <div className="col-lg-3">{renderSummary()}</div>
            <div className="col-lg-9" ref={tableRef}>
              <div className="card h-100 p-2">
                <ReusableSalaryAdvanceTabs
                  key={activeStatusTab}
                  data={advanceData}
                  loading={loading}
                  initialTab={activeStatusTab}
                  refetch={fetchAdvances}
                  selectedAdvance={selectedAdvance}
                  setSelectedRowHandler={handleSetSelectedRow}
                />
              </div>
            </div>
          </>
        )}

        {placement === "right" && (
          <>
            <div className="col-lg-9" ref={tableRef}>
              <div className="card h-100 p-2">
                <ReusableSalaryAdvanceTabs
                  key={activeStatusTab}
                  data={advanceData}
                  loading={loading}
                  initialTab={activeStatusTab}
                  refetch={fetchAdvances}
                  selectedAdvance={selectedAdvance}
                  setSelectedRowHandler={handleSetSelectedRow}
                />
              </div>
            </div>
            <div className="col-lg-3">{renderSummary()}</div>
          </>
        )}

        {(placement === "top" || placement === "bottom") && (
          <div className="col-12" ref={tableRef}>
            <div className="card h-100 p-2">
              <ReusableSalaryAdvanceTabs
                key={activeStatusTab}
                data={advanceData}
                loading={loading}
                initialTab={activeStatusTab}
                refetch={fetchAdvances}
                selectedAdvance={selectedAdvance}
                setSelectedRowHandler={handleSetSelectedRow}
              />
            </div>
          </div>
        )}
      </div>

      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title="Request Salary Advance"
        size="xxl"
        titleIcon={<Wallet size={18} className="text-white" />}
      >
        <SalaryAdvanceForm
          onSuccess={(status, shouldClose) => {
            const statusToTab: Record<string, string> = {
              Open: "open",
              "Pending Approval": "pending",
              Released: "released",
            };

            if (status && statusToTab[status]) {
              setActiveStatusTab(statusToTab[status]);
            }

            fetchAdvances();

            if (shouldClose) {
              setShowModal(false);
              setSelectedAdvance(null);
            }
          }}
          advance={selectedAdvance}
          setSelectedRowHandler={handleSetSelectedRow}
        />
      </CustomModal>
      <Tooltip id="newAdvanceTooltip" place="top" />
    </div>
  );
}
