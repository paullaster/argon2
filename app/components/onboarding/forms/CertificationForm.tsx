"use client";

import { useEffect, useState } from "react";
import { useMySetups } from "../../../context/SetupContext";
import { Save, XCircle } from "lucide-react";
import {Certification, Experience} from "@/app/types/profiles";
import { createResource, patchResource } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { useSession } from "next-auth/react";

const initialCertificationState: Certification = {
    institution: "",
    completionYear: "",
    certificateAwarded: "",
    qualificationCode: "",
    qualificationDescription: "",
    type: "",
    areaOfSpecialization: "",
    examiningBody: "",
    startDate: "",
    endDate: "",
    profileNo: "",
    profileType: "",
};

interface CertificationFormProps {
    onCancel: () => void;
    onSubmitSuccess: () => void;
    loading?: boolean;
    certification?: Certification | null;
}

export default function CertificationForm({
                                              onCancel,
                                              onSubmitSuccess,
                                              loading = false,
                                              certification = null,
                                          }: CertificationFormProps) {
    const { data: session } = useSession();
    const { fetchSetups } = useMySetups();
    const [form, setForm] = useState<Certification>(initialCertificationState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (certification) {
            // For edit mode, only pick fields that exist in initial state
            const filteredRequest: Certification = {
                ...initialCertificationState,
                ...Object.fromEntries(
                    Object.entries(certification).filter(([key]) =>
                        key in initialCertificationState
                    )
                )
            };
            setForm(filteredRequest);
        } else {
            setForm(initialCertificationState);
        }
    }, [certification]);

    const handleChange = (field: keyof Certification, value: string) => {
        setForm(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const profileNo = session?.user?.profile?.no;
        const profileType = session?.user?.profile?.type	;

        if (!profileNo) {
            Swal.fire('Error', 'No profile found', 'error');
            setIsSubmitting(false);
            return;
        }

        const payload: Certification = {
            ...form,
            profileNo,
            profileType
        };

        try {
            let res;
            if (certification) {
                // Update existing certification
                res = await patchResource("profileCertifications", {
                    primaryKey: ["profileNo", "profileType", "lineNo"],
                    data: {
                        ...payload,
                        lineNo: certification.lineNo,
                    }
                });
            } else {
                // Create new certification
                res = await createResource('profileCertifications', {
                    data: payload
                });
            }

            if (res?.error) throw new Error(res.error.message);
            if (!res) throw new Error(certification ? "Update failed" : "Save failed");

            Swal.fire("Success", `Certification ${certification ? 'updated' : 'saved'} successfully`, "success");
            setForm(initialCertificationState);
            onSubmitSuccess();
            onCancel();
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : (certification ? "Update failed" : "Save failed");
            Swal.fire('Error', message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    useEffect(() => {
        fetchSetups(["genders", "countries"]);
    }, [fetchSetups]);

    return (
        <div className="px-1">
            <div className="row">
                <div className="mb-3 col-md-6">
                    <label className="form-label">Institution</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.institution || ""}
                        placeholder="Enter institution name"
                        onChange={(e) => handleChange("institution", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-6">
                    <label className="form-label">Completion Year</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.completionYear || ""}
                        placeholder="Enter completion year"
                        onChange={(e) => handleChange("completionYear", e.target.value)}
                    />
                </div>
            </div>

            <div className="row">
                <div className="mb-3 col-md-6">
                    <label className="form-label">Certificate Awarded</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.certificateAwarded || ""}
                        placeholder="Enter certificate name"
                        onChange={(e) => handleChange("certificateAwarded", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-6">
                    <label className="form-label">Qualification Code</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.qualificationCode || ""}
                        placeholder="Enter qualification code"
                        onChange={(e) => handleChange("qualificationCode", e.target.value)}
                    />
                </div>
            </div>

            <div className="row">
                <div className="mb-3 col-md-6">
                    <label className="form-label">Qualification Description</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.qualificationDescription || ""}
                        placeholder="Enter qualification description"
                        onChange={(e) => handleChange("qualificationDescription", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-6">
                    <label className="form-label">Type</label>
                    <select
                        className="form-select"
                        value={form.type || ""}
                        onChange={(e) => handleChange("type", e.target.value)}
                    >
                        <option value="">Select Type</option>
                        <option value="Educational">Educational</option>
                        <option value="Professional">Professional</option>
                    </select>
                </div>
            </div>

            <div className="row">
                <div className="mb-3 col-md-6">
                    <label className="form-label">Area of Specialization</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.areaOfSpecialization || ""}
                        placeholder="Enter area of specialization"
                        onChange={(e) => handleChange("areaOfSpecialization", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-6">
                    <label className="form-label">Examining Body</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.examiningBody || ""}
                        placeholder="Enter examining body"
                        onChange={(e) => handleChange("examiningBody", e.target.value)}
                    />
                </div>
            </div>

            <div className="row">
                <div className="mb-3 col-md-6">
                    <label className="form-label">Start Date</label>
                    <input
                        type="date"
                        className="form-control"
                        value={form.startDate || ""}
                        onChange={(e) => handleChange("startDate", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-6">
                    <label className="form-label">End Date</label>
                    <input
                        type="date"
                        className="form-control"
                        value={form.endDate || ""}
                        onChange={(e) => handleChange("endDate", e.target.value)}
                    />
                </div>
            </div>

            <div className="d-flex justify-content-end mt-3">
                <button
                    className="btn btn-secondary me-2 d-flex align-items-center gap-1"
                    onClick={onCancel}
                    disabled={isSubmitting}
                >
                    <XCircle size={16} /> Cancel
                </button>
                <button
                    className="btn btn-primary d-flex align-items-center gap-1"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                >
                    <Save size={16} />
                    {isSubmitting
                        ? "Saving..."
                        : certification
                            ? "Update Certification"
                            : "Save Certification"}
                </button>
            </div>
        </div>
    );
}