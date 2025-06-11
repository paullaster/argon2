"use client";

import { useState, useMemo } from "react";
import classNames from "classnames";
import Attachments from "./tabs/Attachments";
import DependantsTab from "./tabs/Dependats";

interface Dependant {
    name: string;
    relation: string;
    countryOfOrigin: string;
    dob?: string;
    gender?: string;
}

export default function OnboardingTabs({
                                        dependants,
                                        setDependants,
                                        onboardingRequest,
                                        profile,
                                    }: {
    dependants: Dependant[];
    setDependants: React.Dispatch<React.SetStateAction<Dependant[]>>;
    onboardingRequest;
    profile;
}) {

    const availableTabs = useMemo(() => {
        return [
            { id: "profile-attachments", label: "Profile Attachments" },
            { id: "dependants", label: "Dependants" }, // Always include this tab
            { id: "gallery", label: "Gallery" },
        ];
    }, []);

    const [activeTab, setActiveTab] = useState("profile-attachments");

    const dependentDocuments =
        onboardingRequest?.stageDocumentChecklist?.filter(
            (doc: any) => doc.documentIDCode === "BIRTH/GUARDIAN"
        ) || [];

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
                        >
                            {tab.label}
                        </button>
                    </li>
                ))}
            </ul>

            <div className="tab-content">
                {activeTab === "profile-attachments" && (
                    <div className="tab-pane fade show active">
                        <Attachments onboardingRequest={onboardingRequest} profile={profile}/>
                    </div>
                )}

                {activeTab === "dependants" && (
                    <div className="tab-pane fade show active">
                        <DependantsTab
                            dependants={dependants}
                            setDependants={setDependants}
                            dependentDocuments={dependentDocuments}
                        />
                    </div>
                )}

                {activeTab === "gallery" && (
                    <div className="tab-pane fade show active p-3" id="gallery">
                        <p className="text-muted">No content in gallery yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
