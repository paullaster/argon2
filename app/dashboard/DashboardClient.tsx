"use client";

import { useEffect, useState } from "react";
import QuickActionsCard from "../components/dashboard/cards/QuickActionsCard";
import DashboardProfile from "../components/dashboard/cards/DashboardProfile";
import AdvanceStatsCard from "../components/leave/AdvanceStatsCard";
import { useSession } from "next-auth/react";
import ProfileModal from "../components/modals/ProfileModal";
import ProfileCreationForm from "../components/profile/visitor-profiles/ProfileCreationForm";
import Swal from "sweetalert2";
import { signOut } from "next-auth/react";
import "./DashboardClient.css";
import { getResource } from "../../app/lib/api/http";
import { toast } from "react-toastify";
import { OnboardingRequest } from "../../app/types/profiles";

export default function DashboardClient() {
  const { data: session } = useSession();

  const [showModal, setShowModal] = useState(false);
  const [isFirstVisit] = useState(false);
  const [onboardingRequest, setOnboardingRequest] =
    useState<OnboardingRequest | null>(null);

  const employeeData = {
    number: session?.user?.profile?.no || "",
    nationalId: session?.user?.profile?.identificationDocumentNo || "",
    mobilePhone: session?.user?.profile?.phoneNo || "",
  };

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
    </>
  );
}
