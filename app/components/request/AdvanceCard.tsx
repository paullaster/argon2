"use client";

import { Wallet, Eye, PlusCircle, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import Skeleton from "react-loading-skeleton";
import { useSession } from "next-auth/react";
import { useAdvance } from "../../context/AdvanceContext";
import { AdvanceType } from "../../types/advance";
import DropdownMenu from "./DropdownMenu";
import { useMySetups } from "@/app/context/SetupContext";
import { FormData } from "../../types/advance";
import CustomModal from "@/app/components/modals/CustomModal";
import SalaryAdvanceForm from "@/app/components/advances/forms/SalaryAdvanceForm";
import OperationalAdvanceForm from "@/app/components/advances/forms/OperationalAdvanceForm";

export default function AdvanceCard({handleNavigate}: { handleNavigate: (e: React.MouseEvent, href: string) => void }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [metrics, setMetrics] = useState<{ pending: number; released: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showAdvanceCounts, setShowAdvanceCounts] = useState(false);
  const [showNewDropdown, setShowNewDropdown] = useState(false);
  const [showViewDropdown, setShowViewDropdown] = useState(false);
  const [advanceType, setAdvanceType] = useState<"Salary" | "Other" | null>(null);
  const [showModal, setShowModal] = useState(false);

  const newDropdownRef = useRef<HTMLDivElement>(null);
  const viewDropdownRef = useRef<HTMLDivElement>(null);
  const {data: session} = useSession();
  const {advanceTypes, actions} = useAdvance();
  const {
    dispatcher,
    handleFetchingSetup,
    fetchAdvances: otherAdvances,
    triggerImprestModal,
  } = actions;
  const {OC, DEPARTMENTS, PROJECT} = useMySetups();

  // Initialize default form data
  const getDefaultFormData = (): FormData => ({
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
    bankCode: "",
    bankBranchCode: "",
    branch: "",
    swiftCode: "",
    phoneNo: "",
    accountName: "",
    collectingAccountName: "",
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
  });

  const fetchAdvances = useCallback(async () => {
    if (!session?.user?.profile?.no) return;
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/bc/advances/salary/requests?employeeNo=${session.user.profile.no}`
      );
      const json = await res.json();
      const data = json?.data?.value || [];

      const pending = data.filter((a: any) => a.status === "Pending Approval").length;
      const released = data.filter((a: any) => a.status === "Released").length;

      setMetrics({pending, released});
    } catch (err) {
      console.error("❌ Failed to fetch advances:", err);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.profile?.no]);

  const handleCardClick = (cardIndex: number) => {
    setShowViewDropdown(false);
    setShowNewDropdown(false);
    const newIndex = activeIndex === cardIndex ? null : cardIndex;
    setActiveIndex(newIndex);
    setShowAdvanceCounts(newIndex === 0);
  };

  const handleSetAdvanceType = async (event: React.MouseEvent) => {
    event.stopPropagation();
    const dataTypeMeta = event.currentTarget.getAttribute("datatype");
    const dataTypeParts = dataTypeMeta?.split(":") || [];
    const dataType = dataTypeParts[0] as "Salary" | "Other";
    const query = dataTypeParts[1];

    setShowNewDropdown(false);
    setShowViewDropdown(false);
    setAdvanceType(dataType);

    if (dataType === "Salary") {
      setShowModal(true);
    } else if (dataType === "Other") {
      const formData = getDefaultFormData();
      formData.imprestType = query;
      await triggerImprestModal(formData);
      setShowModal(true);
    }
  };

  const handleCloseModal = async (modal = "") => {
    setShowModal(false);
    dispatcher({
      type: "ADVANCE_CREATION_STATUSES",
      payload: {isNew: false, isEditing: false, setForView: false},
    });
    dispatcher({
      type: "SET_EXISTING_ADVANCE_LINES",
      payload: [],
    });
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
    });

    if (modal === "other") {
      await otherAdvances();
    }
  };

  useEffect(() => {
    const sync = async () => await handleFetchingSetup();
    sync();
  }, []);

  useEffect(() => {
    if (activeIndex === 0 && !metrics && !isLoading) {
      fetchAdvances();
    }
  }, [activeIndex, metrics, isLoading, fetchAdvances]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;

      if (newDropdownRef.current && !newDropdownRef.current.contains(target)) {
        setShowNewDropdown(false);
      }

      if (viewDropdownRef.current && !viewDropdownRef.current.contains(target)) {
        setShowViewDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="col">
      <div
        className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative ${
          activeIndex === 0 ? "active" : ""
        }`}
        onClick={() => handleCardClick(0)}
        style={{cursor: "pointer"}}
      >
        <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
          <div className="mb-2">
            <Wallet className="text-primary card-icon" size={28}/>
            <h6 className="mt-2 fw-semibold small text-uppercase">Advance</h6>
          </div>
          <div className="row g-2 mb-2 w-100">
            <div className="col-6">
              <div className="p-2 bg-light-primary rounded">
                <h6 className="mb-0 small">Pending</h6>
                <h5 className="text-primary">
                  {isLoading ? (
                    <Skeleton width={30}/>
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
                      <Eye size={18}/>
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
                    <Skeleton width={30}/>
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
                      <Eye size={18}/>
                    </button>
                  )}
                </h5>
              </div>
            </div>
          </div>
        </div>

        <div
          className="card-footer border-0 bg-transparent d-flex justify-content-center gap-3 pb-3 pt-0 position-relative">
          <DropdownMenu
            ref={newDropdownRef}
            show={showNewDropdown}
            setShow={setShowNewDropdown}
            buttonContent={
              <>
                <PlusCircle size={16}/> New <ChevronDown size={14}/>
              </>
            }
            buttonClass="btn-outline-success"
            items={advanceTypes.map((advance: AdvanceType) => ({
              content: advance.title,
              datatype: `${advance.key}:${advance.query}`,
              onClick: handleSetAdvanceType,
              disabled: advance.disabled,
            }))}
          />

          <DropdownMenu
            ref={viewDropdownRef}
            show={showViewDropdown}
            setShow={setShowViewDropdown}
            buttonContent={
              <>
                <Eye size={16}/> View <ChevronDown size={14}/>
              </>
            }
            buttonClass="btn-outline-info"
            items={advanceTypes.map((type) => ({
              content: type.title,
              onClick: (e) => handleNavigate(e, `/dashboard/make-request/${type.route}?query=${type.query}`),
            }))}
          />
        </div>
      </div>

      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title={
          advanceType === "Salary"
            ? "New Salary Advance"
            : `Request Advance`
        }
        size="xxl"
        titleIcon={<PlusCircle size={18} className="text-white"/>}
      >
        <div className="row">
          {advanceType === "Salary" && (
            <div className="col-md-12">
              <SalaryAdvanceForm
                onSuccess={(status, shouldClose) => {
                  fetchAdvances();
                  if (shouldClose) handleCloseModal();
                }}
                advance={null}
                setSelectedRowHandler={() => handleCloseModal()}
              />
            </div>
          )}
          {advanceType === "Other" && (
            <div className="col-md-12">
              <OperationalAdvanceForm closeModalHandler={() => handleCloseModal("other")}/>
            </div>
          )}
        </div>
      </CustomModal>
    </div>
  );
}