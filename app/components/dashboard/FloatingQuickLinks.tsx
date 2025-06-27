"use client";

import React, { useState, useEffect, startTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Plus,
  X,
  DollarSign,
  Plane,
  ClipboardCheck,
  Wallet,
  CreditCard,
  FileText,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import { getResource } from "@/app/lib/api/http";
import "./FloatingQuickLinks.css";

interface QuickLink {
  id: string;
  label: string;
  icon: React.ReactElement;
  href: string;
  badge?: number;
  color: string;
}

const FloatingQuickLinks: React.FC = () => {
  const router = useRouter();
  const currentPath = usePathname();
  const { loading, actions } = usePageLoader();
  const { dispatcher } = actions;
  const { data: session } = useSession();

  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const [approvalCount, setApprovalCount] = useState(0);

  const profile = session?.user?.profile;
  const isExternalUser = ["visitor", "non resident"].includes(
    profile?.type?.toLowerCase?.() || ""
  );

  useEffect(() => {
    const fetchApprovalCount = async () => {
      // Don't fetch if no profile reference number
      if (!profile?.no) return;

      try {
        const res = await getResource("approvalEntries", {
          params: { filters: { status: "Open", approverID: profile.no } },
        });
        console.log("FloatingQuickLinks approval response:", res);
        console.log("FloatingQuickLinks profile no:", profile.no);
        console.log("FloatingQuickLinks is external user:", isExternalUser);

        if (res.error) throw new Error(res.error.message);
        setApprovalCount(res.value.length);
      } catch (error: any) {
        console.error("Failed to fetch approval count:", error);
        // Set count to 0 on error so badge doesn't show incorrect data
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
          icon: <ClipboardCheck size={14} />,
          href: "/dashboard/approvals",
          badge: approvalCount,
          color: "dark",
        },
      ]
    : [
        {
          id: "salary-advance",
          label: "Salary Advances",
          icon: <Wallet size={14} />,
          href: "/dashboard/make-request/advances",
          color: "success",
        },
        {
          id: "admin-travel",
          label: "Admin & Travel",
          icon: <Plane size={14} />,
          href: "/dashboard/make-request/travel",
          color: "warning",
        },
        {
          id: "operational-advance",
          label: "Operational Advances",
          icon: <CreditCard size={14} />,
          href: "/dashboard/make-request/otherAdvances?query=OPERATIONAL ADVANCE",
          color: "info",
        },
        {
          id: "travel-advance",
          label: "Travel Advances",
          icon: <DollarSign size={14} />,
          href: "/dashboard/make-request/otherAdvances?query=TRAVEL",
          color: "primary",
        },
        {
          id: "requisitions",
          label: "Requisitions",
          icon: <FileText size={14} />,
          href: "/dashboard/make-request/requisitions",
          color: "danger",
        },
        {
          id: "approvals",
          label: "Approvals",
          icon: <ClipboardCheck size={14} />,
          href: "/dashboard/approvals",
          badge: approvalCount,
          color: "dark",
        },
      ];

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsVisible(currentScrollY < lastScrollY || currentScrollY < 100);
      setLastScrollY(currentScrollY);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const handleNav = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    closeMenu();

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

  const getColorClasses = (link: QuickLink) => {
    // If the link has notifications (badge > 0), use red background
    if (link.badge && link.badge > 0) {
      return { bg: "bg-danger", text: "text-white" };
    }

    // Default background for all links without notifications
    return { bg: "bg-light", text: "text-dark" };
  };

  return (
    <>
      {isOpen && <div className="floating-backdrop" onClick={closeMenu} />}

      <div className={`floating-container ${isVisible ? "show" : "hide"}`}>
        <div className={`quick-links-wrapper ${isOpen ? "open" : "closed"}`}>
          <div className="quick-links-list">
            {quickLinks.map((link, index) => {
              const colors = getColorClasses(link);
              return (
                <div
                  className="quick-link"
                  key={link.id}
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <a
                    href={link.href}
                    className={`quick-link-btn btn ${colors.bg} ${colors.text}`}
                    onClick={(e) => handleNav(e, link.href)}
                  >
                    <div className="icon-wrapper">{link.icon}</div>
                    <span>{link.label}</span>
                    {link.badge && link.badge > 0 && (
                      <span className="badge-indicator">{link.badge}</span>
                    )}
                  </a>
                </div>
              );
            })}
          </div>
        </div>

        {/* Main FAB */}
        <div className="fab-wrapper">
          <button
            className={`fab-button ${isOpen ? "fab-open" : "fab-closed"}`}
            onClick={toggleMenu}
            aria-label={
              isOpen ? "Close Quick Links Menu" : "Open Quick Links Menu"
            }
            title="Quick Links"
          >
            <div className="fab-icon">
              {isOpen ? (
                <X size={24} color="white" strokeWidth={2.5} />
              ) : (
                <Plus size={24} color="white" strokeWidth={2.5} />
              )}
            </div>
          </button>

          {!isOpen && <div className="pulse-ring" />}
        </div>
      </div>
    </>
  );
};

export default FloatingQuickLinks;
