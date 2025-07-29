"use client";

import React, {useCallback, useMemo, useState} from "react";
import { Trash2, User } from "lucide-react";
import Swal from "sweetalert2";
import SanitizedDataTable from "../../tables/SanitizedDataTable";
import {Certification} from "@/app/types/profiles";
import CustomModal from "@/app/components/modals/CustomModal";
import {deleteResource} from "@/app/lib/api/http";
import CertificationForm from "@/app/components/onboarding/forms/CertificationForm";

interface CertificationsProps {
    certifications: Certification[];
    onSubmit: () => void;
}

export default function Certifications({
                                           certifications,
                                           onSubmit,
                                    }: CertificationsProps) {
    const [showModal, setShowModal] = useState(false);
    const [selectedCertifications, setSelectedCertifications] = useState<Certification>(null);
    const [loading, setLoading] = useState(false);

    const removeCertifications = useCallback(async (row: Certification) => {
        setLoading(true)
        if (!row.lineNo === undefined) return;

        const confirmed = await Swal.fire({
            title: "Are you sure?",
            text: `Delete ${row.certificateAwarded	}?`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#d33",
            cancelButtonColor: "#3085d6",
        });

        if (!confirmed.isConfirmed) return;

        try {
            const res = await deleteResource("profileCertifications", {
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
                throw new Error(res.error?.message || "Failed to delete certification");
            }

            Swal.fire("Deleted!", "Certification removed successfully", "success");
            onSubmit();
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : "Deletion failed";
            Swal.fire("Error", message, "error");
        } finally {
            setLoading(false)
        }
    }, [certifications, onSubmit]);

    const editCertification = (exp: Certification) => {
        setSelectedCertifications(exp)
        setShowModal(true)
    }

    const columns = useMemo(() => [
        {
            name: "Position",
            selector: (row: Certification) => row.qualificationCode,
            sortable: true,
        },
        {
            name: "Company",
            selector: (row: Certification) => row.certificateAwarded,
            sortable: true,
        },
        {
            name: "Sector",
            selector: (row: Certification) => row.areaOfSpecialization	,
            sortable: true,
        },
        {
            name: "From Date",
            selector: (row: Certification) => row.examiningBody,
        },
        {
            name: "From Date",
            selector: (row: Certification) => row.startDate,
        },
        {
            name: "To Date",
            selector: (row: Certification) => row.endDate || "Present",
        },
        {
            name: "Action",
            cell: (row: Certification) => (
                <>
                    <button
                        className="text-primary border-0 bg-transparent"
                        onClick={() => editCertification(row)}
                        title="Edit"
                    >
                        <i className="las la-pen fs-18" />
                    </button>
                    <button
                        className="btn btn-sm btn-danger ms-2"
                        onClick={() => removeCertifications(row)}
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
    ], [removeCertifications, loading]);

    return (
        <div className="card">
            <div className="card-header d-flex justify-content-between align-items-center">
                <h4 className="card-title mb-0">Certifications</h4>
                <button
                    className="btn btn-sm btn-primary"
                    onClick={() => setShowModal(true)}
                    disabled={loading}
                >
                    + Add Certification
                </button>
            </div>

            <div className="card-body pt-2">
                <SanitizedDataTable
                    title=""
                    columns={columns}
                    data={certifications}
                    loading={false}
                    searchPlaceholder="Search certifications..."
                />
            </div>

            <CustomModal
                show={showModal}
                onClose={() => {
                    setShowModal(false);
                    setSelectedCertifications(null); // Reset selected Certification
                }}
                title={selectedCertifications ? "Edit Certifications" : "Add Certifications"}
                size="lg"
                titleIcon={<User size={18} className="text-white" />}
            >
                <CertificationForm
                    onCancel={() => {
                        setShowModal(false);
                        setSelectedCertifications(null);
                    }}
                    certification={selectedCertifications}
                    onSubmitSuccess={() => {
                        onSubmit();
                        setShowModal(false);
                        setSelectedCertifications(null);
                    }}
                    loading={loading}
                />
            </CustomModal>
        </div>
    );
}