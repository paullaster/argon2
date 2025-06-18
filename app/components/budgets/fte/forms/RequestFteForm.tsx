"use client";

import FormInput from "@/app/components/inputs/FormInput";
import React from "react";
import FormSelect from "@/app/components/inputs/FormSelect";
import {ArrowLeft, CircleCheckIcon} from "lucide-react";

export default function RequestFteForm() {
    const ENGAGEMENT_TYPE_OPTIONS = [
        { code: "contract", description: "Contract" },
        { code: "open_ended", description: "Open Ended" },
    ];

    const GRADING_LEVEL_OPTIONS = [
        { code: "consultant", description: "Consultant" },
        { code: "temporary_hire", description: "Temp Hire" },
        { code: "intern", description: "Intern" },
        { code: "full_time", description: "Full Time" },
    ];

    const MONTH_OPTIONS = [
        { code: "january", description: "January" },
        { code: "february", description: "February" },
        { code: "march", description: "March" },
        { code: "april", description: "April" },
        { code: "may", description: "May" },
        { code: "june", description: "June" },
        { code: "july", description: "July" },
        { code: "august", description: "August" },
        { code: "september", description: "September" },
        { code: "october", description: "October" },
        { code: "november", description: "November" },
        { code: "december", description: "December" },
    ];

    const handleSubmit = () => {

    }

    // Render
    return (
        <div className="container-fluid d-flex flex-column">
            <div className="row flex-grow-1">
                <div className="col-md-12">
                    <form className="p-2 pt-3" onSubmit={handleSubmit}>
                        {/* Header Section */}
                        <div className="row flex-grow-1">
                            <div className="col-12 mb-3">
                                <FormInput
                                    label="Name Of Position"
                                    value=""
                                    onChange={() => {}}
                                    placeholder="Enter name of position"
                                    required
                                />
                            </div>

                            <div className="col-12 mb-3">
                                <FormSelect
                                    label="Engagement Type"
                                    value=""
                                    onChange={() => {}}
                                    options={ENGAGEMENT_TYPE_OPTIONS}
                                    required
                                />
                            </div>

                            <div className="col-12 mb-3">
                                <FormSelect
                                    label="Grading Level"
                                    value=""
                                    onChange={() => {}}
                                    options={GRADING_LEVEL_OPTIONS}
                                    required
                                />
                            </div>

                            <div className="col-12 mb-3">
                                <FormSelect
                                    label="Month For FTE To Begin"
                                    value=""
                                    onChange={() => {}}
                                    options={MONTH_OPTIONS}
                                    required
                                    helperText="Remember, it takes 3 months to advertise and fill this position."
                                />
                            </div>

                            <div className="col-12">
                                <div className="form-group">
                                    <label className="form-label" >
                                        Justification / Notes
                                    </label>
                                    <textarea className="form-control" rows={4} placeholder="Write something short..." />
                                </div>
                            </div>
                        </div>

                        <div className="d-flex justify-content-between mt-4">
                            <div className="d-flex gap-2">
                                <button type="button" className="btn btn-outline-secondary" onClick="">
                                    <ArrowLeft size={16} className="me-1" />
                                    Cancel Request
                                </button>

                                <button type="submit" className="btn btn-success d-flex align-items-center gap-1" onClick="">
                                    <CircleCheckIcon size={16} />
                                    Submit for Approval
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
