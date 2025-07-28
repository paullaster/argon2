"use client";

import React, {useCallback, useMemo, useState} from "react";
import { Trash2, User } from "lucide-react";
import Swal from "sweetalert2";
import SanitizedDataTable from "../../tables/SanitizedDataTable";
import { Experience } from "@/app/types/profiles";
import CustomModal from "@/app/components/modals/CustomModal";
import ExperienceForm from "@/app/components/onboarding/forms/ExperienceForm";
import {deleteResource} from "@/app/lib/api/http";

interface ExperiencesProps {
    experiences: Experience[];
    onSubmit: () => void;
}

export default function Experiences({
                                        experiences,
                                        onSubmit,
                                    }: ExperiencesProps) {
    const [showModal, setShowModal] = useState(false);
    const [selectedExperience, setSelectedExperience] = useState<Experience>(null);
    const [loading, setLoading] = useState(false);

    const removeExperience = useCallback(async (row: Experience) => {
        setLoading(true)
        if (!row?.profileNo || row.lineNo === undefined) return;

        const confirmed = await Swal.fire({
            title: "Are you sure?",
            text: `Delete ${row.positionHeld}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
        });

        if (!confirmed.isConfirmed) return;

        try {
            const res = await deleteResource("profileExperiences", {
                data: {
                    lineNo: row.lineNo,
                    profileNo: row.profileNo,
                    profileType: row.profileType
                },
                primaryKey: [
                    "profileNo",
                    "lineNo",
                    "profileType",
                ],
            });

            if (res.error) {
                throw new Error(res.error?.message || "Failed to delete experience");
            }

            Swal.fire("Deleted!", "Experience removed successfully", "success");
            onSubmit();
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Deletion failed";
            Swal.fire("Error", message, "error");
        } finally {
            setLoading(false)
        }
    }, [experiences, onSubmit]);

    const editExperience = (exp: Experience) => {
        setSelectedExperience(exp)
        setShowModal(true)
    }

    const columns = useMemo(() => [
        {
            name: "Position",
            selector: (row: Experience) => row.positionHeld,
            sortable: true,
        },
        {
            name: "Company",
            selector: (row: Experience) => row.nameOfFirm,
            sortable: true,
        },
        {
            name: "Sector",
            selector: (row: Experience) => row.sector,
            sortable: true,
        },
        {
            name: "From Date",
            selector: (row: Experience) => row.fromDate,
        },
        {
            name: "To Date",
            selector: (row: Experience) => row.toDate || "Present",
        },
        {
            name: "Action",
            cell: (row: Experience) => (
                <>
                    <button
                        className="text-primary border-0 bg-transparent"
                        onClick={() => editExperience(row)}
                        title="Edit"
                    >
                        <i className="las la-pen fs-18" />
                    </button>
                    <button
                        className="btn btn-sm btn-danger ms-2"
                        onClick={() => removeExperience(row)}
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
    ], [removeExperience, loading]);

    return (
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h4 className="card-title mb-0">Work Experience</h4>
                <button
                    className="btn btn-sm btn-primary"
                    onClick={() => setShowModal(true)}
                    disabled={loading}
                >
                    + Add Experience
                </button>
            </div>

            <div className="card-body pt-2">
                <SanitizedDataTable
                    title=""
                    columns={columns}
                    data={experiences}
                    loading={false}
                    searchPlaceholder="Search experiences..."
                />
            </div>

            <CustomModal
                show={showModal}
                onClose={() => {
                    setShowModal(false);
                    setSelectedExperience(null); // Reset selected experience
                }}
                title={selectedExperience ? "Edit Experience" : "Add Experience"}
                size="lg"
                titleIcon={<User size={18} className="text-white" />}
            >
                <ExperienceForm
                    onCancel={() => {
                        setShowModal(false);
                        setSelectedExperience(null);
                    }}
                    experience={selectedExperience}
                    onSubmitSuccess={() => {
                        onSubmit();
                        setShowModal(false);
                        setSelectedExperience(null);
                    }}
                />
            </CustomModal>
        </div>
    );
}