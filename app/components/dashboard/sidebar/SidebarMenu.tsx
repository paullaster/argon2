"use client";

import { useRouter, usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useState, startTransition } from "react";
import { getResource } from "../../../lib/api/http";
import { usePageLoader } from "../../../context/PageLoaderContext";
import { normalizeDocType } from "../../../utils/normalizeDocType";

export default function SidebarMenu() {
  const router = useRouter();
  const currentPath = usePathname();
  const { data: session, status } = useSession();
  const { loading, actions } = usePageLoader();
  const { dispatcher } = actions;

  const profile = session?.user?.profile;
  const isEmployee = profile?.type === "Employee";
  const normalizedType = normalizeDocType(profile?.type);
  const isExternalUser = ["visitor", "non resident"].includes(normalizedType);

  const [approvalCount, setApprovalCount] = useState(0);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const [selectedSection, setSelectedSection] = useState<string | null>(
    "dashboard"
  );

  console.log(profile);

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

  useEffect(() => {
    const fetchApprovalCount = async () => {
      // Don't fetch if no profile reference number
      if (!profile?.referenceNo) return;

      try {
        const res = await getResource("approvalEntries", {
          params: {
            filters: { status: "Open", approverID: profile.referenceNo },
          },
        });
        console.log("Approval response:", res);
        console.log("Profile referenceNo:", profile.referenceNo);
        console.log("Is external user:", isExternalUser);

        if (res.error) throw new Error(res.error.message);
        setApprovalCount(res.value.length);
      } catch (error: any) {
        console.error("Failed to fetch approval count:", error);
        // Set count to 0 on error so badge doesn't show incorrect data
        setApprovalCount(0);
      }
    };

    fetchApprovalCount();
  }, [profile?.referenceNo, isExternalUser]);

  type MenuSubItem = {
    label: string;
    href?: string;
    badge?: {
      text: string;
      className: string;
    };
  };

  type MenuSection = {
    key: string;
    label: string;
    icon: string;
    subItems: MenuSubItem[];
  };

  const allMenuSections: MenuSection[] = [
    {
      key: "my-services",
      label: "My Services",
      icon: "shopping-bag",
      subItems: [
        { href: "/dashboard/make-request", label: "My Requests" },
        { label: "Track My Requests & View Payment Status" },
        { label: "Employee Profile" },
        { label: "Appraisals" },
        { label: "Invoices" },
      ],
    },
    {
      key: "hr-recruitment",
      label: "HR & Recruitment",
      icon: "user",
      subItems: [
        { label: "Recruitment" },
        { label: "Leave Mgt" },
        { label: "Learning & Development" },
        { label: "Onboarding & Offboarding" },
        { label: "Org Structure" },
        { href: "/dashboard/make-request/travel", label: "Travel" },
      ],
    },
    {
      key: "finance",
      label: "Finance & Procurement",
      icon: "wallet",
      subItems: [
        { href: "/dashboard/make-request/advances", label: "Salary Advances" },
        {
          href: "/dashboard/make-request/otherAdvances",
          label: "Other Advances",
        },
        { label: "Procurement" },
        { label: "Budgeting" },
        { label: "Invoices" },
      ],
    },
    {
      key: "tools-admin",
      label: "Tools & Admin",
      icon: "settings",
      subItems: [
        {
          href: "/dashboard/approvals",
          label: "Approvals",
          badge: {
            text: approvalCount.toString(),
            className: "bg-danger text-white rounded-pill ms-2",
          },
        },
        { label: "Reports: Assets, HR, Finance" },
      ],
    },
    {
      key: "hub-services",
      label: "Hub Services",
      icon: "keyframes",
      subItems: [{ label: "Admin Support" }],
    },
    {
      key: "support-community",
      label: "Support & Community",
      icon: "group",
      subItems: [
        { label: "Helpdesk: FAQs, Contact Admin/IT/HR, Submit Ticket" },
        { label: "Social Corner: Interest Groups, New Staff, Birthdays" },
      ],
    },
  ];

  const menuSections = allMenuSections
    .filter((section) => {
      if (isExternalUser) {
        // External users can only see: hub-services, support-community, and tools-admin
        return ["hub-services", "support-community", "tools-admin"].includes(
          section.key
        );
      }
      // Employees see all sections
      return true;
    })
    .map((section) => {
      // For external users, filter tools-admin to show only Approvals
      if (isExternalUser && section.key === "tools-admin") {
        return {
          ...section,
          subItems: section.subItems.filter(
            (item) => item.label === "Approvals"
          ),
        };
      }
      return section;
    });

  useEffect(() => {
    const match = menuSections.find((section) =>
      section.subItems.some((item) => item.href === currentPath)
    );

    if (match) {
      setOpenSection(match.key);
      setSelectedSection(match.key);
      console.log("Active menu section:", match.key);
    } else if (currentPath === "/dashboard") {
      setSelectedSection("dashboard");
      setOpenSection(null);
      console.log("Active menu section: dashboard");
    } else {
      setSelectedSection(null);
      setOpenSection(null);
      console.log("Active menu section: none");
    }
  }, [currentPath]);

  if (status === "loading") return null;

  return (
    <ul className="navbar-nav mb-auto w-100">
      <li className="menu-label pt-0 mt-0">
        <small className="label-border">
          <div className="border_left hidden-xs"></div>
          <div className="border_right"></div>
        </small>
        <span>Main Menu</span>
      </li>
      <li className="nav-item">
        <a
          href="/dashboard"
          className={`nav-link ${
            selectedSection === "dashboard" && currentPath === "/dashboard"
              ? "active"
              : ""
          }`}
          onClick={(e) => {
            e.preventDefault();
            setSelectedSection("dashboard");
            setOpenSection(null);
            handleNav(e, "/dashboard");
          }}
        >
          <i className="iconoir-home-simple menu-icon"></i>
          <span>Dashboard</span>
        </a>
      </li>
      {/* Show menu sections for both employees and external users based on filtered results */}
      {menuSections.map(({ key, label, icon, subItems }) => {
        const isOpen = openSection === key;
        const isActive = selectedSection === key;

        return (
          <li className="nav-item" key={key}>
            <a
              href={`#sidebar-${key}`}
              className={`nav-link ${isActive ? "active" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                const willOpen = openSection !== key;
                setOpenSection(willOpen ? key : null);
                setSelectedSection(willOpen ? key : null);
              }}
              data-bs-toggle="collapse"
              aria-expanded={isOpen}
              aria-controls={`sidebar-${key}`}
            >
              <i className={`iconoir-${icon} menu-icon`}></i>
              <span>{label}</span>
            </a>
            <div
              className={`collapse ${isOpen ? "show" : ""}`}
              id={`sidebar-${key}`}
            >
              <ul className="nav flex-column">
                {subItems.map((item, idx) => (
                  <li className="nav-item" key={idx}>
                    {item.href ? (
                      <a
                        href={item.href}
                        className={`nav-link ${
                          currentPath === item.href ? "active" : ""
                        }`}
                        onClick={(e) => {
                          setSelectedSection(key);
                          handleNav(e, item.href);
                        }}
                      >
                        {item.label}
                        {item.badge && (
                          <span className={`badge ${item.badge.className}`}>
                            {item.badge.text}
                          </span>
                        )}
                      </a>
                    ) : (
                      <span
                        className="nav-link text-muted"
                        style={{ cursor: "not-allowed" }}
                      >
                        {item.label}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </li>
        );
      })}
      <li className="nav-item">
        <a
          href="#"
          onClick={async (e) => {
            e.preventDefault();
            await signOut({ callbackUrl: "/" });
          }}
          className="nav-link"
        >
          <i className="iconoir-log-out menu-icon"></i>
          <span>Logout</span>
        </a>
      </li>
    </ul>
  );
}
