"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useSession } from "next-auth/react";
import { Trash2, User } from "lucide-react";
import Swal from "sweetalert2";
import CustomModal from "../../modals/CustomModal";
import DependantForm from "../../profile/tabs/DependantForm";
import SanitizedDataTable from "../../tables/SanitizedDataTable";
import { codeUnit, createResource } from "@/app/lib/api/http";
import { downloadFileFromBase64 } from "@/app/utils/downloadBase64";
import { Dependant } from "@/app/types/profiles";
import SectionLoader from "@/app/components/loaders/SectionLoader";

interface ProfileAttachment {
    no: string;
    lineNo: number;
    documentCode: string;
    attachment: string;
    attachedDate: string;
    relatedRecordId: string;
}

interface DependentDocument {
    // Define the structure of your dependentDocuments prop
    [key: string]: any;
}

interface AttachmentsProps {
    dependants: Dependant[];
    setDependants: React.Dispatch<React.SetStateAction<Dependant[]>>;
    dependentDocuments?: DependentDocument[];
    requestDocNo?: string;
}

const initialDependantState: Dependant = {
    name: "",
    relation: "",
    countryOfOrigin: "",
    dob: "",
    gender: "",
    lineNo: 0,
    profileNo: "",
    passportNo: "",
    passportIssueDate: "",
    passportExpiryDate: "",
    passportPlaceofIssue: ""
};

export default function Attachments({
                                        dependants,
                                        setDependants,
                                        dependentDocuments,
                                        requestDocNo,
                                    }: AttachmentsProps) {
    const { data: session } = useSession();
    const [showModal, setShowModal] = useState(false);
    const [newDependant, setNewDependant] = useState<Dependant>(initialDependantState);
    const [selectedDependant, setSelectedDependant] = useState<Dependant>(null);
    const [loading, setLoading] = useState(false);

    const profileNo = session?.user?.profile?.no;

    const handleNewFieldChange = (field: keyof Dependant, value: string) => {
        setNewDependant(prev => ({ ...prev, [field]: value }));
    };

    const refreshDependants = useCallback(async () => {
        if (!profileNo) return;
        try {
            const res = await fetch(`/api/bc/users/dependants?employeeNo=${profileNo}`);
            const result = await res.json();
            if (res.ok && Array.isArray(result?.data?.value)) {
                setDependants(result.data.value);
            } else {
                console.warn("Failed to reload dependants:", result?.error);
                throw new Error(result?.error?.message || "Failed to load dependants");
            }
        } catch (error) {
            console.error("Error fetching updated dependants:", error);
            Swal.fire("Error", "Failed to refresh dependants", "error");
        }
    }, [profileNo, setDependants]);

    // const handleSaveDependant = useCallback(async () => {
    //     if (!profileNo) return;
    //
    //     const payload: Dependant = {
    //         ...newDependant,
    //         profileNo,
    //     };
    //
    //     try {
    //         setLoading(true);
    //         const res = await fetch("/api/bc/users/dependants/create", {
    //             method: "POST",
    //             headers: { "Content-Type": "application/json" },
    //             body: JSON.stringify(payload),
    //         });
    //
    //         const result = await res.json();
    //
    //         if (!res.ok) {
    //             const errorMessage = result.error?.message || "Failed to save dependant";
    //             throw new Error(errorMessage);
    //         }
    //
    //         await refreshDependants();
    //         setShowModal(false);
    //         setNewDependant(initialDependantState);
    //         Swal.fire("Success", "Dependant saved successfully", "success");
    //     } catch (error: unknown) {
    //         const message = error instanceof Error ? error.message : "Something went wrong";
    //         Swal.fire("Error", message, "error");
    //     } finally {
    //         setLoading(false);
    //     }
    // }, [newDependant, profileNo, refreshDependants]);

    const removeDependant = useCallback(async (dependant: Dependant) => {
        if (!dependant?.profileNo || dependant.lineNo === undefined) return;

        const confirmed = await Swal.fire({
            title: "Are you sure?",
            text: `Delete ${dependant.name}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
        });

        if (!confirmed.isConfirmed) return;

        try {
            const res = await fetch("/api/bc/users/dependants/delete", {
                method: "DELETE",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    profileNo: dependant.profileNo,
                    lineNo: dependant.lineNo,
                }),
            });

            const result = await res.json();

            if (!res.ok) {
                throw new Error(result.error?.message || "Failed to delete dependant");
            }

            setDependants(prev => prev.filter(d => d.lineNo !== dependant.lineNo));
            Swal.fire("Deleted!", "Dependant removed successfully", "success");
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Deletion failed";
            Swal.fire("Error", message, "error");
        }
    }, [dependants, setDependants]);

    const downloadForm = useCallback(async (dependant: Dependant) => {
        try {
            setLoading(true);
            const res = await codeUnit('getForm28', {
                data: {
                    docNo: requestDocNo,
                    employeeNo: profileNo,
                    dependantLineNo: dependant.lineNo
                }
            });

            if (res.error) {
                throw new Error(res.error.message);
            }
            downloadFileFromBase64(res?.value, "Form28");
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Download failed";
            Swal.fire('Error', message, 'error');
        } finally {
            setLoading(false);
        }
    }, [requestDocNo, profileNo]);

    const fileToBase64 = useCallback((file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = error => reject(error);
        });
    }, []);

    const manageAttachment = useCallback(async (attachmentData: ProfileAttachment) => {
        setLoading(true);
        try {
            const res = await createResource('travelAttachments', {
                data: attachmentData
            });

            if (res.error) throw new Error(res.error.message);
            if (!res) throw new Error("Attachment not saved");

            Swal.fire("Success", "Document uploaded successfully", "success");
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Upload failed";
            Swal.fire('Error', message, 'error');
        } finally {
            setLoading(false);
        }
    }, []);

    const handleFileUpload = useCallback(async (file: File, dependant: Dependant) => {
        try {
            const base64String = await fileToBase64(file);
            const base64Data = base64String.split(",")[1];
            if (!base64Data) throw new Error("Invalid file data");
            console.log('dependentDocuments', dependentDocuments)

            await manageAttachment({
                no: "documentNo",
                lineNo: dependant.lineNo,
                documentCode: dependant.relation === "Child" ? "BIRTH/GUARDIAN" : "MARRIAGE CERTS",
                attachment: base64Data,
                attachedDate: new Date().toISOString(),
                relatedRecordId: dependant.id,
            });
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Upload failed";
            Swal.fire("Error", message, "error");
        }
    }, [fileToBase64, manageAttachment]);

    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>, dependant: Dependant) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await handleFileUpload(file, dependant);
    }, [handleFileUpload]);

    const editDependant = (row: Dependant) => {
        console.log('Dependant', row)
        setSelectedDependant(row)
        setShowModal(true)
    }

    const columns = useMemo(() => [
        {
            name: "Name",
            selector: (row: Dependant) => row.name,
            sortable: true,
        },
        {
            name: "Relationship",
            selector: (row: Dependant) => row.relation,
            sortable: true,
        },
        {
            name: "Nationality",
            selector: (row: Dependant) => row.countryOfOrigin,
            sortable: true,
        },
        {
            name: "Gender",
            selector: (row: Dependant) => row.gender ?? "-",
        },
        ...(requestDocNo ? [
        {
            name: "Upload Attachment",
            cell: (row: Dependant) => (
                <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    className="form-control form-control-sm"
                    onChange={(e) => handleFileChange(e, row)}
                    disabled={loading}
                />
            ),
            ignoreRowClick: true,
        },
        {
            name: "Form 28",
            cell: (row: Dependant) => (
                <>
                    <button
                        type="button"
                        onClick={() => downloadForm(row)}
                        className="btn btn-outline-danger btn-sm"
                        disabled={loading}
                    >
                        {loading && <SectionLoader size={16} />}
                        Download Form 28
                    </button>
                </>

            ),
            ignoreRowClick: true,
        },
        ] : []),

        {
            name: "Action",
            cell: (row: Dependant) => (
                <>
                    <button
                        className="text-primary border-0 bg-transparent"
                        onClick={() => editDependant(row)}
                        title="Edit"
                    >
                        <i className="las la-pen fs-18" />
                    </button>
                    <button
                        className="btn btn-sm btn-primary ms-2"
                        onClick={() => removeDependant(row)}
                        title="Delete"
                        disabled={loading}
                    >
                        <Trash2 size={16} />
                    </button>
                </>

            ),
            ignoreRowClick: true,
            width: "100px",
        },
    ], [handleFileChange, downloadForm, removeDependant, loading, loading]);

    return (
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h4 className="card-title mb-0">Dependants</h4>
                <button
                    className="btn btn-sm btn-danger"
                    onClick={() => setShowModal(true)}
                    disabled={loading}
                >
                    + Add Dependant
                </button>
            </div>

            <div className="card-body pt-2">
                <SanitizedDataTable
                    title=""
                    columns={columns}
                    data={dependants}
                    loading={false}
                    searchPlaceholder="Search dependants..."
                />
            </div>

            <CustomModal
                show={showModal}
                onClose={() => {
                    setShowModal(false);
                    setSelectedDependant(null);
                }}
                title={selectedDependant ? "Edit Dependant" : "Add Dependant"}
                size="lg"
                titleIcon={<User size={18} className="text-white" />}
            >
                <DependantForm
                    form={selectedDependant || newDependant}
                    onChange={handleNewFieldChange}
                    onCancel={() => {
                        setShowModal(false);
                        setSelectedDependant(null);
                    }}
                    onSubmitSuccess={() => {
                        refreshDependants();
                        setShowModal(false);
                        setSelectedDependant(null);
                        setNewDependant(initialDependantState);
                    }}
                    loading={loading}
                    dependant={selectedDependant}
                />
            </CustomModal>
        </div>
    );
}