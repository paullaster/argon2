"use client";

import React, { useState, useCallback, useMemo } from "react";
import { Trash2, User } from "lucide-react";
import Swal from "sweetalert2";
import CustomModal from "../../modals/CustomModal";
import DependantForm from "../../profile/tabs/DependantForm";
import SanitizedDataTable from "../../tables/SanitizedDataTable";
import { deleteResource } from "@/app/lib/api/http";
import { Dependant } from "@/app/types/profiles";

interface AttachmentsProps {
    dependants: Dependant[];
    setDependants: React.Dispatch<React.SetStateAction<Dependant[]>>;
    requestDocNo?: string;
    onSubmit: () => void;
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

export default function Dependants({
                                       dependants,
                                       setDependants,
                                       requestDocNo,
                                       onSubmit
                                   }: AttachmentsProps) {
    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [newDependant, setNewDependant] = useState<Dependant>(initialDependantState);
    const [selectedDependant, setSelectedDependant] = useState<Dependant | null>(null);
    const [loading, setLoading] = useState(false);


    const handleNewFieldChange = (field: keyof Dependant, value: string) => {
        setNewDependant(prev => ({ ...prev, [field]: value }));
    };

    const removeDependant = useCallback(async (dependant: Dependant) => {
        setLoading(true)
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
            const res = await deleteResource("profileDependants", {
                data: {
                    systemId: dependant.systemId,
                },
                primaryKey: [
                    "systemId",
                ],
            });

            if (res.error) {
                throw new Error(res.error?.message || "Failed to delete certification");
            }

            setDependants(prev => prev.filter(d => d.lineNo !== dependant.lineNo));
            Swal.fire("Deleted!", "Dependant removed successfully", "success");
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Deletion failed";
            Swal.fire("Error", message, "error");
        } finally {
            setLoading(false)
        }
    }, [setDependants]);

    const editDependant = (row: Dependant) => {
        // Create a new object with only the fields from initialDependantState
        const updatedDependant: Dependant = { ...initialDependantState };

        // Copy only the fields that exist in initialDependantState
        (Object.keys(initialDependantState) as Array<keyof Dependant>).forEach(key => {
            if (row[key] !== undefined) {
                // @ts-expect-error - TypeScript doesn't infer the key types correctly here
                updatedDependant[key] = row[key];
            }
        });

        setNewDependant(updatedDependant);
        setSelectedDependant(row);
        setIsEditing(true);
        setShowModal(true);
    };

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
    ], [removeDependant, loading, requestDocNo]);

    return (
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h4 className="card-title mb-0">Dependants</h4>
                <button
                    className="btn btn-sm btn-danger"
                    onClick={() => {
                        setNewDependant(initialDependantState);
                        setSelectedDependant(null);
                        setIsEditing(false);
                        setShowModal(true);
                    }}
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
                    setNewDependant(initialDependantState);
                    setSelectedDependant(null);
                }}
                title={isEditing ? "Edit Dependant" : "Add Dependant"}
                size="lg"
                titleIcon={<User size={18} className="text-white" />}
            >
                <DependantForm
                    form={newDependant} // Always use newDependant
                    onChange={handleNewFieldChange}
                    onCancel={() => {
                        setShowModal(false);
                        setNewDependant(initialDependantState);
                        setSelectedDependant(null);
                    }}
                    onSubmitSuccess={() => {
                        onSubmit();
                        setShowModal(false);
                        setNewDependant(initialDependantState);
                        setSelectedDependant(null);
                    }}
                    dependant={selectedDependant} // Always use selectedDependant when available
                    isEditing={isEditing}
                />
            </CustomModal>
        </div>
    );
}