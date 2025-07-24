"use client";

import { useRouter, usePathname } from "next/navigation";
import { FormEvent, useState, useRef, useEffect, startTransition } from "react";
import {
  Search,
  ArrowRight,
  FileText,
  CreditCard,
  Eye,
  Home,
  LogOut,
} from "lucide-react";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import { useSession, signOut } from "next-auth/react";
import { getResource } from "@/app/lib/api/http";
import { normalizeDocType } from "@/app/utils/normalizeDocType";

interface Suggestion {
  label: string;
  value: string;
  link: string;
  category: string;
  icon: React.ReactNode;
  description?: string;
  action?: "view" | "create" | "navigate";
  badge?: number;
}

export default function SearchBar() {
  const router = useRouter();
  const currentPath = usePathname();
  const { loading, actions } = usePageLoader();
  const { dispatcher } = actions;
  const { data: session } = useSession();

  const [query, setQuery] = useState("");
  const [filteredSuggestions, setFilteredSuggestions] = useState<Suggestion[]>(
    []
  );
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const [approvalCount, setApprovalCount] = useState(0);
  const searchRef = useRef<HTMLLIElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const profile = session?.user?.profile;
  const normalizedType = normalizeDocType(profile?.type);
  const isExternalUser = ["visitor", "non resident"].includes(normalizedType);

  // Fetch approval count
  useEffect(() => {
    const fetchApprovalCount = async () => {
      if (!profile?.referenceNo) return;

      try {
        const res = await getResource("approvalEntries", {
          params: {
            filters: { status: "Open", approverID: profile.referenceNo },
          },
        });
        if (res.error) throw new Error(res.error.message);
        setApprovalCount(res.value.length);
      } catch (error: any) {
        console.error("Failed to fetch approval count:", error);
        setApprovalCount(0);
      }
    };

    fetchApprovalCount();
  }, [profile?.referenceNo]);

  // Generate suggestions based on user type
  const suggestionsMap: Suggestion[] = [
    // Always available
    {
      label: "Dashboard",
      value: "dashboard home",
      link: "/dashboard",
      category: "Navigation",
      icon: <Home size={16} className="text-primary" />,
      description: "Go to dashboard",
      action: "navigate",
    },
    {
      label: "Approvals",
      value: "approvals",
      link: "/dashboard/approvals",
      category: "Approvals",
      icon: <FileText size={16} className="text-danger" />,
      description: "View pending approvals",
      action: "view",
      badge: approvalCount,
    },
    {
      label: "Profile",
      value: "profile",
      link: "/dashboard/profile",
      category: "Account",
      icon: <Eye size={16} className="text-secondary" />,
      description: "View your profile",
      action: "view",
    },
    {
      label: "Logout",
      value: "logout sign out",
      link: "#logout",
      category: "Account",
      icon: <LogOut size={16} className="text-warning" />,
      description: "Sign out of your account",
      action: "navigate",
    },
    // Only for internal users (employees)
    ...(isExternalUser
      ? []
      : [
          {
            label: "Salary Advance",
            value: "salary advance",
            link: "/dashboard/make-request/advances",
            category: "Advances",
            icon: <CreditCard size={16} className="text-success" />,
            description: "Request salary advance",
            action: "create" as const,
          },
          {
            label: "Operational Advance",
            value: "operational advance",
            link: "/dashboard/make-request/otherAdvances?query=OPERATIONAL ADVANCE",
            category: "Advances",
            icon: <CreditCard size={16} className="text-info" />,
            description: "Request operational advance",
            action: "create" as const,
          },
          {
            label: "Travel Advance",
            value: "travel advance",
            link: "/dashboard/make-request/otherAdvances?query=TRAVEL",
            category: "Advances",
            icon: <CreditCard size={16} className="text-primary" />,
            description: "Request travel advance",
            action: "create" as const,
          },
          {
            label: "Expense Claims",
            value: "expense claims",
            link: "/dashboard/make-request/advanceClaims",
            category: "Claims",
            icon: <FileText size={16} className="text-warning" />,
            description: "View expense claims",
            action: "view" as const,
          },
        ]),
  ];

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setShowSuggestions(false);
        setHighlightedIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!showSuggestions) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setHighlightedIndex((prev) =>
            prev < filteredSuggestions.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightedIndex((prev) =>
            prev > 0 ? prev - 1 : filteredSuggestions.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (highlightedIndex >= 0) {
            handleSuggestionClick(filteredSuggestions[highlightedIndex]);
          } else {
            handleSearch(e as any);
          }
          break;
        case "Escape":
          setShowSuggestions(false);
          setHighlightedIndex(-1);
          inputRef.current?.blur();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [showSuggestions, highlightedIndex, filteredSuggestions]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (highlightedIndex >= 0) {
      handleSuggestionClick(filteredSuggestions[highlightedIndex]);
      return;
    }

    const match = suggestionsMap.find(
      (item) =>
        item.value.toLowerCase().includes(query.toLowerCase()) ||
        item.label.toLowerCase().includes(query.toLowerCase())
    );

    if (match) {
      handleSuggestionClick(match);
    } else {
      console.log("No matching section found for:", query);
    }
  };

  const handleChange = (value: string) => {
    setQuery(value);
    setHighlightedIndex(-1);

    if (value.trim() === "") {
      setShowSuggestions(false);
      setFilteredSuggestions([]);
      return;
    }

    const matches = suggestionsMap.filter(
      (item) =>
        item.label.toLowerCase().includes(value.toLowerCase()) ||
        item.value.toLowerCase().includes(value.toLowerCase()) ||
        item.description?.toLowerCase().includes(value.toLowerCase())
    );

    // Sort by relevance - exact matches first, then partial matches
    matches.sort((a, b) => {
      const aExactMatch = a.label.toLowerCase().startsWith(value.toLowerCase());
      const bExactMatch = b.label.toLowerCase().startsWith(value.toLowerCase());

      if (aExactMatch && !bExactMatch) return -1;
      if (!aExactMatch && bExactMatch) return 1;
      return 0;
    });

    setFilteredSuggestions(matches);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = async (item: Suggestion) => {
    setShowSuggestions(false);
    setQuery("");
    setHighlightedIndex(-1);

    // Handle logout specially
    if (item.link === "#logout") {
      await signOut({ callbackUrl: "/" });
      return;
    }

    // Don't navigate if already on the same page or if loading
    if (item.link !== currentPath && !loading) {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: true, message: "" },
      });

      startTransition(() => {
        router.push(item.link);
        dispatcher({
          type: "PATCH_LOADING_STATE",
          payload: { loading: false, message: "" },
        });
      });
    }
  };

  const handleInputFocus = () => {
    if (query.trim() !== "" && filteredSuggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const groupedSuggestions = filteredSuggestions.reduce((acc, suggestion) => {
    if (!acc[suggestion.category]) {
      acc[suggestion.category] = [];
    }
    acc[suggestion.category].push(suggestion);
    return acc;
  }, {} as Record<string, Suggestion[]>);

  const placeholderText = isExternalUser
    ? "Search dashboard, approvals, profile..."
    : "Search advances, claims, approvals...";

  return (
    <li className="hide-phone app-search position-relative" ref={searchRef}>
      <form role="search" onSubmit={handleSearch}>
        <div className="position-relative">
          <input
            ref={inputRef}
            type="search"
            name="search"
            className="form-control top-search mb-0 pe-1"
            placeholder={placeholderText}
            value={query}
            onChange={(e) => handleChange(e.target.value)}
            onFocus={handleInputFocus}
            autoComplete="off"
            style={{
              paddingRight: "2.5rem",
              borderRadius: "0.5rem",
              border: "1px solid #e9ecef",
              fontSize: "0.875rem",
            }}
          />
          <button
            type="submit"
            className="position-absolute end-0 top-50 translate-middle-y border-0 bg-transparent pe-3 m-0 py-0"
            style={{ zIndex: 5 }}
          >
            <Search size={16} className="text-muted" />
          </button>
        </div>
      </form>

      {showSuggestions && filteredSuggestions.length > 0 && (
        <div
          className="position-absolute bg-white border rounded-3 mt-2 w-100 shadow-lg"
          style={{
            zIndex: 1050,
            maxHeight: "400px",
            overflowY: "auto",
            border: "1px solid #e9ecef",
          }}
        >
          {Object.entries(groupedSuggestions).map(([category, suggestions]) => (
            <div key={category}>
              {Object.keys(groupedSuggestions).length > 1 && (
                <div className="px-3 py-2 bg-light border-bottom">
                  <small className="text-muted fw-semibold text-uppercase">
                    {category}
                  </small>
                </div>
              )}
              {suggestions.map((item, idx) => {
                const globalIndex = filteredSuggestions.indexOf(item);
                return (
                  <div
                    key={`${category}-${idx}`}
                    className={`px-3 py-2 border-bottom cursor-pointer d-flex align-items-center justify-content-between transition-all ${
                      highlightedIndex === globalIndex
                        ? "bg-primary text-white"
                        : "hover-bg-light"
                    }`}
                    onClick={() => handleSuggestionClick(item)}
                    onMouseEnter={() => setHighlightedIndex(globalIndex)}
                    style={{
                      cursor: "pointer",
                      transition: "background-color 0.15s ease-in-out",
                    }}
                  >
                    <div className="d-flex align-items-center gap-2 flex-grow-1">
                      {item.icon}
                      <div>
                        <div
                          className="fw-medium d-flex align-items-center gap-2"
                          style={{ fontSize: "0.875rem" }}
                        >
                          {item.label}
                          {item.badge && item.badge > 0 && (
                            <span className="badge bg-danger text-white rounded-pill">
                              {item.badge}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <small
                            className={
                              highlightedIndex === globalIndex
                                ? "text-white-50"
                                : "text-muted"
                            }
                            style={{ fontSize: "0.75rem" }}
                          >
                            {item.description}
                          </small>
                        )}
                      </div>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                      {item.action && item.action !== "navigate" && (
                        <span
                          className={`badge ${
                            item.action === "create"
                              ? "bg-success"
                              : "bg-secondary"
                          } ${
                            highlightedIndex === globalIndex ? "opacity-75" : ""
                          }`}
                          style={{ fontSize: "0.65rem" }}
                        >
                          {item.action === "create" ? "Create" : "View"}
                        </span>
                      )}
                      <ArrowRight
                        size={14}
                        className={
                          highlightedIndex === globalIndex
                            ? "text-white-50"
                            : "text-muted"
                        }
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {showSuggestions &&
        filteredSuggestions.length === 0 &&
        query.trim() !== "" && (
          <div
            className="position-absolute bg-white border rounded-3 mt-2 w-100 shadow-lg"
            style={{ zIndex: 1050 }}
          >
            <div className="px-3 py-3 text-center text-muted">
              <Search size={24} className="mb-2 opacity-50" />
              <div>No matches found for "{query}"</div>
              <small className="text-muted">
                {isExternalUser
                  ? 'Try searching for "dashboard", "approval", or "profile"'
                  : 'Try searching for "advance", "claim", or "approval"'}
              </small>
            </div>
          </div>
        )}

      <style jsx>{`
        .hover-bg-light:hover {
          background-color: #f8f9fa !important;
        }
        .cursor-pointer {
          cursor: pointer;
        }
        .transition-all {
          transition: all 0.15s ease-in-out;
        }
      `}</style>
    </li>
  );
}
