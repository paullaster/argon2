"use client";

import FormInput from "@/app/components/inputs/FormInput";
import React, {useEffect, useState} from "react";
import FormSelect from "@/app/components/inputs/FormSelect";
import {ArrowLeft, CircleCheckIcon, MessageCircle, User} from "lucide-react";
import SimpleBar from "simplebar-react";
import FormSwitch from "@/app/components/inputs/FormSwitch";

export default function RequestFteForm() {
    const CONTRACT_TYPE_OPTIONS = [
        { code: "fixed", description: "Fixed" },
        { code: "open_ended", description: "Open Ended" },
    ];

    const ROLE_TYPE_OPTIONS = [
        { code: "consultant", description: "Consultant" },
        { code: "temporary_hire", description: "Temp Hire" },
        { code: "intern", description: "Intern" },
        { code: "full_time", description: "Full Time" },
    ];

    const MONTH_OPTIONS = [
        { position: 1, code: "january", description: "January" },
        { position: 2, code: "february", description: "February" },
        { position: 3, code: "march", description: "March" },
        { position: 4, code: "april", description: "April" },
        { position: 5, code: "may", description: "May" },
        { position: 6, code: "june", description: "June" },
        { position: 7, code: "july", description: "July" },
        { position: 8, code: "august", description: "August" },
        { position: 9, code: "september", description: "September" },
        { position: 10, code: "october", description: "October" },
        { position: 11, code: "november", description: "November" },
        { position: 12, code: "december", description: "December" },
    ];

    const ENTITY_OPTIONS = [
        { code: "entity1", description: "Entity 1" },
        { code: "entity2", description: "Entity 2" },
    ]

    const [formData, setFormData] = useState({
        roleType: "",
        positionName: "",
        contractType: "",
        startDate: "",
        totalFTE: 0,
        overFlowFte: 0,
        duration: "",
        entity: "",
        isFteShared: false,
    });

    const handleFormChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
        console.log("Form Data Updated:", { ...formData, [field]: value });
    };

    const [overFlowFte, setOverFlowFte] = useState(0);

    useEffect(() => {
        const { startDate, duration } = formData;

        if (!startDate) return;

        const month = MONTH_OPTIONS.find(
            (m) => m.code === startDate.toLowerCase()
        );

        if (!month) return;

        let baseFTE = 0;
        let overFlowFte = 0;

        const startMonth = month.position;
        const dur = parseInt(duration, 10);

        if (!duration || isNaN(dur)) {
            const monthsWorked = 12 - startMonth + 1;
            baseFTE = monthsWorked / 12;
        } else {
            const monthsAvailableInYear = 12 - startMonth + 1;

            if (dur > monthsAvailableInYear) {
                const overflow = dur - monthsAvailableInYear;
                overFlowFte = overflow / 12;
                baseFTE = monthsAvailableInYear / 12;
            } else {
                baseFTE = dur / 12;
            }
        }

        // Round to 1 decimal place
        const roundedBaseFTE = Number(baseFTE.toFixed(1));
        const roundedOverflowFte = Number(overFlowFte.toFixed(1));

        setFormData((prev) => ({
            ...prev,
            totalFTE: roundedBaseFTE,
            overFlowFte: roundedOverflowFte,
        }));
    }, [formData.startDate, formData.duration]);

    const handleSubmit = () => {

    }

    // Render
    return (
        <div className="container-fluid d-flex flex-column">
            <div className="row flex-grow-1">
                <div className="col-md-9">
                    <form className="p-2 pt-3" onSubmit={handleSubmit}>
                        {/* Header Section */}
                        <div className="row gx-2">
                            <div className={`mb-3 ${formData.roleType === "consultant" ? "col-6" : "col-4"}`}>
                                <FormSelect
                                    label="Type of Role"
                                    value={formData.roleType}
                                    onChange={(value) => handleFormChange("roleType", value)}
                                    options={ROLE_TYPE_OPTIONS}
                                    required
                                />
                            </div>

                            <div className={`mb-3 ${formData.roleType === "consultant" ? "col-6" : "col-4"}`}>
                                <FormInput
                                    label="Name Of Position"
                                    value=""
                                    onChange={() => {}}
                                    placeholder="Enter name of position"
                                    required
                                />
                            </div>

                            { formData.roleType !== 'consultant' && (
                                <div className="col-4 mb-3">
                                    <FormSelect
                                        label="Contract Type"
                                        value={formData.contractType}
                                        onChange={(value) => handleFormChange("contractType", value)}
                                        options={CONTRACT_TYPE_OPTIONS}
                                        required
                                    />
                                </div>
                            )}
                        </div>

                        <div className="row gx-2 flex-grow-1">
                            <div className="col mb-3">
                                <FormSelect
                                    label="Start Date"
                                    value={formData.startDate}
                                    onChange={(value) => handleFormChange("startDate", value)}
                                    options={MONTH_OPTIONS}
                                    required
                                    helperText="It takes an average of 3 months to fill a position."
                                />
                            </div>

                            { (formData.roleType === 'consultant' || formData.roleType === 'temporary_hire' || formData.roleType === 'intern' ||
                            (formData.roleType === 'full_time' && formData.contractType === 'fixed')) && (
                            <div className="col mb-3">
                                <FormInput
                                    label="Duration"
                                    value={formData.duration}
                                    onChange={(value) => handleFormChange("duration", value)}
                                    placeholder="Duration"
                                    required
                                    helperText="Type the duration in number format, e.g. 6"
                                />
                            </div>
                            )}

                            <div className="col mb-3">
                                <FormInput
                                    label="Total FTE"
                                    value={formData.totalFTE}
                                    onChange={(value) => handleFormChange("totalFTE", value)}
                                    placeholder="Calculated FTE"
                                    required
                                    disabled={true}
                                    helperText="This field is auto calculated based on the no. of months the FTE is required for."
                                />

                                {formData.overFlowFte > 0 && (
                                    <small className="text-danger">
                                        Overflow FTE for the next year: {formData.overFlowFte}
                                    </small>
                                )}
                            </div>
                        </div>

                        <div className="row flex-grow-1">
                            <div className="col-md-4 mb-3">
                                <FormSwitch
                                    label="Is FTE shared?"
                                    id="urgent"
                                    value={formData.isFteShared}
                                    onChange={(value) => handleFormChange("isFteShared", value)}
                                />
                            </div>
                        </div>

                        { formData.isFteShared && (
                            <div>
                                <div className="row gx-2">
                                    <div className="col-6 mb-3">
                                        <FormSelect
                                            label="Entity"
                                            value=""
                                            onChange={() => {}}
                                            options={ENTITY_OPTIONS}
                                            required
                                        />
                                    </div>

                                    <div className="col-6 mb-3">
                                        <FormInput
                                            label="% Of Shared Cost"
                                            value=""
                                            onChange={() => {}}
                                            placeholder="% Of Shared Cost"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="row gx-2 mb-3">
                                    <div className="col-6">
                                        <FormInput
                                            label="Name of Contact"
                                            value=""
                                            onChange={() => {}}
                                            placeholder="Name of Contact"
                                            required
                                        />
                                    </div>

                                    <div className="col-6">
                                        <FormInput
                                            label="Email of Contact"
                                            value=""
                                            onChange={() => {}}
                                            placeholder="Email of Contact"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div className="row flex-grow-1">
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
