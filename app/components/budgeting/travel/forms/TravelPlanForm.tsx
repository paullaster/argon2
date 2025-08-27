import FormInput from "@/app/components/inputs/FormInput";
import {CircleCheckIcon, MessageCircle, Plus, Trash2, User} from "lucide-react";
import SimpleBar from "simplebar-react";
import React, {useState} from "react";

export default function TravelPlanForm() {
    const [tripTypes, setTripTypes] = useState([
        { value: "Local", label: "Local", values: [] },
        { value: "Regional", label: "Regional", values: [] },
        { value: "International", label: "International", values: [] }
    ]);

    const addTripLine = (index) => {
        const updatedTripTypes = [...tripTypes];
        updatedTripTypes[index] = {
            ...updatedTripTypes[index],
            values: [
                ...updatedTripTypes[index].values,
                {
                    purpose: "",
                    destination: "",
                    duration: "",
                    justification: "",
                }
            ]
        };
        setTripTypes(updatedTripTypes);
    };

    const removeTripLine = (lineIndex, line) => {
        const updatedTripTypes = tripTypes.map((type) => {
            if (type.value === line) {
                return {
                    ...type,
                    values: type.values.filter((_, idx) => idx !== lineIndex)
                };
            }
            return type;
        });
        setTripTypes(updatedTripTypes);
    };

  return (
      <div className="container-fluid d-flex flex-column">
        <div className="row gx-2 mb-0">
            <div className="col-9">
                <form className="p-2 pt-3">
                    { tripTypes.map((tripType, index) => (
                        <div key={index} className="mb-3">
                            <div className="d-flex align-items-center justify-content-between mb-2">
                                <h4 className="fw-semibold mb-0">{tripType.label} Trips</h4>
                                <button
                                    type="button"
                                    className="btn btn-danger d-flex align-items-center gap-1"
                                    onClick={() => addTripLine(index)}>
                                    <Plus size={16}/>
                                    Add {tripType.label} Trip
                                </button>
                            </div>

                            <div className="row gx-2 mb-3">
                                <div className="col-12">
                                    <div className="table-responsive">
                                        <table className="table table-bordered mb-0 align-middle">
                                            <thead className="table-light">
                                                <tr>
                                                    <th>Purpose</th>
                                                    <th>Destination</th>
                                                    <th>Duration</th>
                                                    <th>Justification</th>
                                                    <th>Actions</th>
                                                </tr>
                                            </thead>

                                            <tbody>
                                            { tripType.values.length > 0 ? (
                                                tripType.values.map((trip, tripIndex) => (
                                                        <tr key={tripIndex}>
                                                            <td>
                                                                <FormInput
                                                                    placeholder="Purpose"
                                                                    value=""
                                                                    onChange={(value) => console.log(value)}
                                                                    required
                                                                    styles="mb-0"
                                                                />
                                                            </td>
                                                            <td>
                                                                <FormInput
                                                                    placeholder="Destination"
                                                                    value=""
                                                                    onChange={(value) => console.log(value)}
                                                                    required
                                                                    styles="mb-0"
                                                                />
                                                            </td>
                                                            <td>
                                                                <FormInput
                                                                    placeholder="Duration"
                                                                    value=""
                                                                    onChange={(value) => console.log(value)}
                                                                    required
                                                                    styles="mb-0"
                                                                />
                                                            </td>
                                                            <td>
                                                                <textarea className="form-control" rows={2} placeholder="Write something short..." />
                                                            </td>
                                                            <td>
                                                                <button
                                                                    type="button"
                                                                    className="btn btn-sm btn-outline-danger"
                                                                    onClick={() => removeTripLine(tripIndex, tripType.value)}>
                                                                    <Trash2 size={16}/>
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))
                                            ) : (
                                                <tr>
                                                    <td colSpan={5} className="text-center text-muted">
                                                        No trips added yet.
                                                    </td>
                                                </tr>
                                            )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}

                    <div className="mt-4">
                        <button type="submit" className="btn btn-success d-flex align-items-center gap-1" onClick="">
                            <CircleCheckIcon size={16} />
                            Submit for Approval
                        </button>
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
  );
}
