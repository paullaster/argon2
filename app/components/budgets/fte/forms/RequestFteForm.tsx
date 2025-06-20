"use client";

import FormInput from "@/app/components/inputs/FormInput";
import React from "react";
import FormSelect from "@/app/components/inputs/FormSelect";
import {ArrowLeft, CircleCheckIcon, MessageCircle, User} from "lucide-react";
import SimpleBar from "simplebar-react";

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
                <div className="col-md-9">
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

                            <div className="col-12 mb-3">
                                <FormInput
                                    label="Calculated FTE"
                                    value="0.5"
                                    onChange={() => {}}
                                    placeholder="Calculated FTE"
                                    required
                                    disabled={true}
                                    helperText="This field is auto calculated based on the number of months the FTE is required for."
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
                <div className="col-md-3">
                    <div className="card h-100">
                        <div className="card-header bg-primary-subtle">
                            <h4 className="card-title fw-semibold mb-0 text-dark">
                                FTE Approvers
                            </h4>
                        </div>

                        <div className="card-body bg-primary-subtle pt-0">
                            {/* Current Approver Section */}
                            <div className="p-3 border rounded bg-light mb-3">
                                <h6 className="text-primary mb-1">Current Approver</h6>
                                <div className="d-flex justify-content-between align-items-center">
                                    <span>John Doe</span>
                                    <span className="badge bg-warning text-dark">Open</span>
                                </div>
                            </div>

                            {/* Stepper */}
                            <SimpleBar
                                style={{ maxHeight: 360, paddingRight: "8px" }}
                                autoHide={false}
                                scrollbarMaxSize={28}
                                forceVisible="y"
                            >
                                <div className="vertical-stepper pe-2">
                                    <div className="step">
                                        <div className="step-line active"></div>
                                        <div className="step-content d-flex">
                                            <div
                                                className="step-icon-lg flex-shrink-0 mt-1 bg-warning text-white"
                                                title={`Status: Open`}
                                            >
                                                <User size={18} />
                                            </div>
                                            <div className="ms-4 flex-grow-1">
                                                <h6 className="mb-1 fw-semibold text-dark">John Doe</h6>
                                                <p className="mb-0 text-warning">
                                                    Open
                                                </p>

                                                <div className="p-2 mt-2 rounded bg-danger-subtle border-start border-4 border-danger comment-highlight">
                                                    <h6 className="text-danger d-flex align-items-center mb-2">
                                                        <MessageCircle size={16} className="me-2" />
                                                        Comment(s)
                                                    </h6>
                                                    <ul className="mb-0 ps-3 small text-dark fw-semibold">
                                                        <li>No further action needed.</li>
                                                    </ul>
                                                </div>

                                                <p className="text-muted fs-12 mb-0 mt-2">
                                                    1d 10h 12m
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </SimpleBar>

                            <div className="bg-primary-subtle p-2 border-dashed border-primary rounded mt-3">
                                <span className="text-primary fw-semibold">Note:</span>
                                <div className="text-primary mt-1">
                                    Remember to Save and Submit your request once filled.
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
