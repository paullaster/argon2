"use client";

import React, { useState, useMemo } from "react";
import classNames from "classnames";
import Attachments from "./tabs/Attachments";
import DependantsTab from "./tabs/Dependats";
import {codeUnit, getResource} from "@/app/lib/api/http";
import {downloadFileFromBase64} from "@/app/utils/downloadBas64";

interface Dependant {
    name: string;
    relation: string;
    countryOfOrigin: string;
    dob?: string;
    gender?: string;
}

interface OnboardingRequest {
    stageDocumentChecklist?: Array<{
        documentIDCode: string;
        [key: string]: any;
    }>;
    [key: string]: any;
}

interface Profile {
    [key: string]: any;
}

interface OnboardingTabsProps {
    dependants: Dependant[];
    setDependants: React.Dispatch<React.SetStateAction<Dependant[]>>;
    onboardingRequest: OnboardingRequest;
    profile: Profile;
}

interface Tab {
    id: string;
    label: string;
}

export default function OnboardingTabs({
                                           dependants,
                                           setDependants,
                                           onboardingRequest,
                                           profile,
                                       }: OnboardingTabsProps) {
    const [activeTab, setActiveTab] = useState<string>("profile-attachments");

    const availableTabs: Tab[] = useMemo(
        () => [
            { id: "profile-attachments", label: "Profile Attachments" },
            { id: "dependants", label: "Dependants" },
            { id: "profile-forms", label: "Down Forms 25 and 28" },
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

    const downLoadForm = async (docType) => {
        try{
            const res = await codeUnit(docType, {
                data: {
                    "docType": 2,//Travel Request document type: Non-Resident is "2"
                    "docNo": onboardingRequest.travelRequestNo
                }
            })

            if (res?.error) {
                console.error("Error fetching onboarding request:", res.error);
                return;
            }

            console.log('res', [...res?.value])
            downloadFileFromBase64(res?.value, "Introductory Letter");
        } catch (e) {
            console.error("Error loading onboarding request:", e.message);
        }
    }

    const renderTabContent = () => {
        switch (activeTab) {
            case "profile-attachments":
                return <Attachments onboardingRequest={onboardingRequest} profile={profile} />;
            case "dependants":
                return (
                    <DependantsTab
                        dependants={dependants}
                        setDependants={setDependants}
                        dependentDocuments={dependentDocuments}
                    />
                );
            case "profile-forms":
                return (
                    <div className="p-3">
                        <button
                            type="button"
                            className="btn btn-outline-danger btn-sm me-4"
                            title="Download attachment"
                            onClick={() => (downLoadForm('getForm25'))}
                        >
                            Download Form 25
                        </button>
                        <button
                            type="button"
                            onClick={() => (downLoadForm('getForm28'))}
                            className="btn btn-outline-danger btn-sm"
                            title="Download attachment"
                        >
                            Download Form 28
                        </button>
                    </div>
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
                <div className="tab-pane fade show active">
                    {renderTabContent()}
                </div>
            </div>
        </div>
    );
}