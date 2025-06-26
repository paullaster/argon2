"use client";

import React, { useEffect, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { usePageLoader } from "../../../context/PageLoaderContext";
import { useSidebarContext } from "../../../context/SidebarContext";
import { useSession } from "next-auth/react";
import { getResource } from "../../../lib/api/http";
import "./Cards.css";

export default function QuickActionsCard() {
  const router = useRouter();
  const { actions } = usePageLoader();
  const { dispatcher } = actions;
  const { isCollapsed } = useSidebarContext();
  const { data: session } = useSession();

  const profile = session?.user?.profile;
  const isExternalUser = ["visitor", "non resident"].includes(
    profile?.type?.toLowerCase?.() || ""
  );

  const [approvalCount, setApprovalCount] = useState(0);

  useEffect(() => {
    const fetchApprovalCount = async () => {
      if (!profile?.no || isExternalUser) return;
      try {
        const res = await getResource("approvalEntries", {
          params: { filters: { status: "Open", approverID: profile.no } },
        });
        if (res.error) throw new Error(res.error.message);
        setApprovalCount(res.value.length);
      } catch (error: any) {
        console.error("Failed to fetch approval count:", error);
      }
    };

    fetchApprovalCount();
  }, [profile?.no, isExternalUser]);

  const quickActions = [
    {
      href: "/dashboard/make-request/advances",
      icon: "iconoir-wallet",
      title: "Salary Advances",
      bgColor: "bg-success",
    },
    {
      href: "/dashboard/make-request/travel",
      icon: "iconoir-airplane",
      title: "Admin & Travel",
      bgColor: "bg-warning",
    },
    {
      href: "/dashboard/make-request/otherAdvances?query=OPERATIONAL ADVANCE",
      icon: "iconoir-cash",
      title: "Operational Advances",
      bgColor: "bg-info",
    },
    {
      href: "/dashboard/make-request/otherAdvances?query=TRAVEL",
      icon: "iconoir-money-square",
      title: "Travel Advances",
      bgColor: "bg-primary",
    },
    {
      href: "/dashboard/make-request/requisitions",
      icon: "iconoir-page",
      title: "Requisitions",
      bgColor: "bg-danger",
    },
    {
      href: "/dashboard/approvals",
      icon: "iconoir-clipboard-check",
      title: "Approvals",
      bgColor: "bg-dark",
      badge: approvalCount,
    },
  ];

  const handleNavigate = (href: string) => {
    dispatcher({
      type: "PATCH_LOADING_STATE",
      payload: { loading: true, message: "" },
    });

    startTransition(() => {
      router.push(href);
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: false, message: "" },
      });
    });
  };

  return (
    <div className="card h-100 quick-actions-card">
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3 position-relative">
          <h5 className="card-title mb-0">
            <i className="iconoir-settings text-primary me-2"></i>
            Quick Actions
          </h5>
          <div className="blink-animation-circle">
            <i className="fa-solid fa-exclamation text-danger" />
          </div>
        </div>
        <div className="row g-1">
          {quickActions.map((action, index) => (
            <div
              key={index}
              className={`col-6 ${isCollapsed ? "col-sm-4" : "col-sm-6"}`}
            >
              <a
                href={action.href}
                className={`action-card ${action.bgColor} py-3 px-2 rounded-3 text-center d-block text-white text-decoration-none shadow-sm position-relative overflow-hidden transition-all`}
                style={{
                  minHeight: "90px",
                  transition: "all 0.2s ease-in-out",
                  border: "none",
                }}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(action.href);
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-2px)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0,0,0,0.15)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "0 2px 4px rgba(0,0,0,0.1)";
                }}
              >
                <div className="d-flex justify-content-center mb-2 position-relative">
                  <i
                    className={`${action.icon} fs-3`}
                    style={{ lineHeight: "1" }}
                  ></i>
                  {action.badge > 0 && (
                    <span
                      className="badge bg-danger text-white position-absolute top-0 start-100 translate-middle badge-sm rounded-pill"
                      style={{ fontSize: "0.6rem" }}
                    >
                      {action.badge}
                    </span>
                  )}
                </div>
                <div
                  className="fw-semibold"
                  style={{ fontSize: "0.75rem", lineHeight: "1.2" }}
                >
                  {action.title}
                </div>

                <div
                  className="position-absolute top-0 end-0 opacity-10"
                  style={{
                    width: "30px",
                    height: "30px",
                    background: "rgba(255,255,255,0.1)",
                    borderRadius: "0 0.75rem 0 50%",
                  }}
                ></div>
              </a>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
