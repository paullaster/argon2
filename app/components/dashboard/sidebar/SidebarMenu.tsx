"use client";

import { useRouter, usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { usePageLoader } from "../../../context/PageLoaderContext";
import { useEffect, useState, startTransition } from "react";
import { getResource } from "../../../lib/api/http";
import { normalizeDocType } from "../../../utils/normalizeDocType";

export default function SidebarMenu() {
  const router = useRouter();
  const currentPath = usePathname();
  const [approvalCount, setApprovalCount] = useState(0);
  const { data: session, status } = useSession();
  const { loading, actions } = usePageLoader();
  const { dispatcher } = actions;

  const profile = session?.user?.profile;
  const isEmployee = profile?.type === "Employee";
  const normalizedType = normalizeDocType(profile?.type);
  const isExternalUser = ["visitor", "non resident"].includes(normalizedType);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const handleNav = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    if (href !== currentPath && !loading) {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          loading: true,
          message: "",
        },
      });
      startTransition(() => {
        router.push(href);
        dispatcher({
          type: "PATCH_LOADING_STATE",
          payload: {
            loading: false,
            message: "",
          },
        });
      });
    }
  };

  useEffect(() => {
    if (!profile?.no || isExternalUser) return;

    const fetchApprovalCount = async () => {
      try {
        const res = await getResource("approvalEntries", {
          params: {
            filters: {
              status: "Open",
              approverID: profile.no,
            },
          },
        });

        if (res.error) {
          throw new Error(res.error.message);
        }

        setApprovalCount(res.value.length);
      } catch (error: any) {
        console.error("Failed to fetch approval count:", error);
      }
    };

    fetchApprovalCount();
  }, [profile?.no, isExternalUser]);

  // Prevent flicker
  if (status === "loading") return null;

  useEffect(() => {
    if (currentPath.startsWith("/dashboard/make-request/travel")) {
      setOpenSection("admin-travel");
    } else if (
      currentPath.startsWith("/dashboard/make-request/advances") ||
      currentPath.startsWith("/dashboard/make-request/otherAdvances")
    ) {
      setOpenSection("finance");
    } else if (currentPath.startsWith("/dashboard/make-request/requisitions")) {
      setOpenSection("procurement");
    } else if (currentPath.startsWith("/dashboard/make-request")) {
      setOpenSection("my-requests");
    } else {
      setOpenSection(null);
    }
  }, [currentPath]);

  return (
    <ul className="navbar-nav mb-auto w-100">
      {/* MAIN MENU LABEL */}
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
          className={`nav-link ${currentPath === "/dashboard" ? "active" : ""}`}
          onClick={(e) => handleNav(e, "/dashboard")}
        >
          <i className="iconoir-home-simple menu-icon"></i>
          <span>Dashboard</span>
        </a>
      </li>
      {isExternalUser && (
        <li className="nav-item">
          <a
            href="/dashboard/make-request/travel"
            className={`nav-link ${
              currentPath === "/dashboard/make-request/travel" ? "active" : ""
            }`}
            onClick={(e) => handleNav(e, "/dashboard/make-request/travel")}
          >
            <i className="iconoir-airplane menu-icon"></i>
            <span>Travel Request</span>
          </a>
        </li>
      )}
      {isEmployee && (
        <>
          {[
            {
              key: "my-requests",
              label: "My Requests",
              icon: "shopping-bag",
              subItems: [
                {
                  href: "/dashboard/make-request",
                  label: "Request Dashboard",
                },
              ],
              pathStartsWith: "/dashboard/make-request",
            },
            {
              key: "admin-travel",
              label: "Admin & Travel",
              icon: "airplane",
              subItems: [
                {
                  href: "/dashboard/make-request/travel",
                  label: "Travel Requests",
                },
              ],
              pathStartsWith: "/dashboard/make-request/travel",
            },
            {
              key: "finance",
              label: "Finance Services",
              icon: "wallet",
              subItems: [
                {
                  href: "/dashboard/make-request/advances",
                  label: "Salary Advances",
                },
                {
                  href: "/dashboard/make-request/otherAdvances",
                  label: "Other Advances",
                },
              ],
              pathStartsWith: "/dashboard/make-request/advances",
            },
            {
              key: "procurement",
              label: "Procurement Services",
              icon: "page",
              subItems: [
                {
                  href: "/dashboard/make-request/requisitions",
                  label: "Requisitions",
                },
              ],
              pathStartsWith: "/dashboard/make-request/requisitions",
            },
          ].map(({ key, label, icon, subItems, pathStartsWith }) => {
            const isOpen = openSection === key;
            return (
              <li className="nav-item" key={key}>
                <a
                  href={`#sidebar-${key}`}
                  className={`nav-link ${isOpen ? "active" : ""}`}
                  onClick={(e) => {
                    e.preventDefault();
                    setOpenSection(isOpen ? null : key);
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
                        <a
                          href={item.href}
                          className={`nav-link ${
                            currentPath === item.href ? "active" : ""
                          }`}
                          onClick={(e) => handleNav(e, item.href)}
                        >
                          {item.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            );
          })}
          <li className="nav-item">
            <a
              href="/dashboard/approvals"
              className={`nav-link ${
                currentPath === "/dashboard/approvals" ? "active" : ""
              }`}
              onClick={(e) => handleNav(e, "/dashboard/approvals")}
            >
              <i className="iconoir-check-circle menu-icon"></i>
              <span>
                Approvals & Reviews{" "}
                <span className="badge bg-danger text-white rounded-pill ms-2">
                  {approvalCount}
                </span>
              </span>
            </a>
          </li>
          <li className="menu-label mt-2">
            <small className="label-border">
              <div className="border_left hidden-xs"></div>
              <div className="border_right"></div>
            </small>
            <span>
              Help & Support <span className="badge bg-warning ms-2">Soon</span>
            </span>
          </li>

          {["FAQs", "Submit a Ticket", "Documentation"].map((label, index) => (
            <li className="nav-item" key={label}>
              <a className="nav-link" href="#">
                <i
                  className={`iconoir-${
                    ["archive", "submit-document", "book"][index]
                  } menu-icon`}
                />
                <span>
                  {label} <span className="badge bg-warning ms-2">Soon</span>
                </span>
              </a>
            </li>
          ))}
        </>
      )}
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
