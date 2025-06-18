"use client";

import {useBreadcrumb} from "@/app/context/BreadcrumbContext";
import {useEffect} from "react";

export default function FteClient() {
    const { setBreadcrumb } = useBreadcrumb();

    const cards = [

    ];

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "Make Request", path: "/dashboard/make-request" },
            {
                label: "Budgets",
                path: "/dashboard/make-request/budgets",
            },
            {
                label: "FTEs",
                path: "/dashboard/make-request/budgets/fte",
            },
        ]);
    }, [setBreadcrumb]);

  return (
      <div className="page-content dashboard-container p-3">
      </div>
  );
}
