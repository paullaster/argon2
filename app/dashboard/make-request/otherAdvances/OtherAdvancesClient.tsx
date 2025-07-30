"use client";

import { useCallback, useEffect, useState } from "react";
import { useBreadcrumb } from "../../../context/BreadcrumbContext";
import SummaryCards from "../../../components/cards/SummaryCards";
import dynamic from "next/dynamic";
import OperationalAdvanceForm from "../../../components/advances/forms/OperationalAdvanceForm";
import CustomModal from "../../../components/modals/CustomModal";
import {
  FileClock,
  ClipboardList,
  BadgeCheck,
  Layers3,
  Wallet,
} from "lucide-react";
import { FormData } from "../../../types/advance";
import { useMySetups } from "../../../context/SetupContext";
import { useAdvance } from "../../../context/AdvanceContext";
import AdvanceSettlement from "../../../components/advances/forms/AdvanceSettlement";
import { usePageLoader } from "../../../context/PageLoaderContext";
import { useSearchParams } from "next/navigation";
import { findObjectFromArray } from "../../../utils/helpers";
import { useSession } from "next-auth/react";
import { codeUnit } from "@/app/lib/api/http";

const ReusableSalaryAdvanceTabs = dynamic(
  () => import("../../../components/tables/ReusableSalaryAdvanceTabs"),
  { ssr: false }
);

type Placement = "right" | "top" | "bottom" | "left";

export default function OtherAdvancesClient() {
  const [placement, setPlacement] = useState<Placement>("top");
  const [showModal, setShowModal] = useState(false);
  const [activeStatusTab, setActiveStatusTab] = useState<string>("open");

  const { data: session } = useSession();

  // Context hooks
  const { setBreadcrumb } = useBreadcrumb();
  const { fetchSetups, OC, DEPARTMENTS, PROJECT } = useMySetups();
  const {
    advanceData,
    formData,
    actions,
    advanceCounts,
    showAdvannceSettlementForm,
    showAdvanceAccountedLineDetailsModal,
    advanceTypes,
  } = useAdvance();
  const {
    dispatcher,
    handleFetchingSetup,
    fetchLineSetup,
    fetchImprestsPendingSettlement,
    fetchAdvances,
    fetchAdvanceLines,
    triggerImprestModal,
  } = actions;


  const DEFAULT_FORM_DATA = {
    imprestType: "",
    Purpose: "",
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
    operationCenter:
      session?.user?.profile?.[
      `shortcutDimension${OC?.[0]?.["globalDimensionNo"]}Code`
      ],
    costCenter:
      session?.user?.profile?.[
      `shortcutDimension${DEPARTMENTS?.[0]?.["globalDimensionNo"]}Code`
      ],
    project:
      session?.user?.profile?.[
      `shortcutDimension${PROJECT?.[0]?.["globalDimensionNo"]}Code`
      ],
    [`shortcutDimension${OC?.[0]?.["globalDimensionNo"]}Code`]:
      session?.user?.profile?.[
      `shortcutDimension${OC?.[0]?.["globalDimensionNo"]}Code`
      ],
    [`shortcutDimension${DEPARTMENTS?.[0]?.["globalDimensionNo"]}Code`]:
      session?.user?.profile?.[
      `shortcutDimension${DEPARTMENTS?.[0]?.["globalDimensionNo"]}Code`
      ],
    [`shortcutDimension${PROJECT?.[0]?.["globalDimensionNo"]}Code`]:
      session?.user?.profile?.[
      `shortcutDimension${PROJECT?.[0]?.["globalDimensionNo"]}Code`
      ],
  };

  const { actions: loaderActions, loading } = usePageLoader();
  const { dispatcher: loaderDispatcher } = loaderActions;
  const searchParams = useSearchParams();
  const advanceNo = searchParams?.get("advanceNo");
  const cards = [
    {
      title: "Open",
      value: `${advanceCounts?.open} Open`,
      description: "Open Advances",
      icon: <FileClock size={28} />,
      bgColorClass: "bg-light-info",
      textColorClass: "text-info",
      onClick: () => setActiveStatusTab("open"),
    },
    {
      title: "Approvals",
      value: `${advanceCounts?.pending} Pending`,
      description: "Pending Approval",
      icon: <ClipboardList size={28} />,
      bgColorClass: "bg-light-warning",
      textColorClass: "text-warning",
      onClick: () => setActiveStatusTab("pending"),
    },
    {
      title: "Approved",
      value: `${advanceCounts?.released} Approved`,
      description: "Released Advances",
      icon: <BadgeCheck size={28} />,
      bgColorClass: "bg-light-success",
      textColorClass: "text-success",
      onClick: () => setActiveStatusTab("released"),
    },
    {
      title: "Total",
      value: `${advanceCounts?.total} Total`,
      description: "Total Requests",
      icon: <Layers3 size={28} />,
      bgColorClass: "bg-light-warning",
      textColorClass: "text-secondary",
      onClick: () => setActiveStatusTab("open"),
    },
  ];

  // Handlers
  const resetAdvanceState = useCallback(() => {
    setShowModal(false);

    // Clear advanceNo from URL without page refresh
    if (typeof window !== 'undefined' && window.location.search.includes('advanceNo')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('advanceNo');
      window.history.replaceState({}, '', url.toString());
    }

    dispatcher({ type: "OPEN_EXISTING_ADVANCE", payload: DEFAULT_FORM_DATA });
    dispatcher({
      type: "ADVANCE_CREATION_STATUSES",
      payload: { isNew: false, isEditing: false, setForView: false },
    });
    dispatcher({
      type: "SET_EXISTING_ADVANCE_LINES",
      payload: []
    })
  }, [dispatcher]);

  const handleSetSelectedRow = useCallback(
    async (advance: FormData | null = null, ...args: any) => {
      loaderDispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: true, message: "" },
      });

      if (advance) {
        await handleFetchingSetup();
        await fetchLineSetup();

        dispatcher({
          type: "OPEN_EXISTING_ADVANCE",
          payload: advance,
        });

        dispatcher({
          type: "ADVANCE_CREATION_STATUSES",
          payload: {
            isNew: false,
            isEditing: ['Draft', 'Rejected'].includes(advance.imprestStatus),
            setForView: true,
          },
        });

        if (args.length && args[0].length) {
          const flatArgs = args.flat(Infinity)
          switch (flatArgs[0]) {
            case 'isSettlement': {
              dispatcher({ type: "SET_SETTLEMENT_MODAL", payload: true });
              await fetchAdvanceLines(advance?.no, true);
              break;
            };
            case 're-open-rejected-settlement':
            case 're-open-rejected-imprest-document':
              {
                await codeUnit("CashManagementReopenDocument", {
                  data: {
                    docNo: advance?.no
                  }
                });
                await fetchAdvances();
                break;
              }
            default: {
              setShowModal(true);
            }
          }
        } else {
          setShowModal(true);
        }
      } else {
        resetAdvanceState();
      }

      loaderDispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: false, message: "" },
      });
    },
    [
      formData?.no,
      loaderDispatcher,
      handleFetchingSetup,
      fetchLineSetup,
      dispatcher,
      fetchAdvanceLines,
      resetAdvanceState,
    ]
  );

  const handleChangePlacement = (newPlacement: Placement) => {
    setPlacement(newPlacement);
    localStorage.setItem("advancePlacement", newPlacement);
  };

  const handleSettlementClosing = () => {
    dispatcher({ type: "SET_SETTLEMENT_MODAL", payload: false });
    dispatcher({ type: "OPEN_EXISTING_ADVANCE", payload: DEFAULT_FORM_DATA });
    dispatcher({ type: "SET_EXISTING_ADVANCE_LINES", payload: [] });
    dispatcher({
      type: "ADVANCE_CREATION_STATUSES",
      payload: { isNew: false, isEditing: false, setForView: false },
    });
  };

  const handleClosingAdvanceAccountedLineDetailsModal = () => {
    dispatcher({
      type: "SET_ADVANCE_ACCOUNTED_LINE_DETAILS_MODAL",
      payload: false,
    });
    dispatcher({
      type: "SET_SELECTED_ADVANCE_LINE_TO_VIEW_SETTLEMENT_DETAILS",
      payload: {},
    });
    dispatcher({
      type: "SET_ACCOUNTING_LINES_FOR_SELECTED_ADVANCE_LINE_TO_VIEW_SETTLEMENT_DETAILS",
      payload: [],
    });
    dispatcher({ type: "SET_SETTLEMENT_MODAL", payload: true });
  };

  const handleNewRequestClick = async () => {
    DEFAULT_FORM_DATA['imprestType'] = searchParams.get('query');
    await triggerImprestModal(DEFAULT_FORM_DATA as unknown as FormData);
    setShowModal(true);
  };

  const handleCloseModal = async () => {
    resetAdvanceState();
    await fetchAdvances();
  };

  useEffect(() => {
    // Only run this effect if advanceNo exists and we haven't processed it yet
    if (advanceNo && !formData?.no) {
      const advance = advanceData.find((a) => a.no === advanceNo);
      if (advance) {
        handleSetSelectedRow(advance as FormData);
      }
    }
  }, [advanceNo, advanceData, formData?.no, handleSetSelectedRow]);

  useEffect(() => {
    const abortController = new AbortController();
    Promise.allSettled([fetchAdvances(), fetchSetups(["currencies", "dimensions"])]);
    return () => abortController.abort("Duplicate fetch!");
  }, [fetchAdvances, fetchSetups]);

  useEffect(() => {
    const savedPlacement = localStorage.getItem(
      "advancePlacement"
    ) as Placement | null;
    if (savedPlacement && savedPlacement !== placement) {
      setPlacement(savedPlacement);
    }
  }, [placement]);

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", path: "/dashboard" },
      { label: "Make Request", path: "/dashboard/make-request" },
      {
        label: "Advance Requests",
        path: "/dashboard/make-request/advance requests",
      },
    ]);
  }, [setBreadcrumb]);

  useEffect(() => {
    if (formData?.no) fetchAdvanceLines(formData.no);
  }, [formData?.no, fetchAdvanceLines]);

  useEffect(() => {
    fetchImprestsPendingSettlement();
  }, [fetchImprestsPendingSettlement]);

  useEffect(() => {
    const sync = async () => await handleFetchingSetup();
    sync();
  }, []);

  // Render functions
  const renderSummary = () => (
    <SummaryCards
      title="Advance Requests"
      cards={cards}
      layout="horizontal"
      currentPlacement={placement}
      onPlacementChange={handleChangePlacement}
      actionButton={
        <button
          className="btn bg-danger text-white btn-md"
          disabled={
            !!findObjectFromArray(advanceTypes, "key", "Other")?.disabled
          }
          onClick={handleNewRequestClick}
        >
          <i className="fa fa-plus me-1" />
          New Advance Request
        </button>
      }
    />
  );

  const renderTabs = () => (
    <ReusableSalaryAdvanceTabs
      key={activeStatusTab}
      initialTab={activeStatusTab}
      data={advanceData}
      loading={loading}
      refetch={fetchAdvances}
      setSelectedRowHandler={(advance: FormData, ...args: any) =>
        handleSetSelectedRow(advance, args)
      }
    />
  );

  return (
    <>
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
              <div className="col-lg-9">
                <div className="card h-100 p-2">{renderTabs()}</div>
              </div>
            </>
          )}

          {placement === "right" && (
            <>
              <div className="col-lg-9">
                <div className="card h-100 p-2">{renderTabs()}</div>
              </div>
              <div className="col-lg-3">{renderSummary()}</div>
            </>
          )}

          {(placement === "top" || placement === "bottom") && (
            <div className="col-12">
              <div className="card h-100 p-2">{renderTabs()}</div>
            </div>
          )}
        </div>

        <CustomModal
          show={showModal}
          onClose={handleCloseModal}
          title={formData?.no ? `Advance ${formData?.no}` : "Request Advance"}
          size="xxl"
          titleIcon={<Wallet size={18} className="text-white" />}
        >
          <div className="row">
            <div className="col-md-12">
              <OperationalAdvanceForm
                closeModalHandler={handleCloseModal}
                openSettlementModalFactory={handleSetSelectedRow}
              />
            </div>
          </div>
        </CustomModal>

        <CustomModal
          show={showAdvannceSettlementForm}
          onClose={handleSettlementClosing}
          title="Settle Advance"
          titleIcon={<i className="las la-wallet fs-18" />}
          size="xxl"
        >
          <AdvanceSettlement closeSettlementDialog={handleSettlementClosing} />
        </CustomModal>

        <CustomModal
          show={showAdvanceAccountedLineDetailsModal}
          onClose={handleClosingAdvanceAccountedLineDetailsModal}
          title="Acoounted Line Details"
          titleIcon={<i className="las la-wallet fs-18" />}
          size="xxl"
        >
          <AdvanceSettlement />
        </CustomModal>
      </div>
    </>
  );
}
