"use client";

import React, { useState, useCallback } from "react";
import { XCircle } from "lucide-react";
import Swal from "sweetalert2";
import {codeUnit, createResource, deleteResource} from "@/app/lib/api/http";
import { downloadFileFromBase64 } from "@/app/utils/downloadBase64";
import {OnboardingRequest, Profile} from "@/app/types/profiles";
import OnboardingForm from "@/app/components/onboarding/forms/OnboardingForm";

interface ProfileAttachment {
    no: string;
    lineNo: number | null;
    documentCode: string;
    attachment: string;
    attachedDate: string;
    relatedRecordId: string;
}

interface StageDocumentChecklistItem {
    documentIDCode: string;
    description: string;
}

interface DependantsTabProps {
    onboardingRequest: OnboardingRequest;
    profile: Profile;
    uploadedAttachments?: Record<string, any>;
    onSubmit: () => void;
}

const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
};

export default function DependantsTab({ onboardingRequest, profile, uploadedAttachments, onSubmit}: DependantsTabProps) {
    const [loading, setLoading] = useState(false);

    const manageAttachment = useCallback(async (attachmentData: ProfileAttachment) => {
        setLoading(true);
        try {
            const res = await createResource('profileAttachments', {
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

            onSubmit()
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Error saving attachment";
            Swal.fire('Error', message, 'error');
        } finally {
            setLoading(false);
        }
    }, [onSubmit]);

    const handleFileUpload = useCallback(async (file: File, documentCode: string) => {
        try {
            const base64String = await fileToBase64(file);
            const base64Data = base64String.split(",")[1];

            if (!base64Data) {
                throw new Error("Invalid file data");
            }

            await manageAttachment({
                no: 'documentNo',
                lineNo: null,
                documentCode,
                attachment: base64Data,
                attachedDate: new Date().toISOString(),
                relatedRecordId: profile.id,
            });
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "File upload failed";
            Swal.fire("Error", message, "error");
        }
    }, [manageAttachment, profile.id]);

    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>, documentCode: string) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await handleFileUpload(file, documentCode);
    }, [handleFileUpload]);

    const downloadForm = async ( fileName: string) => {
        try {
            setLoading(true)
            const res = await codeUnit("getForm25", {
                data: {
                    "docNo": onboardingRequest.travelRequestNo,
                    "employeeNo": profile.no,
                }
            });

            if (res.error) {
                throw new Error(res.error.message);
            }
            downloadFileFromBase64(res?.value, fileName);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Failed to download file";
            console.error("Error downloading file:", message);
            Swal.fire('Error', message, 'error');
        } finally {
            setLoading(false)
        }
    };

    const handleDownload = async(base64, fileName) => {
        downloadFileFromBase64(base64, fileName);
    }

    const handleDelete = async (docId) => {
        try {
            setLoading(true)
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
            setLoading(false)
        }
    }

    const handleDownloadForm25 = () => downloadForm('Form 25');

    return (
        <div className="card">
            <div className="card-body pt-2">
                <div className="d-flex justify-content-between mb-3">
                    <p>Current stage: <strong>{onboardingRequest.currentStage}</strong></p>
                    {/*<button*/}
                    {/*    type="button"*/}
                    {/*    className="btn btn-outline-danger btn-sm me-4"*/}
                    {/*    title="Download attachment"*/}
                    {/*    onClick={handleDownloadForm25}*/}
                    {/*    disabled={loading}*/}
                    {/*>*/}
                    {/*    {loading && <SectionLoader size={16} classes={'button-icon'} />}*/}
                    {/*    Download Form 25*/}
                    {/*</button>*/}
                </div>

                <div className="row">
                    <OnboardingForm onboardingRequest={onboardingRequest} onSubmit={onSubmit}/>
                </div>

                <div className="mt-4 pt-4 border-top border-gray-100">
                    <p className=""><strong>Onboarding attachments</strong></p>
                    {onboardingRequest.stageDocumentChecklist?.map((item) => {
                        const documentAttachments = uploadedAttachments[item.documentIDCode] || [];

                        return (

                                <div key={item.documentIDCode} className="mb-4 row">
                                    <div className="col-md-4">
                                        <p className="card-title">{item.description}</p>
                                        <div>
                                            <input
                                                type="file"
                                                disabled={loading}
                                                accept=".pdf,.jpg,.jpeg,.png"
                                                className="form-control form-control-sm"
                                                onChange={(e) => handleFileChange(e, item.documentIDCode)}
                                            />
                                        </div>
                                    </div>

                                    <div className="col-md-8">
                                        <p className="card-title">Upload {item.description}</p>
                                        {documentAttachments.length > 0 ? (
                                            <div className="d-flex flex-wrap gap-2">
                                                {documentAttachments.map((attachment) => (
                                                    <div key={attachment.id} className="mb-2">
                                                        <div className="btn-group">
                                                            <button
                                                                type="button"
                                                                onClick={() => handleDownload(attachment, item.documentIDCode)}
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
                    })}
                </div>
            </div>
        </div>
    );
}