"use client";

import React, {useState, useMemo, useCallback} from "react";
import { useSession } from "next-auth/react";
import {Download, XCircle} from "lucide-react";
import SanitizedDataTable from "../../tables/SanitizedDataTable";
import Swal from "sweetalert2";
import {createResource} from "@/app/lib/api/http";
import {ChecklistItem} from "@/app/types/ChecklistItem";
interface ProfileAttachment {
    no: string;
    lineNo: number;
    documentCode: string;
    attachment: string;
    attachedDate: string;
    relatedRecordId: string;
}


export default function DependantsTab() {
    const { data: session } = useSession();
    const [formData, setFormData] = useState({});
    const [successMessage, setSuccessMessage] = useState('');
    const [attachments, setAttachments] = useState([]);
    const [loading, setLoading] = useState(false);

    // Memoized file conversion utility
    const fileToBase64 = useCallback((file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    }, []);

    // Handle success messages with timeout
    const showSuccessMessage = useCallback((message: string) => {
        setSuccessMessage(message);
        const timer = setTimeout(() => setSuccessMessage(''), 2000);
        return () => clearTimeout(timer);
    }, []);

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
                // eslint-disable-next-line @typescript-eslint/no-unused-vars
                const { attachment, ...savedFile } = res;
                // setFormData(prev => ({
                //     ...prev,
                //     attachments: [...prev.attachments, savedFile],
                // }));
                showSuccessMessage("Saved!");
            } else {
                throw new Error("No attachment was saved. Please try again.");
            }
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Error saving attachment";
            Swal.fire('Error', message, 'error');
        } finally {
            setLoading(false);
        }
    }, [showSuccessMessage]);


    const handleFileUpload = useCallback(async (file: File, documentCode) => {
        try {
            const base64String = await fileToBase64(file);
            const base64Data = base64String.split(",")[1];

            if (!base64Data) {
                throw new Error("Invalid file data");
            }

            await manageAttachment({
                no:'documentNo',
                lineNo: 5,
                documentCode: documentCode,
                attachment: base64Data,
                attachedDate: new Date().toISOString(),
                relatedRecordId: "",
            });
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "File upload failed";
            Swal.fire("Error", message, "error");
        }
    }, [fileToBase64, manageAttachment,]);


    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>, documentCode: string) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await handleFileUpload(file, documentCode);
    }, [handleFileUpload]);

    return (
        <>
            <div className="card">
                <div className="card-body pt-2">
                    <div className="mb-4">
                        <div className="">
                            <p className="card-title">Academic papers</p>
                            <div className="">
                                <input
                                    type="file"
                                    onChange={(e) => handleFileChange(e, 'PASSPORT')}
                                    disabled={loading}
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    className="form-control form-control-sm"
                                    placeholder="Add attachment"
                                />
                            </div>
                        </div>

                        <div className="mt-3">
                            <div className="mb-2">
                                <div className="btn-group">
                                    <button
                                        type="button"
                                        onClick={() => (console.log('sdgs'))}
                                        className="btn btn-outline-danger btn-sm"
                                        title="Download attachment"
                                    >
                                        Download File
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => (console.log('sdgs'))}
                                        className="btn btn-danger dropdown-toggle dropdown-toggle-split"
                                        title="Delete attachment"
                                    >
                                        <span className="me-1">delete</span>
                                        <XCircle size={16} />
                                    </button>
                                </div>
                            </div>
                            <div className="">
                                <div className="btn-group">
                                    <button
                                        type="button"
                                        onClick={() => (console.log('sdgs'))}
                                        className="btn btn-outline-danger btn-sm"
                                        title="Download attachment"
                                    >
                                        Download File
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => (console.log('sdgs'))}
                                        className="btn btn-danger dropdown-toggle dropdown-toggle-split"
                                        title="Delete attachment"
                                    >
                                        <span className="me-1">delete</span>
                                        <XCircle size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="">
                        <p className="card-title">Passport size photos</p>
                    </div>
                </div>
            </div>
        </>
    );
}
