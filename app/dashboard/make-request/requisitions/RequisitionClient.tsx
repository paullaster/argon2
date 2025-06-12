"use client";

import TabbedRequisitionRequests from "@/app/components/requisitions/TabbedRequisitionRequests";
import React, {useEffect, useState} from "react";
import {getResource} from "@/app/lib/api/http";
import {toast} from "react-toastify";
import {ArrowRight, Briefcase, PlusCircle, ShoppingCartIcon, Store, User} from "lucide-react";
import SummaryCards from "@/app/components/cards/SummaryCards";
import CustomModal from "@/app/components/modals/CustomModal";
import RequisitionForm from "@/app/components/requisitions/forms/RequisitionForm";

export default function RequisitionClient() {
    const [requisitions, setRequisitions] = useState([])

    const handleNewRequisitionRequestClick = () => setShowModal(true);
    const handleCloseModal = () => setShowModal(false);

    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        const fetchRequisitions = async () => {
            try {
                const res = await getResource('requisitions', {
                    params: {
                        // Params
                    }
                });

                if (res.error) {
                    console.log('Requisition fetch error: ', res.error);
                    toast.error(res.error.message)
                } else {
                    setRequisitions([...res.value])
                }
            } catch (error: any) {
                console.log('Error fetching requisitions!', error.message)
            }
        }

        fetchRequisitions();
    }, [])

    const cards = [
        {
            title: "Open Requisitions",
            value: 79,
            description: "Open Requisitions",
            icon: <Briefcase size={28} />,
            bgColorClass: "bg-light-warning",
            textColorClass: "text-warning",
            onClick: () => { }, // You can add modal trigger logic later
        },
        {
            title: "Pending Requisitions",
            value: 40,
            description: "Pending Requisitions",
            icon: <User size={28} />,
            bgColorClass: "bg-light-success",
            textColorClass: "text-success",
        },
        {
            title: "Approved Requisitions",
            value: 27,
            description: "Approved Requisitions",
            icon: <ShoppingCartIcon size={28} />,
            bgColorClass: "bg-light-info",
            textColorClass: "text-info",
        },
        {
            title: "Total Requisitions",
            value: 13,
            description: "Total Requisition",
            icon: <Store size={28} />,
            bgColorClass: "bg-light-warning",
            textColorClass: "text-warning",
        },
    ];

    return (
        <div className="page-content dashboard-container p-3">
            <div className="row gx-3 mb-2">
                <div className="col-12 col-md-4">
                    <div className="card">
                        <div className="card-header pb-0 border-bottom border-1">
                            <div className="d-flex justify-content-between">
                                <div>
                                    <h4 className="mb-0 fw-semibold">Requisition Status</h4>
                                    <p>Have an overview of the most important actions</p>
                                </div>
                            </div>
                        </div>

                        <div className="card-body">
                            <div className="card border-3" style={{borderLeft: '4px solid blue'}}>
                                <div className="card-body">
                                    <div className="d-flex justify-content-between">
                                        <div>
                                            <h5 className="card-title fs-20">Released</h5>
                                            <p className="fw-light mb-3">Items that have been released</p>
                                        </div>

                                        <div>
                                            <div className="badge p-2" style={{ backgroundColor: '#eff6ff'}}>
                                                <span className="fs-16 text-info">8</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="btn btn-link text-success p-0">
                                        <span>View Details</span>
                                        <ArrowRight className="ms-1" size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="card border-3" style={{borderLeft: '4px solid green'}}>
                                <div className="card-body">
                                    <div className="d-flex justify-content-between">
                                        <div>
                                            <h5 className="card-title fs-20">In Progress</h5>
                                            <p className="fw-light mb-3">Items that are being processed</p>
                                        </div>

                                        <div>
                                            <div className="badge p-2" style={{ backgroundColor: '#f0fdf4'}}>
                                                <span className="fs-16 text-success">5</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="btn btn-link text-success p-0">
                                        <span>View Details</span>
                                        <ArrowRight className="ms-1" size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="card border-3" style={{borderLeft: '4px solid red'}}>
                                <div className="card-body">
                                    <div className="d-flex justify-content-between">
                                        <div>
                                            <h5 className="card-title fs-20">Rejected</h5>
                                            <p className="fw-light mb-3">Items that require attention</p>
                                        </div>

                                        <div>
                                            <div className="badge p-2" style={{ backgroundColor: '#fef2f2'}}>
                                                <span className="fs-16 text-danger">2</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="btn btn-link text-success p-0">
                                        <span>View Details</span>
                                        <ArrowRight className="ms-1" size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card">
                        <div className="card-header pb-0 border-bottom border-1">
                            <div className="d-flex justify-content-between">
                                <div>
                                    <h4 className="mb-0 fw-semibold">Quick Items</h4>
                                    <p>Pre-approved items you can quickly select.</p>
                                </div>
                                <div>
                                    <span className="badge bg-primary p-1 ms-2">4 items</span>
                                </div>
                            </div>
                        </div>
                        <div className="card-body">
                            <div className="mb-3">
                                <div className="d-flex justify-content-between border-bottom pb-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Stapler</h5>
                                        <p className="mb-0 fw-light">KES 1,200</p>
                                    </div>

                                    <button className="btn btn-sm btn-outline-success px-2 py-1">
                                        <i className="fa fa-plus" />
                                    </button>
                                </div>

                                <div className="d-flex justify-content-between border-bottom py-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Mouse</h5>
                                        <p className="mb-0 fw-light">KES 1,500</p>
                                    </div>

                                    <button className="btn btn-sm btn-outline-success px-2 py-1">
                                        <i className="fa fa-plus" />
                                    </button>
                                </div>

                                <div className="d-flex justify-content-between border-bottom py-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Printing Paper Reams</h5>
                                        <p className="mb-0 fw-light">KES 20</p>
                                    </div>

                                    <button className="btn btn-sm btn-outline-success px-2 py-1">
                                        <i className="fa fa-plus" />
                                    </button>
                                </div>

                                <div className="d-flex justify-content-between border-bottom py-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Paper Punch</h5>
                                        <p className="mb-0 fw-light">KES 450</p>
                                    </div>

                                    <button className="btn btn-sm btn-outline-success px-2 py-1">
                                        <i className="fa fa-plus" />
                                    </button>
                                </div>
                            </div>

                            <button className="btn bg-danger text-white btn-md w-100" onClick={handleNewRequisitionRequestClick}>
                                <i className="fa fa-plus me-1"/>
                                Add To Requisition
                            </button>
                        </div>
                    </div>
                </div>
                <div className="col-4">
                </div>
            </div>

            <div className="row gx-1 mb-2">
                <div className="col-12">
                    <SummaryCards
                        cards={cards}
                        layout="horizontal"
                        currentPlacement="top"
                        actionButton={
                            <button
                                className="btn bg-danger text-white btn-md"
                                onClick={handleNewRequisitionRequestClick}
                            >
                                <i className="fa fa-plus me-1" />
                                New Requisition
                            </button>
                        }
                    />
                </div>
            </div>

            <div className="row gx-1">
                <div className="col-lg-12">
                    <div className="card h-100 p-2">
                        <TabbedRequisitionRequests records={requisitions} />
                    </div>
                </div>
            </div>

            <CustomModal
                show={showModal}
                onClose={handleCloseModal}
                title="New Requisition"
                size="xl"
                titleIcon={<PlusCircle size={18} className="text-white" />}
            >
                <div className="row">
                    <div className="col-md-12">
                        <RequisitionForm />
                    </div>
                </div>
            </CustomModal>
        </div>
    );
}
