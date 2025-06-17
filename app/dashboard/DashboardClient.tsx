"use client";

import { useEffect, useState } from "react";
import { useBreadcrumb } from "../context/BreadcrumbContext";
import QuickActionsCard from "../components/dashboard/cards/QuickActionsCard";
import DashboardProfile from "../components/dashboard/cards/DashboardProfile";
import AdvanceStatsCard from "../components/leave/AdvanceStatsCard";
import { useSession } from "next-auth/react";
import ProfileModal from "../components/modals/ProfileModal";
import ProfileCreationForm from "../components/profile/visitor-profiles/ProfileCreationForm";
import Swal from "sweetalert2";
import { signOut } from "next-auth/react";
import "./DashboardClient.css";
import { Tooltip } from "react-tooltip";
import { useSidebarContext } from "../context/SidebarContext";
import { useThemeContext } from "../context/ThemeContext";

export default function DashboardClient() {
  const { setBreadcrumb } = useBreadcrumb();
  const { data: session } = useSession();

  const [showModal, setShowModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const { setIsCollapsed } = useSidebarContext();
  const { setTheme } = useThemeContext();

  const [settings, setSettings] = useState({
    theme: "light",
    sidebarState: "expanded",
  });

  const employeeData = {
    number: session?.user?.profile?.no || "",
    nationalId: session?.user?.profile?.identificationDocumentNo || "",
    mobilePhone: session?.user?.profile?.phoneNo || "",
  };

  useEffect(() => {
    setBreadcrumb([]);

    // Check if this is user's first visit
    const hasVisited = localStorage.getItem("portal_visited");
    if (!hasVisited) {
      setIsFirstVisit(true);
      localStorage.setItem("portal_visited", "true");
      // Show settings panel after a short delay for first-time users
      setTimeout(() => {
        setShowSettings(true);
      }, 2000);
    }

    // Load saved settings
    const savedSettings = localStorage.getItem("portal_settings");
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      setSettings(parsed);
      applySettings(parsed);
    }
  }, [setBreadcrumb]);

  useEffect(() => {
    if (session?.needsProfileSetup) {
      setShowModal(true);
    }
  }, [session]);

  const applySettings = (newSettings) => {
    setTheme(newSettings.theme);
    setIsCollapsed(newSettings.sidebarState === "collapsed");
  };

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    applySettings(newSettings);
    localStorage.setItem("portal_settings", JSON.stringify(newSettings));
  };

  const handleModalClose = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will log you out of the session.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#d33",
    }).then((result) => {
      if (result.isConfirmed) {
        signOut({ callbackUrl: "/" });
      }
    });
  };

  return (
    <>
      <div className="page-content">
        <div className="container-fluid px-3">
          {/* Welcome Banner for First-time Users */}
          {isFirstVisit && (
            <div
              className="alert alert-info alert-dismissible fade show mb-3"
              role="alert"
            >
              <div className="d-flex align-items-center">
                <i className="iconoir-celebration me-2 fs-5"></i>
                <div>
                  <strong>Welcome to your Portal!</strong>
                  <p className="mb-0 small">
                    Customize your experience using the settings panel. We've
                    opened it for you to get started.
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="btn-close"
                data-bs-dismiss="alert"
              ></button>
            </div>
          )}

          <div className="row my-2 justify-content-center gx-2 gx-md-2 gx-lg-2 gx-xl-3 extra-wide-gutter">
            <div className="col-md-6 col-lg-4">
              <AdvanceStatsCard employee={employeeData} />
            </div>
            <div className="col-md-6 col-lg-4">
              <QuickActionsCard />
            </div>
            <div className="col-md-6 col-lg-4">
              <DashboardProfile />
            </div>
          </div>
        </div>

        <ProfileModal
          show={showModal}
          onClose={handleModalClose}
          backdrop="static"
          keyboard={false}
          title={`${session?.user?.email}'s Profile Setup`}
          size="lg"
          closable={true}
        >
          <ProfileCreationForm
            onSuccess={() => {
              setShowModal(false);
            }}
          />
        </ProfileModal>
      </div>
      <div className="settings-fab-container">
        <button
          className={`btn settings-fab ${showSettings ? "active" : ""}`}
          onClick={() => setShowSettings(!showSettings)}
          data-tooltip-id="portal-settings-tooltip"
          data-tooltip-content="Portal Settings"
        >
          <i className={`iconoir-settings ${showSettings ? "rotate" : ""}`}></i>
        </button>

        <Tooltip id="portal-settings-tooltip" place="left" />
      </div>
      <div className={`settings-panel ${showSettings ? "show" : ""}`}>
        <div className="settings-panel-header">
          <h5 className="mb-0">
            <i className="iconoir-settings me-2"></i>
            Portal Settings
          </h5>
          <button
            className="btn btn-sm btn-outline-light"
            onClick={() => setShowSettings(false)}
          >
            <i className="iconoir-xmark"></i>
          </button>
        </div>

        <div className="settings-panel-body">
          {/* Theme Settings */}
          <div className="setting-group">
            <div className="setting-header">
              <i className="iconoir-color-wheel me-2"></i>
              <span>Theme Preference</span>
            </div>
            <div className="setting-options">
              <div className="theme-options">
                <div
                  className={`theme-option ${
                    settings.theme === "light" ? "active" : ""
                  }`}
                  onClick={() => updateSetting("theme", "light")}
                >
                  <div className="theme-preview light"></div>
                  <span>Light</span>
                </div>
                <div
                  className={`theme-option ${
                    settings.theme === "dark" ? "active" : ""
                  }`}
                  onClick={() => updateSetting("theme", "dark")}
                >
                  <div className="theme-preview dark"></div>
                  <span>Dark</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar Settings */}
          <div className="setting-group">
            <div className="setting-header">
              <i className="iconoir-menu-scale me-2"></i>
              <span>Sidebar Layout</span>
            </div>
            <div className="setting-options">
              <div className="form-check form-switch">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="sidebarCollapsed"
                  checked={settings.sidebarState === "collapsed"}
                  onChange={(e) =>
                    updateSetting(
                      "sidebarState",
                      e.target.checked ? "collapsed" : "expanded"
                    )
                  }
                />
                <label className="form-check-label" htmlFor="sidebarCollapsed">
                  Collapse sidebar by default
                </label>
              </div>
            </div>
          </div>
          {/* Reset Settings */}
          <div className="setting-group">
            <button
              className="btn btn-outline-danger btn-sm w-100"
              onClick={() => {
                const defaultSettings = {
                  theme: "light",
                  sidebarState: "expanded",
                  compactMode: false,
                  animations: true,
                };
                setSettings(defaultSettings);
                applySettings(defaultSettings);
                localStorage.setItem(
                  "portal_settings",
                  JSON.stringify(defaultSettings)
                );
              }}
            >
              <i className="iconoir-refresh me-2"></i>
              Reset to Defaults
            </button>
          </div>
        </div>

        <div className="settings-panel-footer">
          <small className="text-muted">
            <i className="iconoir-info-circle me-1"></i>
            Settings are saved automatically
          </small>
        </div>
      </div>

      {/* Settings Panel Backdrop */}
      {showSettings && (
        <div
          className="settings-backdrop"
          onClick={() => setShowSettings(false)}
        ></div>
      )}
    </>
  );
}
