"use client";

import React, { useState, useCallback, useEffect } from "react";
import { XCircle } from "lucide-react";
import Swal from "sweetalert2";
import { createResource, deleteResource, getResource } from "@/app/lib/api/http";
import { downloadFileFromBase64 } from "@/app/utils/downloadBase64";
import { Dependant, OnboardingRequest, Profile, StageDocumentChecklist } from "@/app/types/profiles";
import OnboardingForm from "@/app/components/onboarding/forms/OnboardingForm";

interface ProfileAttachment {
    id?: string;
    keyID?: string;
    no: string;
    documentCode: string;
    attachment: string;
    attachedDate: string;
    fileName: string;
    relatedRecordId: string;
    lineNo?: number | null;
}

interface DependantsTabProps {
    onboardingRequest: OnboardingRequest;
    profile: Profile;
    uploadedAttachments?: Record<string, ProfileAttachment[]>;
    onSubmit: () => void;
    dependants: Dependant[];
}

type DependantAttachments = Record<number, ProfileAttachment[]>;

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

export default function DependantsTab({
                                          onboardingRequest,
                                          profile,
                                          uploadedAttachments = {},
                                          onSubmit,
                                          dependants = []
                                      }: DependantsTabProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isFetchingAttachments, setIsFetchingAttachments] = useState(false);
    const [dependantAttachments, setDependantAttachments] = useState<DependantAttachments>({});

    // Filter dependants and documents
    const childrenDependants = dependants.filter(d => d.relation === 'Child');
    const spouseDependants = dependants.filter(d => d.relation === 'Spouse');

    const mainProfileDocuments = onboardingRequest.stageDocumentChecklist?.filter(
        item => !item.appliesToChildren && !item.appliesToSpouse
    ) || [];

    const childrenDocuments = onboardingRequest.stageDocumentChecklist?.filter(
        item => item.appliesToChildren
    ) || [];

    const spouseDocuments = onboardingRequest.stageDocumentChecklist?.filter(
        item => item.appliesToSpouse
    ) || [];

    const manageAttachment = useCallback(async (attachmentData: ProfileAttachment, dependant?: Dependant) => {
        setIsLoading(true);
        try {
            const resourceType = dependant ? 'travelAttachments' : 'profileAttachments';
            const res = await createResource(resourceType, { data: attachmentData });

            if (res.error) throw new Error(res.error.message);
            if (!res) throw new Error("No attachment was saved. Please try again.");

            Swal.fire('Success', "Document uploaded successfully", 'success');
            onSubmit();
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Error saving attachment";
            Swal.fire('Error', message, 'error');
        } finally {
            setIsLoading(false);
        }
    }, [onSubmit]);

    const handleFileUpload = useCallback(async (file: File, documentCode: string, dependant?: Dependant) => {
        try {
            const base64String = await fileToBase64(file);
            const base64Data = base64String.split(",")[1];
            if (!base64Data) throw new Error("Invalid file data");

            await manageAttachment({
                no: profile.no,
                documentCode,
                attachment: base64Data,
                fileName: file.name,
                lineNo: dependant?.lineNo ?? null,
                attachedDate: new Date().toISOString(),
                relatedRecordId: dependant?.id ?? profile.id,
            }, dependant);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "File upload failed";
            Swal.fire("Error", message, "error");
        }
    }, [manageAttachment, profile.no, profile.id]);

    const handleFileChange = useCallback(
        (e: React.ChangeEvent<HTMLInputElement>, documentCode: string, dependant?: Dependant) => {
            const file = e.target.files?.[0];
            if (file) handleFileUpload(file, documentCode, dependant);
        },
        [handleFileUpload]
    );

    const handleDownload = (base64: string, fileName: string) => {
        downloadFileFromBase64(base64, fileName);
    };

    const handleDelete = async (docId: string, dependant: Dependant) => {
        setIsLoading(true);
        try {
            const res = await deleteResource(dependant ? "travelAttachments" : "profileAttachments", {
                data: { keyID: docId },
                primaryKey: ['keyID']
            });

            if (res.error) throw new Error(res.error.message);
            Swal.fire('Deleted', "Document deleted successfully", 'success');
            onSubmit();
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Failed to delete file";
            Swal.fire('Error', message, 'error');
        } finally {
            setIsLoading(false);
        }
    };

    const fetchDependantAttachments = useCallback(async (dependantLineNo: number) => {
        try {
            const res = await getResource('travelAttachments', {
                params: {
                    filters: {
                        no: profile.no,
                        lineNo: dependantLineNo
                    }
                }
            });

            if (res?.error) throw new Error(res.error.message);
            return Array.isArray(res?.value) ? res.value : [];
        } catch (error) {
            console.error(`Error fetching attachments for dependant ${dependantLineNo}:`, error);
            return [];
        }
    }, [profile.no]);

    const fetchAllDependantAttachments = useCallback(async () => {
        if (!dependants.length) return {};

        setIsFetchingAttachments(true);
        const attachmentsMap: DependantAttachments = {};

        try {
            await Promise.all(
                dependants.map(async (dependant) => {
                    if (dependant.lineNo === undefined) return;
                    const attachments = await fetchDependantAttachments(dependant.lineNo);
                    if (attachments.length) {
                        attachmentsMap[dependant.lineNo] = attachments;
                    }
                })
            );
            return attachmentsMap;
        } finally {
            setIsFetchingAttachments(false);
        }
    }, [dependants, fetchDependantAttachments]);

    useEffect(() => {
        const loadAttachments = async () => {
            const attachments = await fetchAllDependantAttachments();
            setDependantAttachments(attachments || {});
        };
        loadAttachments();
    }, [fetchAllDependantAttachments]);

    const renderDocumentSection = (document: StageDocumentChecklist, dependant?: Dependant) => {
        const documentCode = document.documentIDCode;
        const attachments = dependant
            ? dependantAttachments[dependant.lineNo!]?.filter(a => a.documentCode === documentCode) || []
            : uploadedAttachments[documentCode] || [];

        return (
            <div key={`${documentCode}-${dependant?.id}`} className="mb-4 row">
                <div className="col-md-4">
                    <p className="card-title">
                        {document.description}
                        {dependant && ` for ${dependant.name}`}
                    </p>
                    <input
                        type="file"
                        disabled={isLoading}
                        accept=".pdf,.jpg,.jpeg,.png,.docx"
                        className="form-control form-control-sm"
                        onChange={(e) => handleFileChange(e, documentCode, dependant)}
                    />
                </div>
                <div className="col-md-8">
                    <p className="card-title">Upload {document.description}</p>
                    {attachments.length > 0 ? (
                        <div className="d-flex flex-wrap gap-2">
                            {attachments.map((attachment) => (
                                <div key={attachment.id || attachment.keyID} className="mb-2">
                                    <div className="btn-group">
                                        <button
                                            type="button"
                                            onClick={() => handleDownload(attachment.attachment, attachment.fileName)}
                                            className="btn btn-outline-danger btn-sm"
                                            disabled={isLoading}
                                        >
                                            {attachment.fileName || "Download File"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => attachment.keyID && handleDelete(attachment.keyID, dependant)}
                                            className="btn btn-danger dropdown-toggle dropdown-toggle-split"
                                            disabled={isLoading}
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

                <OnboardingForm onboardingRequest={onboardingRequest} onSubmit={onSubmit} />

                <div className="mt-4 pt-4 border-top border-gray-100">
                    <h5>Onboarding attachments</h5>

                    {isFetchingAttachments ? (
                        <div className="text-center my-3">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading attachments...</span>
                            </div>
                        </div>
                    ): (
                        <>
                            {mainProfileDocuments.length > 0 && (
                                <div className="mb-4">
                                    <h6>Primary Applicant Documents</h6>
                                    {mainProfileDocuments.map(document => renderDocumentSection(document))}
                                </div>
                            )}

                            {childrenDependants.length > 0 && childrenDocuments.length > 0 && (
                                <div className="mb-4">
                                    <h6>Children Documents</h6>
                                    {childrenDependants.map(dependant => (
                                        <div key={`child-${dependant.id}`} className="mb-3">
                                            <h6>{dependant.name}</h6>
                                            {childrenDocuments.map(document => renderDocumentSection(document, dependant))}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {spouseDependants.length > 0 && spouseDocuments.length > 0 && (
                                <div className="mb-4">
                                    <h6>Spouse Documents</h6>
                                    {spouseDependants.map(dependant => (
                                        <div key={`spouse-${dependant.id}`} className="mb-3">
                                            <h6>{dependant.name}</h6>
                                            {spouseDocuments.map(document => renderDocumentSection(document, dependant))}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </>
                    ) }
                </div>
            </div>
        </div>
    );
}