"use client";

import { useEffect } from "react";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";
import BudgetingCards from "@/app/components/budgeting/BudgetingCards";

export default function RecruitmentClient() {
    const { setBreadcrumb } = useBreadcrumb();

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "Budgeting", path: "/dashboard/budgeting" },
        ]);
    }, [setBreadcrumb]);

    return (
        <div className="page-content dashboard-container p-3">
            <div className="row h-100">
                <div className="col-md-12">
                    <BudgetingCards />
                </div>
            </div>
        </div>
    );
}
