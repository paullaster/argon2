"use client";

import { useEffect, useState } from "react";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";
import { useSession } from "next-auth/react";
import { getResource } from "@/app/lib/api/http";
import { toast } from "react-toastify";
import OnboardingTabs from "@/app/components/onboarding/OnboardingTabs";
import { Dependant, OnboardingRequest, Profile } from "@/app/types/profiles";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function OnboardingClient() {
    const { setBreadcrumb } = useBreadcrumb();
    const { data: session, status: sessionStatus } = useSession();
    const [dependants, setDependants] = useState<Dependant[]>([]);
    const [onboardingRequest, setOnboardingRequest] = useState<OnboardingRequest>({
        travelRequestNo: '',
        currentStage: '',
        stageDocumentChecklist: [],
    });
    const [loading, setLoading] = useState(true);

    const profile = session?.user?.profile as Profile | undefined;
    const profileNo = profile?.no || "";
    const profileType = profile?.type || "";

    // Set breadcrumb on mount
    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "Onboarding", path: "/dashboard/onboarding" },
        ]);
    }, [setBreadcrumb]);

    // Fetch all required data
    useEffect(() => {
        if (!profileNo) {
            if (sessionStatus === "authenticated") {
                setLoading(false);
            }
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                await Promise.all([
                    fetchDependants(),
                    fetchOnboardingRequest(),
                ]);
            } catch (error) {
                console.error("Error fetching data:", error);
            } finally {
                setLoading(false);
            }
        };

        const fetchOnboardingRequest = async () => {
            try {
                const res = await getResource("nonResidentOnboarding", {
                    params: {
                        filters: { employeeNo: profileNo },
                        $expand: "*",
                    },
                });

                if (res?.error) {
                    throw new Error(res.error.message);
                }

                setOnboardingRequest(res.value?.at(0) || {});
            } catch (error) {
                console.error("Error fetching onboarding request:", error);
                toast.error("Failed to load onboarding data");
            }
        };

        const fetchDependants = async () => {
            try {
                const res = await getResource('profileDependants', {
                    params: { filters: { profileNo } }
                });

                if (res?.error) {
                    throw new Error(res.error.message);
                }

                if (Array.isArray(res?.value)) {
                    setDependants(res.value);
                }
            } catch (error) {
                console.error("Error fetching dependants:", error);
                toast.error("Failed to load dependants");
            }
        };

        fetchData();
    }, [profileNo, profileType, sessionStatus]);

    if (loading || sessionStatus === "loading") {
        return (
            <div className="page-content">
                <div className="container-xxl">
                    <div className="row mt-4">
                        <div className="col-12">
                            <div className="card">
                                <div className="card-body">
                                    <Skeleton height={40} className="mb-4" />
                                    <div className="d-flex gap-4 mb-4">
                                        <Skeleton width={120} height={40} />
                                        <Skeleton width={120} height={40} />
                                        <Skeleton width={120} height={40} />
                                    </div>
                                    <div className="row">
                                        <div className="col-md-6">
                                            <Skeleton height={300} />
                                        </div>
                                        <div className="col-md-6">
                                            <Skeleton height={300} />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-content">
            <div className="container-xxl">
                <div className="row mt-4">
                    <OnboardingTabs
                        dependants={dependants}
                        setDependants={setDependants}
                        onboardingRequest={onboardingRequest}
                        profile={profile}
                    />
                </div>
            </div>
        </div>
    );
}