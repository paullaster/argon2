"use client";

import React, { useState, useMemo } from "react";
import classNames from "classnames";
import Attachments from "./tabs/Attachments";
import DependantsTab from "./tabs/Dependants";
import {Certification, Dependant, Experience, OnboardingRequest, Profile} from "@/app/types/profiles";
import Experiences from "@/app/components/onboarding/tabs/Experiences";
import Certifications from "@/app/components/onboarding/tabs/Certifications";
import Dependants from "./tabs/Dependants";

interface Tab {
    id: string;
    label: string;
}

export default function OnboardingTabs({
                                           dependants,
                                           experiences,
                                           certifications,
                                           setDependants,
                                           onboardingRequest,
                                           profile,
                                           uploadedAttachments,
                                           onSubmit
                                       }: OnboardingTabsProps) {
    const [activeTab, setActiveTab] = useState<string>("profile-attachments");

    const availableTabs: Tab[] = useMemo(
        () => [
            { id: "profile-attachments", label: "Onboarding Details" },
            { id: "profile-experiences", label: "Work Experiences" },
            { id: "profile-certifications", label: "Certifications" },
            { id: "dependants", label: "Dependants" },
        ],
        []
    );

    const dependentDocuments = useMemo(
        () =>
            onboardingRequest?.stageDocumentChecklist?.filter(
                (doc) => doc.documentIDCode === "PHOTO"
            ) || [],
        [onboardingRequest?.stageDocumentChecklist]
    );

    const renderTabContent = () => {
        switch (activeTab) {
            case "profile-attachments":
                return (
                    <Attachments
                        onboardingRequest={onboardingRequest}
                        profile={profile}
                        uploadedAttachments={uploadedAttachments}
                        onSubmit={onSubmit}
                    />
                );
            case "profile-experiences":
                return (
                    <Experiences
                        experiences={experiences}
                        onSubmit={onSubmit}
                    />
                );
            case "profile-certifications":
                return (
                    <Certifications
                        certifications={certifications}
                        onSubmit={onSubmit}
                    />
                );
            case "dependants":
                return (
                    <Dependants
                        dependants={dependants}
                        setDependants={setDependants}
                        requestDocNo={onboardingRequest.no}
                        dependentDocuments={dependentDocuments}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div className="col-md-12">
            <ul className="nav nav-tabs mb-3" role="tablist">
                {availableTabs.map((tab) => (
                    <li className="nav-item" role="presentation" key={tab.id}>
                        <button
                            className={classNames("nav-link fw-medium", {
                                active: activeTab === tab.id,
                            })}
                            onClick={() => setActiveTab(tab.id)}
                            role="tab"
                            aria-selected={activeTab === tab.id}
                        >
                            {tab.label}
                        </button>
                    </li>
                ))}
            </ul>

            <div className="tab-content">
                <div className="tab-pane fade show active">{renderTabContent()}</div>
            </div>
        </div>
    );
}

interface OnboardingTabsProps {
    dependants: Dependant[];
    experiences: Experience[];
    certifications: Certification[];
    setDependants: React.Dispatch<React.SetStateAction<Dependant[]>>;
    onboardingRequest: OnboardingRequest;
    profile: Profile;
    uploadedAttachments: Record<string, any>;
    onSubmit: () => void
}