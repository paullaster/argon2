"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { OnboardingRequest } from "@/app/types/profiles";
import { createResource, patchResource } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { useSession } from "next-auth/react";

const initialOnboardingRequestState: OnboardingRequest = {
    passportNo: "",
    passportIssueDate: "",
    passportExpiryDate: "",
    passportPlaceofIssue: "",
    mothersName: "",
    requireDLConversion: false,
};

interface OnboardingFormProps {
    onboardingRequest?: OnboardingRequest | null;
    onSubmit: () => void;
}

export default function OnboardingForm({
                                           onboardingRequest = null,
                                           onSubmit,
                                       }: OnboardingFormProps) {
    const { data: session } = useSession();
    const [form, setForm] = useState<OnboardingRequest>(initialOnboardingRequestState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (onboardingRequest) {
            // For edit mode, only pick fields that exist in initial state
            const filteredRequest: OnboardingRequest = {
                ...initialOnboardingRequestState,
                ...Object.fromEntries(
                    Object.entries(onboardingRequest).filter(([key]) =>
                        key in initialOnboardingRequestState
                    )
                )
            };
            setForm(filteredRequest);
        } else {
            setForm(initialOnboardingRequestState);
        }
    }, [onboardingRequest]);

    const handleChange = (field: keyof OnboardingRequest, value: string | boolean) => {
        setForm(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async () => {
        setIsSubmitting(true);
        const employeeNo = session?.user?.profile?.no;

        if (!employeeNo) {
            Swal.fire('Error', 'No profile found', 'error');
            setIsSubmitting(false);
            return;
        }

        const payload: OnboardingRequest = {
            ...form,
            employeeNo
        };

        try {
            let res;
            if (onboardingRequest) {
                // Update existing onboarding request
                const systemId = onboardingRequest.systemId
                res = await patchResource("nonResidentOnboarding", {
                    primaryKey: ["systemId"],
                    data: {systemId, ...payload}
                });
            } else {
                // Create new OnboardingRequest
                res = await createResource('nonResidentOnboarding', {
                    data: payload
                });
            }

            if (res?.error) throw new Error(res.error.message);
            if (!res) throw new Error(onboardingRequest ? "Update failed" : "Save failed");

            Swal.fire("Success", `Onboarding request ${onboardingRequest ? 'updated' : 'saved'} successfully`, "success");
            onSubmit()
            // setForm(initialOnboardingRequestState);
        } catch (error: unknown) {
            const message = error instanceof Error ? error.message : (onboardingRequest ? "Update failed" : "Save failed");
            Swal.fire('Error', message, 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="px-1">
            <div className="row">
                <div className="mb-3 col-md-4">
                    <label className="form-label">Passport Number</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.passportNo || ""}
                        placeholder="Enter passport number"
                        onChange={(e) => handleChange("passportNo", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-4">
                    <label className="form-label">Passport Issue Date</label>
                    <input
                        type="date"
                        className="form-control"
                        value={form.passportIssueDate || ""}
                        onChange={(e) => handleChange("passportIssueDate", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-4">
                    <label className="form-label">Passport Expiry Date</label>
                    <input
                        type="date"
                        className="form-control"
                        value={form.passportExpiryDate || ""}
                        onChange={(e) => handleChange("passportExpiryDate", e.target.value)}
                    />
                </div>
            </div>

            <div className="row">
                <div className="mb-3 col-md-4">
                    <label className="form-label">Passport Place of Issue</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.passportPlaceofIssue || ""}
                        placeholder="Enter place of issue"
                        onChange={(e) => handleChange("passportPlaceofIssue", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-4">
                    <label className="form-label">Mother's Name</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.mothersName || ""}
                        placeholder="Enter mother's name"
                        onChange={(e) => handleChange("mothersName", e.target.value)}
                    />
                </div>
                <div className="mb-3 col-md-4 d-flex align-items-center">
                    <div className="form-check">
                        <input
                            className="form-check-input"
                            type="checkbox"
                            checked={form.requireDLConversion || false}
                            onChange={(e) => handleChange("requireDLConversion", e.target.checked)}
                            id="requireDLConversion"
                        />
                        <label className="form-check-label" htmlFor="requireDLConversion">
                            Require Driver's License Conversion
                        </label>
                    </div>
                </div>
            </div>

            <div className="d-flex justify-content-end mt-3">
                <button
                    className="btn btn-primary d-flex align-items-center gap-1"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                >
                    <Save size={16} />
                    {isSubmitting
                        ? "Saving..."
                        : onboardingRequest
                            ? "Update Onboarding Request"
                            : "Save Onboarding Request"}
                </button>
            </div>
        </div>
    );
}