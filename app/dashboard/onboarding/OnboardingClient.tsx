"use client";

import {useCallback, useEffect, useState} from "react";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";
import { useSession } from "next-auth/react";
import { getResource } from "@/app/lib/api/http";
import { toast } from "react-toastify";
import OnboardingTabs from "@/app/components/onboarding/OnboardingTabs";

interface Dependant {
    name: string;
    relation: string;
    countryOfOrigin: string;
    dob?: string;
    gender?: string;
}

export default function OnboardingClient() {
    const { setBreadcrumb } = useBreadcrumb();
    const { data: session, status } = useSession();
    const [dependants, setDependants] = useState<Dependant[]>([]);
    const [travelRequests, setTravelRequests] = useState<any[]>([]);
    const [onboardingRequest, setOnboardingRequest] = useState<Record<string, any>>({});

    const profile = session?.user?.profile;
    const profileNo = profile?.no || "";
    const profileType = profile?.type || "";

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "Onboarding", path: "/dashboard/Onboarding" },
        ]);
    }, [setBreadcrumb]);


    useEffect(() => {
        const fetchOnboardingRequest = async () => {
            try {
                const employeeNo = profileNo;

                if (!employeeNo) return;

                const res = await getResource("nonResidentOnboarding", {
                    params: {
                        filters: { employeeNo: employeeNo },
                        $expand: "*",
                    },
                });


                if (res?.error) {
                    console.error("Error fetching onboarding request:", res.error);
                    return;
                }

                console.log('res', [...res?.value])
                setOnboardingRequest(prevState => ({...prevState, ...res.value.at(0)}));
            } catch (error: any) {
                console.error("Error loading onboarding request:", error.message);
            }
        };
        const fetchDependants = async () => {
            if (!profileNo) return;

            try {
                const res = await getResource('profileDependants', {
                    params: {
                        filters: {
                            profileNo: profileNo
                        }
                    }
                })
                console.log('dependants', res)
                if (res && Array.isArray(res?.value)) {
                    setDependants(prevState => ([...prevState, ...res?.value]));
                } else {
                    console.warn("Failed to load dependants:", res?.error);
                }
            } catch (error) {
                console.error("Error fetching dependants:", error);
            }
        };

        const fetchVisitorTravelRequests = async () => {
            if (!profileNo || profileType !== "Visitor") return;

            try {
                const res = await getResource("travelRequests", {
                    params: {
                        filters: {
                            travellerNo: profileNo,
                        },
                    },
                });

                if (res.error) {
                    console.warn("Error fetching travel requests:", res.error);
                    toast.error(res.error.message);
                } else {
                    setTravelRequests([...res.value]);
                }
            } catch (error: any) {
                console.error("Error fetching travel requests!", error.message);
            }
        };

        fetchDependants();
        fetchVisitorTravelRequests();
        fetchOnboardingRequest()
    }, [status, profileNo, profileType]);

    return (
        <div className="page-content">
            <div className="container-xxl">
                <div className="row mt-4">
                    <OnboardingTabs dependants={dependants} setDependants={setDependants} onboardingRequest={onboardingRequest} profile={profile}/>
                </div>
            </div>
        </div>
    );
}
