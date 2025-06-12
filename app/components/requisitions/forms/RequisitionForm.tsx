"use client";

import React, {useState} from "react";
import {ArrowLeft, Check, MessageCircle, PencilIcon, Plus, Trash2, UploadCloud, User} from "lucide-react";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";

export default function RequisitionForm() {
    const handleSubmit = (e) => {
        e.preventDefault();
        // Handle form submission logic here
        console.log("Form submitted");
    }

    const [billingItems, setBillingItems] = useState([
        {
            id: 1,
            title: "Item 1",
            quantity: 2,
            unitPrice: 50,
            totalPrice: 100
        }
    ]);

    const addBillingItem = () => {
        const newItem = {
            id: billingItems.length + 1,
            title: "",
            quantity: 0,
            unitPrice: 0,
            totalPrice: 0
        };
        setBillingItems([...billingItems, newItem]);
    };

    const removeBillingItem = (id) => {
        setBillingItems(billingItems.filter(item => item.id !== id));
    };

    return (
        <div className="container-fluid d-flex flex-column">
            <div className="row flex-grow-1">
                <div className="col-md-9">
                    <form className="p-2 pt-3" onSubmit={handleSubmit}>
                        <div className="row flex-grow-1 mb-3">
                            <div className="col-md-4">
                                <label htmlFor="title" className="form-label">
                                    Title <span className="text-danger">*</span>
                                </label>
                                <input
                                    id="title"
                                    type="text"
                                    className="form-control"
                                    placeholder="Enter Title"
                                    value=""
                                    onChange={(e) => console.log(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label fw-medium">
                                    Requested by
                                </label>
                                <input
                                    id="requested_by"
                                    type="text"
                                    className="form-control"
                                    placeholder=""
                                    value="John Doe"
                                    disabled={true}
                                    onChange={(e) => console.log(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="col-md-4">
                                <label className="form-label fw-medium">
                                    Who are you requesting for?
                                </label>
                                <select
                                    className="form-select"
                                    value=""
                                    onChange={(e) => console.log(e.target.value)}>
                                    <option value="">-- Select Recipient --</option>
                                    {[
                                        "Myself",
                                        "Another employee",
                                    ].map((r) => (
                                        <option key={r} value={r}>
                                            {r}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="row flex-grow-1 mb-3">
                            <div className="col-md-12">
                                <label htmlFor="description" className="form-label">
                                    Description <span className="text-danger">*</span>
                                </label>
                                <textarea
                                    id="description"
                                    className="form-control"
                                    placeholder="Enter Description"
                                    rows="2"
                                    value=""
                                    onChange={(e) => console.log(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="row flex-grow-1 mb-3">
                            <div className="col-md-4">
                                <label className="form-label">
                                    <UploadCloud size={14} className="me-1" /> Upload Attachment
                                </label>

                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*,.pdf"
                                    onChange={(e) => console.log(1, e.target.files?.[0] || null)}
                                />
                            </div>
                        </div>

                        <div className="mb-3">
                            <label className="form-label">
                                Specify Dimensions
                            </label>

                            <div className="row flex-grow-1 mb-2">
                                <div className="col-md-6">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value=""
                                        onChange={(e) => console.log(e.target.value)}
                                        placeholder="Select ENTITY"
                                    />
                                </div>

                                <div className="col-md-6">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value=""
                                        onChange={(e) => console.log(e.target.value)}
                                        placeholder="Select OC"
                                    />
                                </div>
                            </div>

                            <div className="row flex-grow-1">
                                <div className="col-md-6">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value=""
                                        onChange={(e) => console.log(e.target.value)}
                                        placeholder="Select DEPARTMENTS"
                                    />
                                </div>

                                <div className="col-md-6">
                                    <input
                                        type="text"
                                        className="form-control"
                                        value=""
                                        onChange={(e) => console.log(e.target.value)}
                                        placeholder="Select COUNTRY"
                                    />
                                </div>
                            </div>
                        </div>

                        <hr/>

                        <div className="mb-3">
                            <div className="p-2 mb-3 bg-light d-flex justify-content-between align-items-center"
                                 style={{ background: "#f43434" }}>
                                <h5 className="mb-0 text-dark">Billing Items</h5>
                                <button
                                    type="button"
                                    className="btn btn-success d-flex align-items-center gap-1"
                                    onClick={addBillingItem}>
                                    <Plus size={16} />
                                    Add Billing Item
                                </button>
                            </div>

                            <div className="">
                                <table className="table table-bordered mb-0 align-middle">
                                    <thead className="table-light">
                                    <tr>
                                        <th>Description</th>
                                        <th>Quantity</th>
                                        <th>Unit Cost</th>
                                        <th>Amount</th>
                                        <th>Dimensions</th>
                                        <th>Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {billingItems.map((billingItem, idx) => (
                                        <tr key={`${idx}-${billingItem.id}`}>
                                            <td>
                                                <div className="">
                                                    <label className="form-label">
                                                        Billing Item <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="Enter Description"
                                                        value=""
                                                        onChange={(e) => console.log(e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </td>
                                            <td>
                                                <div className="">
                                                    <label className="form-label">
                                                        Quantity <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        placeholder="Enter Quantity"
                                                        value=""
                                                        onChange={(e) => console.log(e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </td>
                                            <td>
                                                <div className="">
                                                    <label className="form-label">
                                                        Unit Cost <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        placeholder="Unit Cost"
                                                        value=""
                                                        onChange={(e) => console.log(e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </td>
                                            <td>
                                                <div className="">
                                                    <label className="form-label">
                                                        Amount <span className="text-danger">*</span>
                                                    </label>
                                                    <input
                                                        type="number"
                                                        className="form-control"
                                                        placeholder="Enter Amount"
                                                        value=""
                                                        onChange={(e) => console.log(e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </td>
                                            <td>
                                                <div className="">
                                                    <label className="form-label">
                                                        Dimensions
                                                    </label>
                                                    <input
                                                        type="text"
                                                        className="form-control"
                                                        placeholder="Enter Dimensions"
                                                        value=""
                                                        onChange={(e) => console.log(e.target.value)}
                                                        required
                                                    />
                                                </div>
                                            </td>
                                            <td className="">
                                                <button
                                                    type="button"
                                                    className="btn btn-sm btn-outline-danger"
                                                    onClick={() => removeBillingItem(billingItem.id)}
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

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
                                    className="btn btn-danger d-flex align-items-center gap-1"
                                    onClick={() => { console.log("✅ Submitting data:"); }}>
                                    <PencilIcon size={16} />
                                    Save Draft
                                </button>

                                <button
                                    type="button"
                                    className="btn btn-success d-flex align-items-center gap-1"
                                    onClick={() => { console.log("✅ Submitting data:"); }}>
                                    <Check size={16} />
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
                                Requisition Approvers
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
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
