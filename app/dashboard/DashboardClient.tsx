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
import { useSidebarContext } from "../context/SidebarContext";
import { useThemeContext } from "../context/ThemeContext";
import SettingsPanel from "../components/settings/SettingsPanel";
import { getResource } from "../../app/lib/api/http";
import { toast } from "react-toastify";
import { OnboardingRequest } from "../../app/types/profiles";

export default function DashboardClient() {
  const { setBreadcrumb } = useBreadcrumb();
  const { data: session } = useSession();

  const [showModal, setShowModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isFirstVisit, setIsFirstVisit] = useState(false);
  const [onboardingRequest, setOnboardingRequest] =
    useState<OnboardingRequest | null>(null);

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
    const hasVisited = localStorage.getItem("portal_visited");
    if (!hasVisited) {
      setIsFirstVisit(true);
      localStorage.setItem("portal_visited", "true");
      setTimeout(() => {
        setShowSettings(true);
      }, 2000);
    }
    const savedSettings = localStorage.getItem("portal_settings");
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings);
      setSettings(parsed);
      console.log('settings', settings)
      applySettings(parsed);
    }
  }, [setBreadcrumb]);

  useEffect(() => {
    if (session?.needsProfileSetup) {
      setShowModal(true);
    }

    const fetchOnboardingRequest = async () => {
      try {
        const res = await getResource("nonResidentOnboarding", {
          params: {
            filters: { employeeNo: employeeData.number },
          },
        });

        if (res?.error) {
          throw new Error(res.error.message);
        }

        setOnboardingRequest(res.value?.at(0) ?? null);
        console.log("nonResidentOnboarding", res.value?.at(0));
      } catch (error) {
        console.error("Error fetching onboarding request:", error);
        toast.error("Failed to load onboarding data");
      }
    };

    if (employeeData.number) {
      fetchOnboardingRequest();
    }
  }, [session, employeeData.number]);

  const applySettings = (newSettings) => {
    setTheme(newSettings.theme);
    setIsCollapsed(newSettings.sidebarState === "collapsed");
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

  useEffect(() => {
    const fetchUserSettingsByEmail = async () => {
      try {
        const email = encodeURIComponent(session.user.email);
        const res = await fetch(`/api/settings/${email}`);
        const data = await res.json();

        if (res.ok) {
          console.log("✅ User Settings for:", session.user.email, data);
        } else {
          console.warn("⚠️ Settings fetch failed:", data.error);
        }
      } catch (error) {
        console.error("❌ Failed to fetch user settings by email:", error);
      }
    };

    if (session?.user?.email) {
      fetchUserSettingsByEmail();
    }
  }, [session?.user?.email]);

  return (
    <>
      <div className="page-content">
        <div className="container-fluid px-3">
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

          {onboardingRequest?.currentStage && (
            <div className="alert alert-danger" role="alert">
              You have an onboarding request, click{" "}
              <a href="/dashboard/onboarding" className="text-danger ms-1">
                here to upload documents
              </a>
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
          <ProfileCreationForm onSuccess={() => setShowModal(false)} />
        </ProfileModal>
      </div>

      <SettingsPanel
        showSettings={showSettings}
        setShowSettings={setShowSettings}
      />

      {showSettings && (
        <div
          className="settings-backdrop"
          onClick={() => setShowSettings(false)}
        ></div>
      )}
    </>
  );
}
