"use client";

import { useEffect, useState } from "react";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";
import { useSession } from "next-auth/react";
import { getResource } from "@/app/lib/api/http";
import { toast } from "react-toastify";
import OnboardingTabs from "@/app/components/onboarding/OnboardingTabs";
import {Certification, Dependant, Experience, OnboardingRequest, Profile} from "@/app/types/profiles";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";

export default function OnboardingClient() {
    const { setBreadcrumb } = useBreadcrumb();
    const { data: session, status: sessionStatus } = useSession();
    const [dependants, setDependants] = useState<Dependant[]>([]);
    const [experiences, setExperiences] = useState<Experience[]>([]);
    const [certifications, setCertifications] = useState<Certification[]>([]);
    const [onboardingRequest, setOnboardingRequest] = useState<OnboardingRequest>({});
    const [loading, setLoading] = useState(true);
    const [uploadedAttachments, setUploadedAttachments] = useState<Record<string, any>>({});
    const [activeTab, setActiveTab] = useState("profile-attachments");

    const profile = session?.user?.profile as Profile | undefined;
    const profileNo = profile?.no || "";
    const profileId = profile?.id;

    // Set breadcrumb on mount
    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "Onboarding", path: "/dashboard/onboarding" },
        ]);
    }, [setBreadcrumb]);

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

            return res.value?.at(0) || {};
        } catch (error) {
            console.error("Error fetching onboarding request:", error);
            toast.error("Failed to load onboarding data");
            return {};
        }
    };

    const fetchDependants = async () => {
        try {
            const res = await getResource('profileDependants', {
                params: {
                    filters: { profileNo },
                    // $orderby: 'SystemId desc'
                },
            });

            if (res?.error) {
                throw new Error(res.error.message);
            }

            return Array.isArray(res?.value) ? res.value : [];
        } catch (error) {
            console.error("Error fetching dependants:", error);
            toast.error("Failed to load dependants");
            return [];
        }
    };

    const fetchExperiences = async () => {
        try {
            const res = await getResource('profileExperiences', {
                params: {
                    filters: { profileNo },
                    // $orderby: 'SystemId desc'
                }
            });

            if (res?.error) {
                throw new Error(res.error.message);
            }

            return Array.isArray(res?.value) ? res.value : [];
        } catch (error) {
            console.error("Error fetching experiences:", error);
            toast.error("Failed to load experiences");
            return [];
        }
    };

    const fetchCertifications = async () => {
        try {
            const res = await getResource('profileCertifications', {
                params: {
                    filters: { profileNo },
                    // $orderby: 'SystemId desc'
                }
            });

            if (res?.error) {
                throw new Error(res.error.message);
            }

            return Array.isArray(res?.value) ? res.value : [];
        } catch (error) {
            console.error("Error fetching experiences:", error);
            toast.error("Failed to load experiences");
            return [];
        }
    };

    const fetchAttachments = async (documentIDCode: string) => {
        if (!profileId) return [];

        try {
            const res = await getResource('profileAttachments', {
                params: {
                    filters: {
                        relatedRecordId: profileId,
                        documentCode: documentIDCode
                    }
                }
            });

            if (res?.error) {
                throw new Error(res.error.message);
            }

            return Array.isArray(res?.value) ? res.value : [];
        } catch (error) {
            console.error(`Error fetching attachments for document ${documentIDCode}:`, error);
            return [];
        }
    };

    const fetchAllAttachments = async (documentChecklist: any[]) => {
        if (!documentChecklist?.length) return {};

        const attachmentsMap: Record<string, any> = {};

        console.log('documentChecklist', documentChecklist)

        await Promise.all(
            documentChecklist.map(async (doc) => {
                const attachments = await fetchAttachments(doc.documentIDCode);
                console.log('attachments', attachments)
                if (attachments.length) {
                    attachmentsMap[doc.documentIDCode] = attachments;
                }
            })
        );

        return attachmentsMap;
    };

    const loadData = async () => {
        try {
            setLoading(true);

            const [deps, onboardingReq, experience, certs] = await Promise.all([
                fetchDependants(),
                fetchOnboardingRequest(),
                fetchExperiences(),
                fetchCertifications(),
            ]);

            setDependants(deps);
            setOnboardingRequest(onboardingReq);
            setExperiences(experience)
            setCertifications(certs)

            // Fetch attachments only after onboarding request is set
            if (onboardingReq?.stageDocumentChecklist) {
                const attachments = await fetchAllAttachments(onboardingReq.stageDocumentChecklist);
                setUploadedAttachments(attachments);
            }
        } catch (error) {
            console.error("Error loading data:", error);
            toast.error("Failed to load required data");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (sessionStatus !== "authenticated") {
            if (sessionStatus === "unauthenticated") {
                setLoading(false);
            }
            return;
        }

        if (!profileNo) {
            setLoading(false);
            return;
        }

        loadData();
    }, [profileNo, profileId, sessionStatus]);

    if (loading || sessionStatus === "loading") {
        return <LoadingSkeleton />;
    }

    return (
        <div className="page-content">
            <div className="container-fluid">
                <div className="row mt-4">
                    <OnboardingTabs
                        activeTab={activeTab}
                        setActiveTab={setActiveTab}
                        dependants={dependants}
                        experiences={experiences}
                        certifications={certifications}
                        setDependants={setDependants}
                        onboardingRequest={onboardingRequest}
                        profile={profile}
                        uploadedAttachments={uploadedAttachments}
                        onSubmit={() => {
                            loadData()
                        }}
                    />
                </div>
            </div>
        </div>
    );
}

const LoadingSkeleton = () => (
    <div className="page-content">
        <div className="container-fluid">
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