"use client";

import React, { useState, useEffect, startTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import { getResource } from "@/app/lib/api/http";

interface QuickLink {
  id: string;
  label: string;
  icon: string; // iconoir class names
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

  const [approvalCount, setApprovalCount] = useState<number | null>(null); // Changed to null initially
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
        const count = res.value.length;
        setApprovalCount(count > 0 ? count : null); // Set to null if count is 0
      } catch (error: any) {
        console.error("Failed to fetch approval count:", error);
        setApprovalCount(null); // Set to null on error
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
          badge: approvalCount || undefined, // Only set badge if approvalCount > 0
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
          badge: approvalCount || undefined, // Only set badge if approvalCount > 0
          bgColor: "bg-dark",
        },
      ];

  const handleNav = (e: React.MouseEvent, href: string) => {
    e.preventDefault();

    // Close the menu immediately when a link is clicked
    setIsHovered(false);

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
      {/* Backdrop */}
      <div className={`floating-backdrop ${isHovered ? "show" : ""}`} />

      <style jsx>{`
        /* Backdrop */
        .floating-backdrop {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: rgba(0, 0, 0, 0.5);
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
          z-index: 9998;
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
        }

        .floating-backdrop.show {
          opacity: 1;
          visibility: visible;
        }

        /* Floating container styles */
        .floating-container {
          position: fixed;
          bottom: 35px;
          right: 25px;
          z-index: 9999;
        }

        .floating-button {
          width: 60px;
          height: 60px;
          background-color: rgba(236, 35, 43, 1);
          color: white;
          border-radius: 50%;
          text-align: center;
          line-height: 60px;
          font-size: 30px;
          box-shadow: 0 10px 25px -5px rgba(236, 35, 43, 1);
          cursor: pointer;
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .element-container {
          position: absolute;
          bottom: 70px;
          right: 0;
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          opacity: 0;
          visibility: hidden;
          transition: all 0.3s ease;
        }

        .floating-container:hover .element-container,
        .floating-container.show .element-container {
          opacity: 1;
          visibility: visible;
        }

        .float-element {
          display: flex;
          align-items: center;
          padding: 0 15px;
          height: 50px;
          margin-bottom: 10px;
          border-radius: 25px;
          color: white;
          text-align: center;
          box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
          text-decoration: none;
          white-space: nowrap;
          position: relative;
          transition: transform 0.2s ease;
        }

        .float-element:hover {
          transform: translateX(-5px);
          text-decoration: none;
          color: white;
        }

        .float-element i {
          font-size: 20px;
          margin-right: 10px;
        }

        .float-text {
          font-size: 14px;
          font-family: Arial, sans-serif;
        }

        .badge-notification {
          position: absolute;
          top: -5px;
          right: -5px;
          background-color: #dc3545;
          color: white;
          border-radius: 50%;
          width: 20px;
          height: 20px;
          font-size: 11px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
        }

        .bg-primary {
          background-color: #4285f4 !important;
        }
        .bg-success {
          background-color: #34a853 !important;
        }
        .bg-warning {
          background-color: #fbbc05 !important;
        }
        .bg-info {
          background-color: #17a2b8 !important;
        }
        .bg-danger {
          background-color: #dc3545 !important;
        }
        .bg-dark {
          background-color: #343a40 !important;
        }
      `}</style>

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
              {link.badge && (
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
