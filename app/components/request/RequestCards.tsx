"use client";

import { Wallet, Eye, PlusCircle, ChevronDown } from "lucide-react";
import {
  useCallback,
  useEffect,
  useState,
  startTransition,
  useRef,
} from "react";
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

const captions = {
  Other: "",
};

export default function RequestCards() {
  const router = useRouter();
  const [showViewDropdown, setShowViewDropdown] = useState(false);
  const [showNewDropdown, setShowNewDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [metrics, setMetrics] = useState<{
    pending: number;
    released: number;
  } | null>(null);
  const [claimMetrics, setClaimMetrics] = useState<{
    pending: number;
    released: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isClaimLoading, setIsClaimLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [advanceType, setAdvanceType] = useState<AdvanceTypeKey>(null);
  const [requestType, setRequestType] = useState<RequestType>(null);
  const [showAdvanceCounts, setShowAdvanceCounts] = useState(false);
  const [showClaimCounts, setShowClaimCounts] = useState(false);

  // Refs for dropdown management
  const viewDropdownRef = useRef<HTMLDivElement>(null);
  const newDropdownRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const { data: session } = useSession();
  const { actions: loaderActions } = usePageLoader();
  const { dispatcher: dispatchLoader } = loaderActions;
  const { advanceTypes, actions } = useAdvance();
  const [isUltraWideScreen, setIsUltraWideScreen] = useState(false);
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

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      // Close view dropdown if clicking outside
      if (
        viewDropdownRef.current &&
        !viewDropdownRef.current.contains(target)
      ) {
        setShowViewDropdown(false);
      }

      // Close new dropdown if clicking outside
      if (newDropdownRef.current && !newDropdownRef.current.contains(target)) {
        setShowNewDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close dropdowns when component unmounts or state changes
  useEffect(() => {
    return () => {
      setShowViewDropdown(false);
      setShowNewDropdown(false);
    };
  }, []);

  const handleNavigate = (e: React.MouseEvent, href: string) => {
    e.stopPropagation();
    setShowViewDropdown(false);
    setShowNewDropdown(false);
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
    setShowViewDropdown(false);
    setShowNewDropdown(false);
  };

  const handleSetAdvanceType = async (event: React.MouseEvent) => {
    event.stopPropagation();
    const dataTypeMeta = event.currentTarget.getAttribute("datatype");
    const dataTypeParts = dataTypeMeta?.split(":") || [];
    const dataType = dataTypeParts[0] as AdvanceTypeKey;
    const query = dataTypeParts[1];

    setShowNewDropdown(false);
    setShowViewDropdown(false);

    switch (dataType) {
      case "Salary": {
        setAdvanceType(dataType);
        handleOpenModal("Advance");
        break;
      }
      case "Other": {
        DEFAULT_FORM_DATA["imprestType"] = query;
        await triggerImprestModal(DEFAULT_FORM_DATA as unknown as FormData);
        setAdvanceType(dataType);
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
      }
    })()
  );

  const handleCardClick = (cardIndex: number) => {
    // Close any open dropdowns first
    setShowViewDropdown(false);
    setShowNewDropdown(false);

    // Toggle card selection
    const newIndex = activeIndex === cardIndex ? null : cardIndex;
    setActiveIndex(newIndex);

    if (cardIndex === 0) {
      setShowAdvanceCounts(newIndex === 0);
    } else if (cardIndex === 2) {
      setShowClaimCounts(newIndex === 2);
    }
  };

  const handleDropdownToggle = (
    e: React.MouseEvent,
    dropdownType: "view" | "new"
  ) => {
    e.stopPropagation();

    if (dropdownType === "view") {
      setShowViewDropdown(!showViewDropdown);
      setShowNewDropdown(false);
    } else {
      setShowNewDropdown(!showNewDropdown);
      setShowViewDropdown(false);
    }
  };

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
    setIsClaimLoading(true);
    try {
      const res = await getResource("advanceClaims", {
        params: {
          $filter: `employeeNo eq '${session?.user?.profile?.no}'`,
        },
      });
      if (res.error) throw new Error(res.error.message);

      const data = res.value || [];

      const pending = data.filter(
        (claim: any) => claim.status === "Pending Approval"
      ).length;
      const released = data.filter(
        (claim: any) => claim.status === "Released"
      ).length;

      setClaimMetrics({ pending, released });
    } catch (error: any) {
      console.error("❌ Failed to fetch advance claims:", error.message);
    } finally {
      setIsClaimLoading(false);
    }
  }, [session?.user?.profile?.no]);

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
    if (activeIndex === 2 && !claimMetrics && !isClaimLoading) {
      fetchClaims();
    }
  }, [activeIndex, claimMetrics, isClaimLoading, fetchClaims]);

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
            ref={cardRef}
            className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative ${
              activeIndex === 0 ? "active" : ""
            }`}
            onClick={() => handleCardClick(0)}
            style={{ cursor: "pointer" }}
          >
            <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
              <div className="mb-2">
                <Wallet className="text-primary card-icon" size={28} />
                <h6 className="mt-2 fw-semibold small text-uppercase">
                  Advance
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
              <div className="dropup position-relative" ref={newDropdownRef}>
                <button
                  className="btn btn-sm btn-outline-success d-flex align-items-center gap-1 dropdown-toggle"
                  onClick={(e) => handleDropdownToggle(e, "new")}
                  type="button"
                >
                  <PlusCircle size={16} /> New <ChevronDown size={14} />
                </button>
                {showNewDropdown && (
                  <div
                    className="dropdown-menu show shadow-sm"
                    style={{
                      bottom: "100%",
                      left: 0,
                      top: "auto",
                      zIndex: 9999,
                      position: "absolute",
                      minWidth: "150px",
                      marginBottom: "4px",
                    }}
                  >
                    {advanceTypes.map((advance: AdvanceType, index) => {
                      return (
                        <button
                          className="dropdown-item"
                          key={`new-${advance.key}-${index}`}
                          datatype={`${advance.key}:${advance.query}`}
                          onClick={handleSetAdvanceType}
                          disabled={advance.disabled}
                          type="button"
                        >
                          {advance.title}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
              <div className="dropup position-relative" ref={viewDropdownRef}>
                <button
                  className="btn btn-sm btn-outline-info d-flex align-items-center gap-1 dropdown-toggle"
                  onClick={(e) => handleDropdownToggle(e, "view")}
                  type="button"
                >
                  <Eye size={16} /> View <ChevronDown size={14} />
                </button>
                {showViewDropdown && (
                  <div
                    className="dropdown-menu show shadow-sm"
                    style={{
                      bottom: "100%",
                      left: 0,
                      top: "auto",
                      zIndex: 9999,
                      position: "absolute",
                      minWidth: "150px",
                      marginBottom: "4px",
                    }}
                  >
                    {advanceTypes.map((type, index) => {
                      return (
                        <button
                          key={`view-${type.key}-${index}`}
                          className="dropdown-item"
                          onClick={(e) => {
                            handleNavigate(
                              e,
                              `/dashboard/make-request/${type.route}?query=${type.query}`
                            );
                          }}
                          type="button"
                        >
                          {type.title}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Travel Requests Card - Commented Out */}

        {/* <div className="col">
          <div
            className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative ${
              activeIndex === 1 ? "active" : ""
            }`}
            onClick={() => handleCardClick(1)}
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
                type="button"
              >
                <Eye size={16} /> View
              </button>
            </div>
          </div>
        </div> */}

        {/* Expense Claims Card */}
        <div className="col">
          <div
            className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative ${
              activeIndex === 2 ? "active" : ""
            }`}
            onClick={() => handleCardClick(2)}
            style={{ cursor: "pointer" }}
          >
            <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
              <div className="mb-2">
                <Wallet className="text-primary card-icon" size={28} />
                <h6 className="mt-2 fw-semibold small text-uppercase">
                  Expense Claims
                </h6>
              </div>
              <div className="row g-2 mb-2 w-100">
                <div className="col-6">
                  <div className="p-2 bg-light-primary rounded">
                    <h6 className="mb-0 small">Pending</h6>
                    <h5 className="text-primary">
                      {isClaimLoading ? (
                        <Skeleton width={30} />
                      ) : showClaimCounts ? (
                        claimMetrics?.pending ?? "--"
                      ) : (
                        <button
                          type="button"
                          className="btn btn-link p-0 border-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowClaimCounts(true);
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
                      {isClaimLoading ? (
                        <Skeleton width={30} />
                      ) : showClaimCounts ? (
                        claimMetrics?.released ?? "--"
                      ) : (
                        <button
                          type="button"
                          className="btn btn-link p-0 border-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowClaimCounts(true);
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
                className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenModal("ExpenseClaim");
                }}
                type="button"
              >
                <PlusCircle size={16} /> New
              </button>
              <button
                className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                onClick={(e) =>
                  handleNavigate(e, "/dashboard/make-request/advanceClaims")
                }
                type="button"
              >
                <Eye size={16} /> View
              </button>
            </div>
          </div>
        </div>

        {/* Requisitions Card - Commented Out */}

        {/* <div className="col">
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
                type="button"
              >
                <PlusCircle size={16} /> New
              </button>
              <button
                className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                onClick={(e) =>
                  handleNavigate(e, "/dashboard/make-request/requisitions")
                }
                type="button"
              >
                <Eye size={16} /> View
              </button>
            </div>
          </div>
        </div> */}
      </div>

      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title={
          requestType === "Expense"
            ? "Record Expense"
            : requestType === "Requisition"
            ? "New Requisition"
            : requestType === "ExpenseClaim"
            ? "New Expense Claim"
            : advanceType === "Salary"
            ? "New Salary Advance"
            : `Request ${captions[advanceType]} Advance`
        }
        size="xxl"
        titleIcon={<PlusCircle size={18} className="text-white" />}
      >
        <div className="row">
          {requestType === "Advance" && advanceType === "Salary" && (
            <>
              <SalaryAdvanceForm
                onSuccess={(status, shouldClose) => {
                  fetchAdvances();
                  if (shouldClose) setShowModal(false);
                }}
                advance={null}
                setSelectedRowHandler={() => setShowModal(false)}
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
                onSuccess={() => {
                  fetchClaims();
                  setShowModal(false);
                }}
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
