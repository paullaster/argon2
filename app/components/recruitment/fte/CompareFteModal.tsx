"use client";

import FormSelect from "@/app/components/inputs/FormSelect";
import React from "react";

export default function CompareFteModal() {
    const YEAR_OPTIONS = [
        { code: "2022", description: "2022" },
        { code: "2023", description: "2023" },
        { code: "2024", description: "2024" },
        { code: "2025", description: "2025" },
    ]

    // Render
    return (
        <div className="container-fluid d-flex flex-column">
            <div className="row gx-5 flex-grow-1">
                <div className="col-md-6">
                    <div className="d-flex align-items-center mb-3">
                        <p className="fs-18 fw-medium me-3 mb-0">Selected Year:</p>
                        <FormSelect
                            label=""
                            value="2024"
                            onChange={(value) => console.log(value)}
                            options={YEAR_OPTIONS}
                            required
                        />
                    </div>

                    <table className="table table-hover align-middle mt-2">
                        <thead className="table-light">
                            <tr>
                                <th className="fw-bold">FTE</th>
                                <th className="text-end fw-bold">Cost</th>
                            </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>Product Manager</td>
                                <td className="text-end">KES 200,000</td>
                            </tr>
                            <tr>
                                <td>Team Lead</td>
                                <td className="text-end">KES 200,000</td>
                            </tr>
                            <tr>
                                <td>Quality Assurance</td>
                                <td className="text-end">KES 200,000</td>
                            </tr>
                            <tr>
                                <td>IT Specialist</td>
                                <td className="text-end">KES 200,000</td>
                            </tr>
                            <tr>
                                <td>Software Engineer</td>
                                <td className="text-end">KES 200,000</td>
                            </tr>
                        </tbody>
                    </table>

                    <div className="d-flex px-2">
                        <p className="me-auto">Total Cost:</p>
                        <p className="fw-bold">KES 800,000</p>
                    </div>
                </div>

                <div className="col-md-6">
                    <div className="d-flex align-items-center mb-3">
                        <p className="fs-18 fw-medium me-3 mb-0">BenchMark Year:</p>
                        <FormSelect
                            label=""
                            value="2025"
                            onChange={(value) => console.log(value)}
                            options={YEAR_OPTIONS}
                            required
                        />
                    </div>

                    <table className="table table-bordered align-middle mt-2">
                        <thead className="table-light">
                        <tr>
                            <th className="rounded-0 fw-bold">FTE</th>
                            <th className="text-end rounded-0 fw-bold">Cost</th>
                        </tr>
                        </thead>

                        <tbody>
                            <tr>
                                <td>Quality Assurance</td>
                                <td className="text-end">KES 200,000</td>
                            </tr>
                            <tr>
                                <td>IT Specialist</td>
                                <td className="text-end">KES 200,000</td>
                            </tr>
                            <tr>
                                <td>Software Engineer</td>
                                <td className="text-end">KES 200,000</td>
                            </tr>
                        </tbody>
                    </table>

                    <div className="d-flex px-1">
                        <p className="me-auto">Total Cost:</p>
                        <p className="fw-bold">KES 600,000</p>
                    </div>
                </div>
            </div>

            <hr/>

            <div className="row">
                <div className="col-md-3">
                    <div className="card border">
                        <div className="card-header">
                            <h4 className="fw-medium mb-0 text-dark fs-24">
                                25%
                            </h4>
                        </div>

                        <div className="card-body pt-0">
                            <p className="mb-0">Change in FTE spending between year 2024 and 2025 </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border">
                        <div className="card-header">
                            <h4 className="fw-medium mb-0 text-dark fs-24">
                                KES 200,000
                            </h4>
                        </div>

                        <div className="card-body pt-0">
                            <p className="mb-0">Increase in FTE spending between year 2024 and 2025 </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border">
                        <div className="card-header">
                            <h4 className="fw-medium mb-0 text-dark fs-24">
                                2
                            </h4>
                        </div>

                        <div className="card-body pt-0">
                            <p className="mb-0">Number of new hires between year 2024 and 2025 </p>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card border">
                        <div className="card-header">
                            <h4 className="fw-medium mb-0 text-dark fs-24">
                                0
                            </h4>
                        </div>

                        <div className="card-body pt-0">
                            <p className="mb-0">Number of dropped hires between year 2024 and 2025 </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
