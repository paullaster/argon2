"use client";

import {useEffect} from "react";
import {useBreadcrumb} from "@/app/context/BreadcrumbContext";
import Link from "next/link";

export default function BudgetsClient() {
    const { setBreadcrumb } = useBreadcrumb();

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "Make Request", path: "/dashboard/make-request" },
            {
                label: "Budgets",
                path: "/dashboard/make-request/budgets",
            },
        ]);
    }, [setBreadcrumb]);

  return (
      <div className="page-content dashboard-container p-3">
          <div className="row gx-3">
              <div className="col-6">
                  <div className="card p-4" style={{
                      backgroundImage: `linear-gradient(0deg, rgba(0, 0, 0, 0.40) 0%, rgba(0, 0, 0, 0.40) 100%), url('/assets/images/fte_plan.jpg')`,
                      backgroundSize: "cover",
                  }}>
                      <div className="w-75">
                          <h4 className="mb-2 fw-semibold text-white">FTE Budgets</h4>
                          <p className="mb-3 fs-15 text-white">Get started by planning all your FTEs for your dept. Get to also view all your current FTEs in the current year.</p>
                          <Link className="btn btn-secondary rounded-0 border-0 bg-white text-danger" href="/dashboard/make-request/budgets/fte">
                              Create FTE Plan
                          </Link>
                      </div>
                  </div>
              </div>

              <div className="col-6">
                  <div className="card p-4" style={{
                      backgroundImage: `linear-gradient(0deg, rgba(0, 0, 0, 0.40) 0%, rgba(0, 0, 0, 0.40) 100%), url('/assets/images/travel_plan.jpg')`,
                      backgroundSize: "cover",
                  }}>
                      <div className="w-75">
                          <h4 className="mb-2 fw-semibold text-white">Travel Plan Budgets</h4>
                          <p className="mb-3 fs-15 text-white">Get started by planning all your travel plans quickly. Get to also view all your travel budgets plans for the year for your team.</p>
                          <button className="btn btn-secondary rounded-0 border-0 bg-white text-danger">
                              Create Travel Plan
                          </button>
                      </div>
                  </div>
              </div>
          </div>
      </div>
  );
}
