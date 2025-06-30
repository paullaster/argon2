"use client";

import React, { useState, useEffect, startTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import { getResource } from "@/app/lib/api/http";
import "./FloatingQuickLinks.css";

interface QuickLink {
  id: string;
  label: string;
  icon: string;
  href: string;
  badge?: number;
  bgColor: string;
}

const FloatingQuickLinks: React.FC = () => {
  const router = useRouter();
  const currentPath = usePathname();
  const { loading, actions } = usePageLoader();
  const { dispatcher } = actions;
  const { data: session } = useSession();

  const [approvalCount, setApprovalCount] = useState(0);

  const [isHovered, setIsHovered] = useState(false);

  const profile = session?.user?.profile;
  const isExternalUser = ["visitor", "non resident"].includes(
    profile?.type?.toLowerCase?.() || ""
  );

  useEffect(() => {
    const fetchApprovalCount = async () => {
      if (!profile?.no) return;
      try {
        const res = await getResource("approvalEntries", {
          params: { filters: { status: "Open", approverID: profile.no } },
        });

        if (res.error) throw new Error(res.error.message);
        setApprovalCount(res.value.length);
      } catch (error: any) {
        console.error("Failed to fetch approval count:", error);
        setApprovalCount(0);
      }
    };

    fetchApprovalCount();
  }, [profile?.no, isExternalUser]);

  const quickLinks: QuickLink[] = isExternalUser
    ? [
        {
          id: "approvals",
          label: "Approvals",
          icon: "iconoir-clipboard-check",
          href: "/dashboard/approvals",
          badge: approvalCount,
          bgColor: "bg-warning",
        },
      ]
    : [
        {
          id: "salary-advance",
          label: "Salary Advances",
          icon: "iconoir-wallet",
          href: "/dashboard/make-request/advances",
          bgColor: "bg-success",
        },
        {
          id: "operational-advance",
          label: "Operational Advances",
          icon: "iconoir-cash",
          href: "/dashboard/make-request/otherAdvances?query=OPERATIONAL ADVANCE",
          bgColor: "bg-info",
        },
        {
          id: "travel-advance",
          label: "Travel Advances",
          icon: "iconoir-money-square",
          href: "/dashboard/make-request/otherAdvances?query=TRAVEL",
          bgColor: "bg-primary",
        },
        {
          id: "expense-claims",
          label: "Expense Claims",
          icon: "iconoir-coins",
          href: "/dashboard/make-request/advanceClaims",
          bgColor: "bg-danger",
        },
        {
          id: "approvals",
          label: "Approvals",
          icon: "iconoir-clipboard-check",
          href: "/dashboard/approvals",
          badge: approvalCount,
          bgColor: "bg-dark",
        },
      ];

  const handleNav = (e: React.MouseEvent, href: string) => {
    e.preventDefault();

    if (href !== currentPath && !loading) {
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
    }
  };

  return (
    <>
      <div className={`floating-backdrop ${isHovered ? "show" : ""}`} />

      <div
        className={`floating-container ${isHovered ? "show" : ""}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <div className="floating-button">+</div>
        <div className="element-container">
          {quickLinks.map((link) => (
            <a
              key={link.id}
              href={link.href}
              className={`float-element ${link.bgColor}`}
              onClick={(e) => handleNav(e, link.href)}
            >
              <i className={link.icon}></i>
              <span className="float-text">{link.label}</span>
              {link.badge && link.badge > 0 && (
                <span className="badge-notification">{link.badge}</span>
              )}
            </a>
          ))}
        </div>
      </div>
    </>
  );
};

export default FloatingQuickLinks;
