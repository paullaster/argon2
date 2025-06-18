"use client";

import React from "react";
import {ArrowLeft, Check} from "lucide-react";

export default function PreApprovedItemsForm() {
    return (
        <div className="container-fluid d-flex flex-column">
            <div className="row flex-grow-1">
                <div className="col-md-9">
                    <table className="table table-striped">
                        <thead>
                        <tr>
                            <th scope="col">Item</th>
                            <th scope="col">Quantity</th>
                            <th scope="col">Total Price</th>
                        </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td>
                                    <h5 className="mb-0 fw-semibold">Wireless Keyboard</h5>
                                    <p className="mb-0 fw-light">@KES 2050</p>
                                </td>
                                <td>
                                    <p className="fw-semibold">1</p>
                                </td>
                                <td>
                                    <p className="fw-semibold">KES 2050</p>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <h5 className="mb-0 fw-semibold">Stapler</h5>
                                    <p className="mb-0 fw-light">@KES 500</p>
                                </td>
                                <td>
                                    <p className="fw-semibold">2</p>
                                </td>
                                <td>
                                    <p className="fw-semibold">KES 1000</p>
                                </td>
                            </tr>
                            <tr>
                                <td>
                                    <h5 className="mb-0 fw-semibold">Paper Punch</h5>
                                    <p className="mb-0 fw-light">@KES 450</p>
                                </td>
                                <td>
                                    <p className="fw-semibold">1</p>
                                </td>
                                <td>
                                    <p className="fw-semibold">KES 450</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    <div className="d-flex justify-content-between mt-4">
                        <div className="d-flex gap-2">
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => console.log("Go Back")}>
                                <ArrowLeft size={16} className="me-1" />
                                Go Back
                            </button>

                            <button
                                type="button"
                                className="btn btn-success d-flex align-items-center gap-1"
                                onClick={() => { console.log("✅ Submitting data:"); }}>
                                <Check size={16} />
                                Submit
                            </button>
                        </div>
                    </div>
                </div>

                <div className="col-md-3">
                    <div className="card">
                        <div className="card-header bg-primary-subtle">
                            <h4 className="card-title fw-semibold mb-0 text-dark">
                                Summary
                            </h4>
                        </div>

                        <div className="card-body bg-primary-subtle pt-0">
                            <div className="d-flex justify-content-between mb-2">
                                <span className="">Total Items:</span>
                                <span className="fw-semibold">3</span>
                            </div>
                            <div className="d-flex justify-content-between mb-2">
                                <span className="">Total Quantity:</span>
                                <span className="fw-semibold">4</span>
                            </div>

                            <div className="d-flex justify-content-between">
                                <span className="">Total Price:</span>
                                <span className="fw-semibold">KES 3500</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
