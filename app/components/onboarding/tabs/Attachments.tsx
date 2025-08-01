"use client";

import React, { useState, useCallback } from "react";
import { XCircle } from "lucide-react";
import Swal from "sweetalert2";
import { createResource, deleteResource } from "@/app/lib/api/http";
import { downloadFileFromBase64 } from "@/app/utils/downloadBase64";
import { Dependant, OnboardingRequest, Profile } from "@/app/types/profiles";
import OnboardingForm from "@/app/components/onboarding/forms/OnboardingForm";

interface ProfileAttachment {
    no: string;
    documentCode: string;
    attachment: string;
    attachedDate: string;
    fileName: string;
    relatedRecordId: string;
    lineNo?: number;
}

interface DependantsTabProps {
    onboardingRequest: OnboardingRequest;
    profile: Profile;
    uploadedAttachments?: Record<string, any>;
    onSubmit: () => void;
    dependants: Dependant[];
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

export default function DependantsTab({ onboardingRequest, profile, uploadedAttachments, onSubmit, dependants }: DependantsTabProps) {
    const [loading, setLoading] = useState(false);

    const manageAttachment = useCallback(async (attachmentData: ProfileAttachment, depedant?: Dependant) => {
        setLoading(true);
        try {
            const res = await createResource(depedant ?  'travelAttachments' : 'profileAttachments', {
                data: attachmentData
            });

            if (res.error) {
                throw new Error(res.error.message);
            }

            if (res) {
                Swal.fire('Success', "Document uploaded successfully", 'success');
            } else {
                throw new Error("No attachment was saved. Please try again.");
            }

            onSubmit();
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Error saving attachment";
            Swal.fire('Error', message, 'error');
        } finally {
            setLoading(false);
        }
    }, [onSubmit]);

    const handleFileUpload = useCallback(async (file: File, documentCode: string, dependant?: Dependant) => {
        try {
            const base64String = await fileToBase64(file);
            const base64Data = base64String.split(",")[1];

            if (!base64Data) {
                throw new Error("Invalid file data");
            }

            await manageAttachment({
                no: profile.no,
                documentCode,
                attachment: base64Data,
                fileName: file.name,
                lineNo: dependant ? dependant.lineNo : null,
                attachedDate: new Date().toISOString(),
                relatedRecordId: dependant ? dependant.id : profile.id,
            }, dependant);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "File upload failed";
            Swal.fire("Error", message, "error");
        }
    }, [manageAttachment, profile.no, profile.id]);

    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>, documentCode: string, dependant?: Dependant) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await handleFileUpload(file, documentCode, dependant);
    }, [handleFileUpload]);

    const handleDownload = async (base64: string, fileName: string) => {
        downloadFileFromBase64(base64, fileName);
    }

    const handleDelete = async (docId: string) => {
        try {
            setLoading(true);
            const res = await deleteResource("profileAttachments", {
                data: { keyID: docId },
                primaryKey: ['keyID']
            });

            if (res.error) {
                throw new Error(res.error.message);
            }

            Swal.fire('Deleted', "Document deleted successfully", 'success');
            onSubmit();
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Failed to download file";
            Swal.fire('Error', message, 'error');
        } finally {
            setLoading(false);
        }
    }

    // Filter dependants based on relation
    const childrenDependants = dependants?.filter(d => d.relation === 'Child') || [];
    const spouseDependants = dependants?.filter(d => d.relation === 'Spouse') || [];

    // Group documents by type
    const mainProfileDocuments = onboardingRequest.stageDocumentChecklist?.filter(
        item => !item.appliesToChildren && !item.appliesToSpouse
    ) || [];

    const childrenDocuments = onboardingRequest.stageDocumentChecklist?.filter(
        item => item.appliesToChildren
    ) || [];

    const spouseDocuments = onboardingRequest.stageDocumentChecklist?.filter(
        item => item.appliesToSpouse
    ) || [];

    const renderDocumentSection = (document: typeof mainProfileDocuments[0], dependant?: Dependant) => {
        const documentCode = document.documentIDCode;
        const documentAttachments = uploadedAttachments?.[documentCode] || [];

        return (
            <div key={documentCode} className="mb-4 row">
                <div className="col-md-4">
                    <p className="card-title">
                        {document.description}
                        {dependant && ` for ${dependant.name}`}
                    </p>
                    <div>
                        <input
                            type="file"
                            disabled={loading}
                            accept=".pdf,.jpg,.jpeg,.png,.docx"
                            className="form-control form-control-sm"
                            onChange={(e) => handleFileChange(e, documentCode, dependant)}
                        />
                    </div>
                </div>

                <div className="col-md-8">
                    <p className="card-title">Upload {document.description}</p>
                    {documentAttachments.length > 0 ? (
                        <div className="d-flex flex-wrap gap-2">
                            {documentAttachments.map((attachment) => (
                                <div key={attachment.id} className="mb-2">
                                    <div className="btn-group">
                                        <button
                                            type="button"
                                            onClick={() => handleDownload(attachment.attachment, attachment.fileName)}
                                            className="btn btn-outline-danger btn-sm"
                                            title="Download attachment"
                                            disabled={loading}
                                        >
                                            {attachment.fileName || "Download File"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDelete(attachment.keyID)}
                                            className="btn btn-danger dropdown-toggle dropdown-toggle-split"
                                            title="Delete attachment"
                                            disabled={loading}
                                        >
                                            <span className="me-1">delete</span>
                                            <XCircle size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-muted">No attachments uploaded yet</p>
                    )}
                </div>
            </div>
        );
    };

    return (
        <div className="card">
            <div className="card-body pt-2">
                <div className="d-flex justify-content-between mb-3">
                    <p>Current stage: <strong>{onboardingRequest.currentStage}</strong></p>
                </div>

                <div className="row">
                    <OnboardingForm onboardingRequest={onboardingRequest} onSubmit={onSubmit} />
                </div>

                <div className="mt-4 pt-4 border-top border-gray-100">
                    <p className=""><strong>Onboarding attachments</strong></p>

                    {/* Main profile documents */}
                    {mainProfileDocuments.length > 0 && (
                        <div className="mb-4">
                            <h5>Primary Applicant Documents</h5>
                            {mainProfileDocuments.map(document => renderDocumentSection(document))}
                        </div>
                    )}

                    {/* Children documents */}
                    {childrenDependants.length > 0 && childrenDocuments.length > 0 && (
                        <div className="mb-4">
                            <h5>Children Documents</h5>
                            {childrenDependants.map(dependant => (
                                <div key={`child-${dependant.id}`} className="mb-3">
                                    <h6>{dependant.name}</h6>
                                    {childrenDocuments.map(document => renderDocumentSection(document, dependant))}
                                </div>
                            ))}
                        </div>
                    )}

                    {/* Spouse documents */}
                    {spouseDependants.length > 0 && spouseDocuments.length > 0 && (
                        <div className="mb-4">
                            <h5>Spouse Documents</h5>
                            {spouseDependants.map(dependant => (
                                <div key={`spouse-${dependant.id}`} className="mb-3">
                                    <h6>{dependant.name}</h6>
                                    {spouseDocuments.map(document => renderDocumentSection(document, dependant))}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}