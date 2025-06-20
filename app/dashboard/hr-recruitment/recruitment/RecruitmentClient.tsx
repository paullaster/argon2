"use client";

import { useEffect } from "react";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";
import RecruitmentCards from "@/app/components/recruitment/RecruitmentCards";

export default function RecruitmentClient() {
    const { setBreadcrumb } = useBreadcrumb();

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "HR & Recruitment", path: "/dashboard/hr-recruitment" },
        ]);
    }, [setBreadcrumb]);

    return (
        <div className="page-content dashboard-container p-3">
            <div className="row h-100">
                <div className="col-md-12">
                    <RecruitmentCards />
                </div>
            </div>
        </div>
    );
}
