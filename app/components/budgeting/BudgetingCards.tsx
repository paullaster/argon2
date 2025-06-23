"use client";

import {Eye, Plane, PlusCircle, User} from "lucide-react";
import {startTransition, useState} from "react";
import {useSidebarContext} from "@/app/context/SidebarContext";
import {usePageLoader} from "@/app/context/PageLoaderContext";
import { useRouter } from "next/navigation";
import CustomModal from "../modals/CustomModal";
import TravelPlanForm from "@/app/components/budgeting/travel/forms/TravelPlanForm";

type BudgetType = "TRAVEL" | null;

export default function BudgetingCards() {
    const router = useRouter();
    const { actions: loaderActions } = usePageLoader();
    const { dispatcher: dispatchLoader } = loaderActions;

    const [isUltraWideScreen, setIsUltraWideScreen] = useState(false);
    const { isCollapsed } = useSidebarContext();

    const [requestType, setBudgetType] = useState<BudgetType>(null);
    const [showModal, setShowModal] = useState(false);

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

    const handleOpenModal = (type: BudgetType) => {
        setBudgetType(type);
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
    };

    return (
        <>
            <div className={`row g-3 ${isUltraWideScreen ? "row-cols-1 row-cols-md-2 row-cols-lg-3 row-cols-xl-4" : isCollapsed ? "row-cols-1 row-cols-md-2 row-cols-lg-4" : "row-cols-1 row-cols-md-2 row-cols-lg-3"}`}>
                <div className="col">
                    <div className="card request-hover-card h-100 text-center d-flex flex-column p-2 bg-light-secondary">
                        <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
                            <Plane className="text-primary card-icon" size={28} />
                            <h6 className="mt-2 fw-semibold small text-uppercase">
                                Travel Plan
                            </h6>
                        </div>
                        <div className="card-footer border-0 bg-transparent text-muted d-flex align-items-center justify-content-center gap-3">
                            <button
                                className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                                onClick={() => handleOpenModal("TRAVEL")}
                            >
                                <PlusCircle size={16} /> New
                            </button>
                            <button
                                className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
                                onClick={(e) =>
                                    handleNavigate(e, "/dashboard/budgeting/travel")
                                }
                            >
                                <Eye size={16} /> View
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <CustomModal
                show={showModal}
                onClose={handleCloseModal}
                title={requestType === "TRAVEL" ? "New Travel Plan Request" : "Submit Your Added Items"}
                size="xl"
                titleIcon={<PlusCircle size={18} className="text-white" />}
            >
                <div className="row">
                    {requestType === "TRAVEL" && (
                        <div className="col-12">
                            <TravelPlanForm/>
                        </div>
                    )}
                </div>
            </CustomModal>
        </>
    )
}
