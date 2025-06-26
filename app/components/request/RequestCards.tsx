"use client";

import { Wallet, Eye, PlusCircle, ChevronDown, Receipt } from "lucide-react";
import { useCallback, useEffect, useState, startTransition } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import "../dashboard/cards/Cards.css";
import "./RequestCards.css";
import { useSession } from "next-auth/react";
import CustomModal from "../modals/CustomModal";
import SalaryAdvanceForm from "../advances/forms/SalaryAdvanceForm";
import OperationalAdvanceForm from "../advances/forms/OperationalAdvanceForm";
import RequisitionForm from "../requisitions/forms/RequisitionForm";
import AdvanceSettlementForm from "../advances/forms/AdvanceSettlement";
import AdvanceClaimForm from "../advances/forms/AdvanceClaimForm";
import { usePageLoader } from "../../context/PageLoaderContext";
import { useRouter } from "next/navigation";
import { useAdvance } from "../../context/AdvanceContext";
import { AdvanceType } from "../../types/advance";
import { useSidebarContext } from "../../context/SidebarContext";
import "../../dashboard/DashboardClient.css";
import { useMySetups } from "@/app/context/SetupContext";
import { FormData } from "../../types/advance";
import { getResource } from "@/app/lib/api/http";

type AdvanceTypeKey = "Salary" | "Other" | null;
type RequestType =
  | "Advance"
  | "Expense"
  | "Requisition"
  | "ExpenseClaim"
  | null;

export default function RequestCards() {
  const router = useRouter();
  const [showViewDropdown, setShowViewDropdown] = useState(false);
  const [showNewDropdown, setShowNewDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [metrics, setMetrics] = useState<{
    pending: number;
    released: number;
  } | null>(null);
  const [expenseMetrics, setExpenseMetrics] = useState<{
    pending: number;
    approved: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExpenseLoading, setIsExpenseLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [advanceType, setAdvanceType] = useState<AdvanceTypeKey>(null);
  const [requestType, setRequestType] = useState<RequestType>(null);
  const { data: session } = useSession();
  const { actions: loaderActions } = usePageLoader();
  const { dispatcher: dispatchLoader } = loaderActions;
  const { advanceTypes, actions } = useAdvance();
  const [isUltraWideScreen, setIsUltraWideScreen] = useState(false);
  const [showAdvanceCounts, setShowAdvanceCounts] = useState(false);
  const [showExpenseCounts, setShowExpenseCounts] = useState(false);
  const { OC, DEPARTMENTS, PROJECT } = useMySetups();

  const DEFAULT_FORM_DATA = {
    imprestType: "",
    Purpose: "",
    amountToPayHeader: null,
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

  const {
    dispatcher,
    handleFetchingSetup,
    fetchAdvances: otherAdvances,
    triggerImprestModal,
  } = actions;
  const { isCollapsed } = useSidebarContext();

  // Helper function to get unique advance types
  const getUniqueAdvanceTypes = (types: AdvanceType[]) => {
    const seen = new Set();
    return types.filter((type) => {
      const key = `${type.key}-${type.title}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  };

  const handleNavigate = (e: React.MouseEvent, href: string) => {
    e.stopPropagation();
    dispatchLoader({
      type: "PATCH_LOADING_STATE",
      payload: {
        loading: true,
        message: "",
      },
    });
    requestAnimationFrame(() => {
      startTransition(
        () => (
          router.push(href),
          dispatchLoader({
            type: "PATCH_LOADING_STATE",
            payload: {
              loading: false,
              message: "",
            },
          })
        )
      );
    });
  };

  const handleOpenModal = (type: RequestType) => {
    setRequestType(type);
    setShowModal(true);
  };

  const handleSetAdvanceType = async (event: React.MouseEvent) => {
    event.stopPropagation();
    const dataType = event.currentTarget.getAttribute(
      "datatype"
    ) as AdvanceTypeKey;
    switch (dataType) {
      case "Salary": {
        setAdvanceType(dataType);
        setShowNewDropdown(false);
        handleOpenModal("Advance");
        break;
      }
      case "Other": {
        await triggerImprestModal(DEFAULT_FORM_DATA as unknown as FormData);
        setAdvanceType(dataType);
        setShowNewDropdown(false);
        handleOpenModal("Advance");
        break;
      }
    }
  };

  const handleCloseModal = (modal = "") => (
    setShowModal(false),
    dispatcher({
      type: "ADVANCE_CREATION_STATUSES",
      payload: { isNew: false, isEditing: false, setForView: false },
    }),
    dispatcher({
      type: "SET_EXISTING_ADVANCE_LINES",
      payload: [],
    }),
    dispatcher({
      type: "OPEN_EXISTING_ADVANCE",
      payload: {
        imprestType: "",
        Purpose: "",
        amountToPayHeader: null,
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
        operationCenter: "",
        costCenter: "",
        project: "",
      },
    }),
    (async () => {
      if (modal === "other") {
        await otherAdvances();
      } else if (modal === "expense") {
        await fetchClaims();
      }
    })()
  );

  const fetchAdvances = useCallback(async () => {
    if (!session?.user?.profile?.no) return;
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/bc/advances/salary/requests?employeeNo=${session.user.profile.no}`
      );
      const json = await res.json();

      const data = json?.data?.value || [];

      const pending = data.filter(
        (a: any) => a.status === "Pending Approval"
      ).length;
      const released = data.filter((a: any) => a.status === "Released").length;

      setMetrics({ pending, released });
    } catch (err) {
      console.error("❌ Failed to fetch advances:", err);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.profile?.no]);

  const fetchClaims = useCallback(async () => {
    if (!session?.user?.profile?.no) return;
    setIsExpenseLoading(true);
    try {
      const res = await getResource("advanceClaims", {
        params: {
          $filter: `employeeNo eq '${session?.user?.profile?.no}'`,
        },
      });

      if (res.error) throw new Error(res.error.message);

      const data = res.value || [];
      const pending = data.filter(
        (claim: any) => claim.status?.toLowerCase() === "pending approval"
      ).length;
      const approved = data.filter(
        (claim: any) =>
          claim.status?.toLowerCase() === "approved" ||
          claim.status?.toLowerCase() === "released"
      ).length;

      setExpenseMetrics({ pending, approved });
    } catch (error: any) {
      console.error("❌ Failed to fetch expense claims:", error);
    } finally {
      setIsExpenseLoading(false);
    }
  }, [session?.user?.profile?.no]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest(".dropdown")) {
        setShowViewDropdown(false);
        setShowNewDropdown(false);
        setShowExpenseViewDropdown(false);
        setShowExpenseNewDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    router.prefetch("/dashboard/make-request/advances");
    router.prefetch("/dashboard/make-request/travel");
    router.prefetch("/dashboard/make-request/advanceClaims");
  }, [router]);

  useEffect(() => {
    if (activeIndex === 0 && !metrics && !isLoading) {
      fetchAdvances();
    }
  }, [activeIndex, metrics, isLoading, fetchAdvances]);

  useEffect(() => {
    if (activeIndex === 3 && !expenseMetrics && !isExpenseLoading) {
      fetchClaims();
    }
  }, [activeIndex, expenseMetrics, isExpenseLoading, fetchClaims]);

  useEffect(() => {
    const checkWidth = () => {
      setIsUltraWideScreen(window.innerWidth >= 2560);
    };

    checkWidth();
    window.addEventListener("resize", checkWidth);
    return () => window.removeEventListener("resize", checkWidth);
  }, []);

  useEffect(() => {
    const sync = async () => await handleFetchingSetup();
    sync();
  }, []);

  return (
    <>
      <div
        className={`row g-3 ${
          isUltraWideScreen
            ? "row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4"
            : isCollapsed
            ? "row-cols-1 row-cols-md-2 row-cols-lg-4"
            : "row-cols-1 row-cols-md-2 row-cols-lg-3"
        }`}
      >
        {/* Advances Card */}
        <div className="col">
          <div
            className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative ${
              activeIndex === 0 ? "active" : ""
            }`}
            onClick={(e) => {
              const target = e.target as HTMLElement;
              if (
                !target.closest("a") &&
                !target.closest("button") &&
                !target.closest(".dropdown-menu")
              ) {
                const newIndex = activeIndex === 0 ? null : 0;
                setActiveIndex(newIndex);
                setShowAdvanceCounts(newIndex === 0);
              }
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
              <div className="mb-2">
                <Wallet className="text-primary card-icon" size={28} />
                <h6 className="mt-2 fw-semibold small text-uppercase">
                  Advances
                </h6>
              </div>
              <div className="row g-2 mb-2 w-100">
                <div className="col-6">
                  <div className="p-2 bg-light-primary rounded">
                    <h6 className="mb-0 small">Pending</h6>
                    <h5 className="text-primary">
                      {isLoading ? (
                        <Skeleton width={30} />
                      ) : showAdvanceCounts ? (
                        metrics?.pending ?? "--"
                      ) : (
                        <button
                          type="button"
                          className="btn btn-link p-0 border-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAdvanceCounts(true);
                            fetchAdvances();
                          }}
                        >
                          <Eye size={18} />
                        </button>
                      )}
                    </h5>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-2 bg-light-success rounded">
                    <h6 className="mb-0 small">Approved</h6>
                    <h5 className="text-primary">
                      {isLoading ? (
                        <Skeleton width={30} />
                      ) : showAdvanceCounts ? (
                        metrics?.released ?? "--"
                      ) : (
                        <button
                          type="button"
                          className="btn btn-link p-0 border-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowAdvanceCounts(true);
                            fetchAdvances();
                          }}
                        >
                          <Eye size={18} />
                        </button>
                      )}
                    </h5>
                  </div>
                </div>
              </div>
            </div>

            <div className="card-footer border-0 bg-transparent d-flex justify-content-center gap-3 pb-3 pt-0 position-relative">
              <div className="dropdown position-static">
                <button
                  className="btn btn-sm btn-outline-info d-flex align-items-center gap-1 dropdown-toggle"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowViewDropdown(!showViewDropdown);
                    setShowNewDropdown(false);
                  }}
                >
                  <Eye size={16} /> View <ChevronDown size={14} />
                </button>
                {showViewDropdown && (
                  <div
                    className="dropdown-menu show shadow-lg border"
                    style={{
                      position: "fixed",
                      top: "auto",
                      bottom: "60px",
                      left: "auto",
                      right: "auto",
                      zIndex: 9999,
                      minWidth: "150px",
                      backgroundColor: "white",
                      borderRadius: "0.375rem",
                    }}
                  >
                    {getUniqueAdvanceTypes(advanceTypes).map((type, index) => {
                      return (
                        <button
                          key={`view-${type.key}-${index}`}
                          className="dropdown-item"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowViewDropdown(false);
                            handleNavigate(
                              e,
                              `/dashboard/make-request/${type.route}`
                            );
                          }}
                        >
                          {type.title}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="dropdown position-static">
                <button
                  className="btn btn-sm btn-outline-success d-flex align-items-center gap-1 dropdown-toggle"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowNewDropdown(!showNewDropdown);
                    setShowViewDropdown(false);
                  }}
                >
                  <PlusCircle size={16} /> New <ChevronDown size={14} />
                </button>
                {showNewDropdown && (
                  <div
                    className="dropdown-menu show shadow-lg border"
                    style={{
                      position: "fixed",
                      top: "auto",
                      bottom: "60px",
                      left: "auto",
                      right: "auto",
                      zIndex: 9999,
                      minWidth: "150px",
                      backgroundColor: "white",
                      borderRadius: "0.375rem",
                    }}
                  >
                    {getUniqueAdvanceTypes(advanceTypes).map(
                      (advance: AdvanceType, index: number) => {
                        return (
                          <button
                            className="dropdown-item"
                            key={`new-${advance.key}-${index}`}
                            datatype={advance.key}
                            onClick={handleSetAdvanceType}
                            disabled={advance.disabled}
                          >
                            {advance.title}
                          </button>
                        );
                      }
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Travel Requests Card */}
        <div className="col">
          <div
            className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative ${
              activeIndex === 1 ? "active" : ""
            }`}
            onClick={(e) => {
              const target = e.target as HTMLElement;
              if (
                !target.closest("a") &&
                !target.closest("button") &&
                !target.closest(".dropdown-menu")
              ) {
                setActiveIndex(activeIndex === 1 ? null : 1);
              }
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
              <Wallet className="text-primary card-icon" size={28} />
              <h6 className="mt-2 fw-semibold small text-uppercase">
                Travel Requests
              </h6>
            </div>
            <div className="card-footer border-0 bg-transparent d-flex justify-content-center gap-3 pb-3 pt-0">
              <button
                className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                onClick={(e) =>
                  handleNavigate(e, "/dashboard/make-request/travel")
                }
              >
                <Eye size={16} /> View
              </button>
            </div>
          </div>
        </div>

        {/* Requisitions Card */}
        <div className="col">
          <div className="card request-hover-card h-100 text-center d-flex flex-column p-2 bg-light-secondary">
            <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
              <Wallet className="text-primary card-icon" size={28} />
              <h6 className="mt-2 fw-semibold small text-uppercase">
                Requisitions
              </h6>
            </div>
            <div className="card-footer border-0 bg-transparent text-muted d-flex align-items-center justify-content-center gap-3">
              <button
                className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                onClick={() => handleOpenModal("Requisition")}
              >
                <PlusCircle size={16} /> New
              </button>
              <button
                className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                onClick={(e) =>
                  handleNavigate(e, "/dashboard/make-request/requisitions")
                }
              >
                <Eye size={16} /> View
              </button>
            </div>
          </div>
        </div>

        {/* Record Expenses Card - Now Active */}
        <div className="col">
          <div
            className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative ${
              activeIndex === 3 ? "active" : ""
            }`}
            onClick={(e) => {
              const target = e.target as HTMLElement;
              if (
                !target.closest("a") &&
                !target.closest("button") &&
                !target.closest(".dropdown-menu")
              ) {
                const newIndex = activeIndex === 3 ? null : 3;
                setActiveIndex(newIndex);
                setShowExpenseCounts(newIndex === 3);
              }
            }}
            style={{ cursor: "pointer" }}
          >
            <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
              <div className="mb-2">
                <Receipt className="text-primary card-icon" size={28} />
                <h6 className="mt-2 fw-semibold small text-uppercase">
                  Record Expenses
                </h6>
              </div>
              <div className="row g-2 mb-2 w-100">
                <div className="col-6">
                  <div className="p-2 bg-light-primary rounded">
                    <h6 className="mb-0 small">Pending</h6>
                    <h5 className="text-primary">
                      {isExpenseLoading ? (
                        <Skeleton width={30} />
                      ) : showExpenseCounts ? (
                        expenseMetrics?.pending ?? "--"
                      ) : (
                        <button
                          type="button"
                          className="btn btn-link p-0 border-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowExpenseCounts(true);
                            fetchClaims();
                          }}
                        >
                          <Eye size={18} />
                        </button>
                      )}
                    </h5>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-2 bg-light-success rounded">
                    <h6 className="mb-0 small">Approved</h6>
                    <h5 className="text-primary">
                      {isExpenseLoading ? (
                        <Skeleton width={30} />
                      ) : showExpenseCounts ? (
                        expenseMetrics?.approved ?? "--"
                      ) : (
                        <button
                          type="button"
                          className="btn btn-link p-0 border-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowExpenseCounts(true);
                            fetchClaims();
                          }}
                        >
                          <Eye size={18} />
                        </button>
                      )}
                    </h5>
                  </div>
                </div>
              </div>
            </div>

            <div className="card-footer border-0 bg-transparent d-flex justify-content-center gap-3 pb-3 pt-0">
              <button
                className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNavigate(e, "/dashboard/make-request/advanceClaims");
                }}
              >
                <Eye size={16} /> View
              </button>
              <button
                className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenModal("ExpenseClaim");
                }}
              >
                <PlusCircle size={16} /> New
              </button>
            </div>
          </div>
        </div>
      </div>

      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title={
          requestType === "ExpenseClaim"
            ? "New Expense Claim"
            : requestType === "Expense"
            ? "Record Expense"
            : requestType === "Requisition"
            ? "New Requisition"
            : `Request Advance`
        }
        size="xxl"
        titleIcon={<PlusCircle size={18} className="text-white" />}
      >
        <div className="row">
          {requestType === "Advance" && advanceType === "Salary" && (
            <>
              <SalaryAdvanceForm
                onSuccess={(status) => {
                  const statusToTab: Record<string, string> = {
                    Open: "open",
                    "Pending Approval": "pending",
                    Released: "released",
                  };
                  if (status && statusToTab[status]) {
                    // Note: RequestCards doesn't have activeStatusTab state,
                    // but we can still handle the success callback
                    console.log(`Advance created with status: ${status}`);
                  }
                  fetchAdvances();
                  setShowModal(false);
                }}
                advance={null} // RequestCards is only for creating new advances, not editing
                setSelectedRowHandler={(advance) => {
                  // Handle row selection if needed
                  console.log("Selected advance:", advance);
                  if (!advance) {
                    setShowModal(false);
                  }
                }}
              />
            </>
          )}
          {requestType === "Advance" && advanceType === "Other" && (
            <div className="col-md-12">
              <OperationalAdvanceForm
                closeModalHandler={() => handleCloseModal("other")}
              />
            </div>
          )}
          {requestType === "Expense" && (
            <div className="col-md-12">
              <AdvanceSettlementForm />
            </div>
          )}
          {requestType === "ExpenseClaim" && (
            <div className="col-md-12">
              <AdvanceClaimForm
                refetch={fetchClaims}
                onSuccess={() => handleCloseModal("expense")}
              />
            </div>
          )}
          {requestType === "Requisition" && (
            <div className="col-md-12">
              <RequisitionForm onClose={handleCloseModal} />
            </div>
          )}
        </div>
      </CustomModal>
    </>
  );
}
