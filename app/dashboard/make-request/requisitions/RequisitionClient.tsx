"use client";

import TabbedRequisitionRequests from "@/app/components/requisitions/TabbedRequisitionRequests";
import React, {useEffect, useState} from "react";
import {getResource} from "@/app/lib/api/http";
import {toast} from "react-toastify";
import {ArrowRight, FilterIcon, PlusCircle, ShoppingCartIcon, GitGraphIcon, Trash2, User} from "lucide-react";
import CustomModal from "@/app/components/modals/CustomModal";
import RequisitionForm from "@/app/components/requisitions/forms/RequisitionForm";
import Image from "next/image";
import PreApprovedItemsForm from "@/app/components/requisitions/forms/PreApprovedItemsForm";

export default function RequisitionClient() {
    const [requisitions, setRequisitions] = useState([])

    const [modalType, setModalType] = useState("requisition");

    const handleNewRequisitionRequestClick = (type) => {
        setModalType(type);
        setShowModal(true)
    };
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
                    console.log('Fetched requisitions: ', res.value)
                }
            } catch (error: any) {
                console.log('Error fetching requisitions!', error.message)
            }
        }

        fetchRequisitions();
    }, [])

    const [addedQuickItems, setPreApprovedItems] = useState([]);

    const addPreApprovedItem = () => {
        const newItem = {
            id: addedQuickItems.length + 1,
            item: "",
            quantity: 0,
            unitPrice: 0,
            totalPrice: 0
        };
        setPreApprovedItems([...addedQuickItems, newItem]);
    };

    const removePreApprovedItem = (id) => {
        setPreApprovedItems(addedQuickItems.filter(item => item.id !== id));
    };

    return (
        <div className="page-content dashboard-container p-3">
            <div className="row mb-3">
                <div className="d-flex justify-content-between align-items-center">
                    <h3 className="fw-semibold mb-0">Your Requisitions 🗒️</h3>

                    <button
                        className="btn bg-danger text-white btn-md"
                        onClick={() => handleNewRequisitionRequestClick('requisition')}>
                        <i className="fa fa-plus me-1" />
                        New Requisition
                    </button>
                </div>
            </div>

            <div className="row gx-3 mb-2">
                <div className="col-12 col-md-4">
                    <div className="card h-100">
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
                                    <button className="btn btn-link text-primary p-0">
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
                                                <span className="fs-16 text-primary">5</span>
                                            </div>
                                        </div>
                                    </div>
                                    <button className="btn btn-link text-primary p-0">
                                        <span>View Details</span>
                                        <ArrowRight className="ms-1" size={16} />
                                    </button>
                                </div>
                            </div>

                            <div className="card border-3 mb-0" style={{borderLeft: '4px solid red'}}>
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
                                    <button className="btn btn-link text-primary p-0">
                                        <span>View Details</span>
                                        <ArrowRight className="ms-1" size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card h-100">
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
                        <div className="card-body position-relative">
                            <div class="input-group mb-3">
                                <input type="text" class="form-control" aria-label="Text input with dropdown button" placeholder="Search..."/>
                                <button class="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false"><FilterIcon size={16}/></button>
                                <ul class="dropdown-menu dropdown-menu-end">
                                    <li><a class="dropdown-item" href="#">All</a></li>
                                    <li><a class="dropdown-item" href="#">Stationery</a></li>
                                    <li><a class="dropdown-item" href="#">IT</a></li>
                                    <li><a class="dropdown-item" href="#">Office</a></li>
                                </ul>
                            </div>

                            <div className="" style={{maxHeight: '300px', overflowY: 'scroll'}}>
                                <div className="d-flex justify-content-between border-bottom pb-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Stapler</h5>
                                        <p className="mb-0 fw-light">KES 1,200</p>
                                    </div>

                                    <div className="d-flex align-items-center">
                                        <button className="btn btn-sm btn-outline-danger px-2 py-1" onClick={addPreApprovedItem}>
                                            <i className="fa fa-minus" />
                                        </button>

                                        <select class="form-select mx-2" aria-label="">
                                            <option selected>0</option>
                                            <option value="1">1</option>
                                            <option value="2">2</option>
                                            <option value="3">3</option>
                                            <option value="10">10</option>
                                        </select>

                                        <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(1)}>
                                            <i className="fa fa-plus" />
                                        </button>
                                    </div>
                                </div>

                                <div className="d-flex justify-content-between border-bottom py-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Mouse</h5>
                                        <p className="mb-0 fw-light">KES 1,500</p>
                                    </div>

                                    <div className="d-flex align-items-center">
                                        <button className="btn btn-sm btn-outline-danger px-2 py-1" onClick={addPreApprovedItem}>
                                            <i className="fa fa-minus" />
                                        </button>

                                        <select class="form-select mx-2" aria-label="">
                                            <option selected>0</option>
                                            <option value="1">1</option>
                                            <option value="2">2</option>
                                            <option value="3">3</option>
                                            <option value="10">10</option>
                                        </select>

                                        <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(1)}>
                                            <i className="fa fa-plus" />
                                        </button>
                                    </div>
                                </div>

                                <div className="d-flex justify-content-between border-bottom py-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Printing Paper Reams</h5>
                                        <p className="mb-0 fw-light">KES 20</p>
                                    </div>

                                    <div className="d-flex align-items-center">
                                        <button className="btn btn-sm btn-outline-danger px-2 py-1" onClick={addPreApprovedItem}>
                                            <i className="fa fa-minus" />
                                        </button>

                                        <select class="form-select mx-2" aria-label="">
                                            <option selected>0</option>
                                            <option value="1">1</option>
                                            <option value="2">2</option>
                                            <option value="3">3</option>
                                            <option value="10">10</option>
                                        </select>

                                        <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(1)}>
                                            <i className="fa fa-plus" />
                                        </button>
                                    </div>
                                </div>

                                <div className="d-flex justify-content-between border-bottom py-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Paper Punch</h5>
                                        <p className="mb-0 fw-light">KES 450</p>
                                    </div>

                                    <div className="d-flex align-items-center">
                                        <button className="btn btn-sm btn-outline-danger px-2 py-1" onClick={addPreApprovedItem}>
                                            <i className="fa fa-minus" />
                                        </button>

                                        <select class="form-select mx-2" aria-label="">
                                            <option selected>0</option>
                                            <option value="1">1</option>
                                            <option value="2">2</option>
                                            <option value="3">3</option>
                                            <option value="10">10</option>
                                        </select>

                                        <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(1)}>
                                            <i className="fa fa-plus" />
                                        </button>
                                    </div>
                                </div>

                                <div className="d-flex justify-content-between py-2">
                                    <div>
                                        <h5 className="mb-0 fw-semibold">Wireless Keyboard</h5>
                                        <p className="mb-0 fw-light">KES 2050</p>
                                    </div>

                                    <div className="d-flex align-items-center">
                                        <button className="btn btn-sm btn-outline-danger px-2 py-1" onClick={addPreApprovedItem}>
                                            <i className="fa fa-minus" />
                                        </button>

                                        <select class="form-select mx-2" aria-label="">
                                            <option selected>0</option>
                                            <option value="1">1</option>
                                            <option value="2">2</option>
                                            <option value="3">3</option>
                                            <option value="10">10</option>
                                        </select>

                                        <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(1)}>
                                            <i className="fa fa-plus" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <div className="card-footer bottom-0 position-absolute w-100 start-0">
                                <div className="d-flex justify-content-between align-items-center mb-3">
                                    <p className="mb-0 fs-16">Selected:</p>
                                    <div className="badge bg-primary fs-14 rounded-circle">
                                        0
                                    </div>
                                </div>

                                <div className="d-flex align-items-center">
                                    <button className="btn btn-outline-secondary me-3 w-25">
                                        <Trash2 size={20} />
                                    </button>

                                    <button className="btn bg-danger text-white btn-md w-75" onClick={() => handleNewRequisitionRequestClick('quickAdd')}>
                                        <i className="fa fa-plus me-1"/>
                                        Quick Add
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-12 col-md-4">
                    <div className="card h-100">
                        { addedQuickItems.length > 0 ? (
                            <div className="d-flex flex-column align-items-center justify-content-center h-100">
                                <Image
                                    src="/assets/images/no_data.svg"
                                    alt="No items added"
                                    width={200}
                                    height={120}
                                    className="img-fluid mb-4"
                                />

                                <h5 className="fw-semibold mb-1">No pre-approved items added.</h5>
                                <p>All your added items will appear here.</p>
                            </div>
                        ) : (
                            <div className="py-4 px-2">
                            <h4 className="">Your added items</h4>

                            <hr/>

                            <div className="d-flex justify-content-between">
                                <table class="table table-striped">
                                    <thead>
                                    <tr>
                                        <th scope="col">Item Added</th>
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
                                    </tbody>
                                </table>
                            </div>

                            <div className="border-top pt-2 px-2">
                                <div className="row">
                                    <div className="col-8 text-end">
                                         <p className="fw-semibold mb-0">Total Amt.</p>
                                    </div>
                                    <div className="col-4 text-end">
                                        <p className="mb-0">KES 2050</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        )}
                    </div>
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
                title={modalType === "requisition" ? "New Requisition" : "Submit Your Added Items"}
                size="xl"
                titleIcon={<PlusCircle size={18} className="text-white" />}
            >
                <div className="row">
                    <div className="col-md-12">
                        {modalType === "requisition" && (<RequisitionForm />)}
                        {modalType === "quickAdd" && (<PreApprovedItemsForm />)}
                    </div>
                </div>
            </CustomModal>
        </div>
    );
}
