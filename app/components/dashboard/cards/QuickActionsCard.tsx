"use client";

import React, { useEffect, useState, startTransition } from "react";
import { useRouter } from "next/navigation";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import { useSession } from "next-auth/react";
import { getResource } from "@/app/lib/api/http";
import { useThemeContext } from "@/app/context/ThemeContext";
import "./Cards.css";

export default function QuickActionsCard({ imprestTypes }: { imprestTypes }) {
  const router = useRouter();
  const { actions } = usePageLoader();
  const { dispatcher } = actions;
  const { data: session } = useSession();
  const { theme } = useThemeContext();

  const profile = session?.user?.profile;
  const isExternalUser = ["visitor", "non resident"].includes(
    profile?.type?.toLowerCase?.() || ""
  );

  const [approvalCount, setApprovalCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchApprovalCount = async () => {
      if (!profile?.no) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      try {
        const res = await getResource("approvalEntries", {
          params: { filters: { status: "Open", approverID: profile.no } },
        });
        if (res.error) throw new Error(res.error.message);
        setApprovalCount(res.value.length);
      } catch (error: any) {
        console.error("Failed to fetch approval count:", error);
        setApprovalCount(0);
      } finally {
        setIsLoading(false);
      }
    };

    fetchApprovalCount();
  }, [profile?.no, isExternalUser]);

  const quickActions = isExternalUser
    ? [
      {
        href: "/dashboard/approvals",
        icon: "iconoir-clipboard-check",
        title: "Approvals",
        bgColor:
          theme === "dark" ? "bg-warning text-dark" : "bg-dark text-white",
        badge: approvalCount,
      },
      {
        href: "/dashboard/make-request/travel",
        icon: "iconoir-airplane",
        title: "Admin & Travel",
        bgColor: "bg-warning text-white",
      },
    ]
    : [
      {
        href: "/dashboard/make-request/advances",
        icon: "iconoir-wallet",
        title: "Salary Advance",
        bgColor: "bg-success text-white",
      },
      ...(imprestTypes || []).map((type, idx) => ({
        href: `/dashboard/make-request/otherAdvances?query=${type?.code}`,
        icon: idx % 2 === 0 ? "iconoir-cash" : "iconoir-money-square", // alternate icons
        title: type?.description || "--",
        bgColor:
          idx % 2 === 0 ? "bg-info text-white" : "bg-primary text-white", // alternate colors
      })),
      // {
      //   href: "/dashboard/make-request/requisitions",
      //   icon: "iconoir-cart",
      //   title: "Requisition",
      //   bgColor: "bg-blue text-white",
      // },
      // {
      //   href: "/dashboard/make-request/travel",
      //   icon: "iconoir-airplane",
      //   title: "Admin & Travel",
      //   bgColor: "bg-warning text-white",
      // },
      {
        href: "/dashboard/approvals",
        icon: "iconoir-clipboard-check",
        title: "Approvals",
        bgColor:
          theme === "dark" ? "bg-warning text-dark" : "bg-dark text-white",
        badge: approvalCount,
      },
    ];

  const LoadingSkeleton = () => (
    <div className="row g-2">
      {[...Array(isExternalUser ? 1 : 6)].map((_, index) => (
        <div key={index} className={isExternalUser ? "col-12" : "col-6"}>
          <div
            className="bg-light bg-opacity-50 rounded-3 p-3 text-center"
            style={{
              minHeight: isExternalUser ? "140px" : "110px",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              className="bg-light rounded-circle mb-3"
              style={{
                width: isExternalUser ? "48px" : "32px",
                height: isExternalUser ? "48px" : "32px",
              }}
            ></div>
            <div
              className="bg-light rounded"
              style={{
                width: "80px",
                height: isExternalUser ? "16px" : "12px",
              }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );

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

  const getColumnClasses = () => {
    const actionCount = quickActions.length;

    if (actionCount === 1) {
      return "col-12";
    } else if (actionCount === 2) {
      return "col-6";
    } else if (actionCount === 3) {
      return "col-6 col-lg-4";
    } else {
      return "col-6";
    }
  };

  return (
    <div
      className={`card h-100 quick-actions-card ${
        theme === "dark" ? "border border-secondary" : ""
      }`}
    >
      <div className="card-body">
        <div className="d-flex justify-content-between align-items-center mb-3 position-relative">
          <h5 className="card-title fw-bold mb-0">
            <i className="iconoir-settings text-primary me-2"></i>
            Quick Actions
          </h5>
          {!isLoading && (
            <div className="blink-animation-circle">
              <i className="fa-solid fa-exclamation text-danger" />
            </div>
          )}
        </div>

        {isLoading ? (
          <LoadingSkeleton />
        ) : (
          <div
            className={`row ${
              quickActions.length === 1 ? "justify-content-center" : "g-2"
            }`}
          >
            {quickActions.map((action, index) => (
              <div
                key={index}
                className={getColumnClasses()}
                style={{
                  maxWidth: quickActions.length === 1 ? "300px" : "none",
                }}
              >
                <a
                  href={action.href}
                  className={`action-card ${action.bgColor} py-3 px-2 rounded-3 text-center d-block text-decoration-none shadow-sm position-relative overflow-hidden transition-all`}
                  style={{
                    minHeight:
                      quickActions.length === 1
                        ? "140px"
                        : quickActions.length === 4
                        ? "100px"
                        : "110px",
                    width: "100%",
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
                    e.currentTarget.style.boxShadow =
                      "0 2px 4px rgba(0,0,0,0.1)";
                  }}
                >
                  <div className="d-flex justify-content-center mb-3 position-relative">
                    <i
                      className={`${action.icon}`}
                      style={{
                        fontSize:
                          quickActions.length === 1 ? "3rem" : "1.75rem",
                        lineHeight: "1",
                      }}
                    ></i>
                    {action.badge > 0 && (
                      <span
                        className="badge bg-danger text-white position-absolute top-0 start-100 translate-middle badge-sm rounded-pill"
                        style={{
                          fontSize:
                            quickActions.length === 1 ? "0.7rem" : "0.6rem",
                          padding:
                            quickActions.length === 1
                              ? "0.35em 0.65em"
                              : "0.25em 0.5em",
                        }}
                      >
                        {action.badge}
                      </span>
                    )}
                  </div>

                  <div
                    className="fw-semibold"
                    style={{
                      fontSize:
                        quickActions.length === 1 ? "1.2rem" : "0.75rem",
                      lineHeight: "1.3",
                      whiteSpace:
                        quickActions.length === 1 ? "nowrap" : "normal",
                    }}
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
        )}
        {!isLoading && isExternalUser && quickActions.length === 1 && (
          <div className="text-center mt-3">
            <small className="text-muted">
              <i className="iconoir-info-circle me-1"></i>
              Access your available actions above
            </small>
          </div>
        )}
      </div>
    </div>
  );
}
