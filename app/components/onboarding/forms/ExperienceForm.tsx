"use client";

import { useEffect, useState } from "react";
import { useMySetups } from "../../../context/SetupContext";
import { Save, XCircle } from "lucide-react";
import {Experience, OnboardingRequest} from "@/app/types/profiles";
import {createResource, patchResource} from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { useSession } from "next-auth/react";

const initialExperienceState: Experience = {
    profileType: "",
    nameOfFirm: "",
    fromDate: "",
    toDate: "",
    sector: "",
    responsibilitiesDescription: "",
    positionHeld: "",
    profileNo: "",
};

interface ExperienceFormProps {
    onCancel: () => void;
    onSubmitSuccess: () => void;
    experience?: Experience | null;
}

export default function ExperienceForm({
                                           onCancel,
                                           onSubmitSuccess,
                                           experience = null,
                                       }: ExperienceFormProps) {
    const { data: session } = useSession();
    const { fetchSetups } = useMySetups();
    const [form, setForm] = useState<Experience>(initialExperienceState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (experience) {
            // For edit mode, only pick fields that exist in initial state
            const filteredRequest: Experience = {
                ...initialExperienceState,
                ...Object.fromEntries(
                    Object.entries(experience).filter(([key]) =>
                        key in initialExperienceState
                    )
                )
            };
            setForm(filteredRequest);
        } else {
            setForm(initialExperienceState);
        }
    }, [experience]);

    const handleChange = (field: keyof Experience, value: string) => {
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

        const payload: Experience = {
            ...form,
            profileNo,
            profileType
        };

        try {
            let res;
            if (experience) {
                // Update existing experience
                res = await patchResource("profileExperiences", {
                    primaryKey: [
                        "profileNo",
                        "lineNo",
                        "profileType",
                    ],
                    data: {
                        ...payload,
                        lineNo: experience.lineNo,
                    }
                });
            } else {
                // Create new experience
                res = await createResource('profileExperiences', {
                    data: payload
                });
            }

            if (res?.error) throw new Error(res.error.message);
            if (!res) throw new Error(experience ? "Update failed" : "Save failed");

            Swal.fire("Success", `Experience ${experience ? 'updated' : 'saved'} successfully`, "success");
            setForm(initialExperienceState);
            onSubmitSuccess();
            onCancel();
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : (experience ? "Update failed" : "Save failed");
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
                    <label className="form-label">Position Held</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.positionHeld || ""}
                        placeholder="Enter position held"
                        onChange={(e) => handleChange("positionHeld", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-6">
                    <label className="form-label">Sector</label>
                    <select
                        className="form-select"
                        value={form.sector || ""}
                        onChange={(e) => handleChange("sector", e.target.value)}
                    >
                        <option value="">Select Sector</option>
                        <option value="IT">IT</option>
                        <option value="Public">Public</option>
                    </select>
                </div>
            </div>

            <div className="row">
                <div className="mb-3 col-md-6">
                    <label className="form-label">From Date</label>
                    <input
                        type="date"
                        className="form-control"
                        value={form.fromDate || ""}
                        placeholder="Enter start date"
                        onChange={(e) => handleChange("fromDate", e.target.value)}
                    />
                </div>

                <div className="mb-3 col-md-6">
                    <label className="form-label">To Date</label>
                    <input
                        type="date"
                        className="form-control"
                        value={form.toDate || ""}
                        placeholder="Enter end date"
                        onChange={(e) => handleChange("toDate", e.target.value)}
                    />
                </div>
            </div>

            <div className="row">
                <div className="mb-3 col-md-6">
                    <label className="form-label">Name Of Firm</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.nameOfFirm || ""}
                        placeholder="Enter name of Firm"
                        onChange={(e) => handleChange("nameOfFirm", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-6">
                    <label className="form-label">Description</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.responsibilitiesDescription || ""}
                        placeholder="Enter description"
                        onChange={(e) => handleChange("responsibilitiesDescription", e.target.value)}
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
                        : experience
                            ? "Update Experience"
                            : "Save Experience"}
                </button>
            </div>
        </div>
    );
}