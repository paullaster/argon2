"use client";

import { useEffect, startTransition } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { usePageLoader } from "../../context/PageLoaderContext";

export default function AuthCallbackPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { actions } = usePageLoader();
  const { dispatcher } = actions;

  const handleNavigate = (href: string) => {
    dispatcher({
      type: "PATCH_LOADING_STATE",
      payload: { loading: true, message: "Redirecting..." },
    });

    startTransition(() => {
      router.replace(href);
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: false, message: "" },
      });
    });
  };

  const storeUserProfileInSession = (profile: any) => {
    try {
      // Store user profile data in sessionStorage
      sessionStorage.setItem(
        "userProfile",
        JSON.stringify({
          no: profile.no,
          referenceNo: profile.referenceNo,
          type: profile.type,
          firstName: profile.firstName,
          middleName: profile.middleName,
          lastName: profile.lastName,
          email: profile.eMail,
          gender: profile.gender,
          title: profile.title,
          dateOfBirth: profile.dateOfBirth,
          countryRegionCode: profile.countryRegionCode,
          city: profile.city,
          postCode: profile.postCode,
          phoneNo: profile.phoneNo,
          passportIDNo: profile.passportIDNo,
          citizenNonCitizen: profile.citizenNonCitizen,
          status: profile.status,
          activated: profile.activated,
        })
      );
    } catch (error) {
      console.error("Error storing user profile in session:", error);
    }
  };

  useEffect(() => {
    if (status === "loading") return;

    const loginAttempt = sessionStorage.getItem("loginAttempt");
    if (!loginAttempt) return;

    sessionStorage.removeItem("loginAttempt");

    // Check if there was an API error (should go to 500 page)
    if (session?.error) {
      handleNavigate("/error-pages/500");
      return;
    }

    // Check if user profile exists
    if (session?.user?.profile) {
      // User found - store profile data and go to dashboard
      storeUserProfileInSession(session.user.profile);
      handleNavigate("/dashboard");
    } else if (session?.needsProfileSetup) {
      // API worked but no user data found - go to dashboard with profile setup needed
      // Clear any existing profile data
      sessionStorage.removeItem("userProfile");
      handleNavigate("/dashboard");
    } else {
      // Fallback - go to dashboard without profile data
      sessionStorage.removeItem("userProfile");
      handleNavigate("/dashboard");
    }
  }, [status, session]);

  return null;
}
