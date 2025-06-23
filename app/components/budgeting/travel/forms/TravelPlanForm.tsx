"use client";

import SimpleBar from "simplebar-react";
import {ArrowLeft, CircleCheckIcon, MessageCircle, User} from "lucide-react";
import React from "react";
import FormSelect from "@/app/components/inputs/FormSelect";
import FormInput from "@/app/components/inputs/FormInput";

export default function TravelPlanForm() {
    const TRIP_TYPE_OPTIONS = [
        { code: "regional", description: "Regional" },
        { code: "international", description: "International" },
    ];

    return (
        <div className="container-fluid d-flex flex-column">
            <div className="row flex-grow-1">
                <div className="col-md-9">
                    <form>
                        <div className="row flex-grow-1">
                            <div className="col-12 mb-3">
                                <FormSelect
                                    label="Trip Type"
                                    value=""
                                    onChange={() => {}}
                                    options={TRIP_TYPE_OPTIONS}
                                    required
                                />
                            </div>

                            <div className="col-12 mb-3">
                                <FormInput
                                    label="Number of days"
                                    value=""
                                    onChange={() => {}}
                                    placeholder="Enter number of days"
                                    required
                                />
                            </div>

                            <div className="col-12">
                            <div className="form-group">
                                <label className="form-label" >
                                    Reason For Travel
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
                                Travel Plan Approvers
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
    )
}
