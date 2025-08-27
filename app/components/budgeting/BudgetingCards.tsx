"use client";

import {Eye, Plane} from "lucide-react";
import {startTransition, useEffect, useState} from "react";
import {useSidebarContext} from "@/app/context/SidebarContext";
import {usePageLoader} from "@/app/context/PageLoaderContext";
import { useRouter } from "next/navigation";

export default function BudgetingCards() {
    const router = useRouter();
    const { actions: loaderActions } = usePageLoader();
    const { dispatcher: dispatchLoader } = loaderActions;

    const [isUltraWideScreen, setIsUltraWideScreen] = useState(false);
    const { isCollapsed } = useSidebarContext();

    // 🔹 Detect ultra wide screens (e.g., > 1600px width)
    useEffect(() => {
        const checkScreenSize = () => {
            setIsUltraWideScreen(window.innerWidth >= 1600);
        };

        checkScreenSize(); // run on mount
        window.addEventListener("resize", checkScreenSize);

        return () => {
            window.removeEventListener("resize", checkScreenSize);
        };
    }, []);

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
                                onClick={(e) =>
                                    handleNavigate(e, "/dashboard/finance-procurement/budgeting/travel")
                                }
                            >
                                <Eye size={16} /> View
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
