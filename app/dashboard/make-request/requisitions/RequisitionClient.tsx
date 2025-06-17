"use client";

import TabbedRequisitionRequests from "../../../components/requisitions/TabbedRequisitionRequests";
import { useCallback, useEffect, useMemo, useState } from "react";
import { codeUnit, getResource } from "../../../lib/api/http";
import { ToastContainer } from "react-toastify";
import {
  ArrowRight,
  FilterIcon,
  CircleCheckIcon,
  Clock,
  FolderOpen,
  Layers,
  PlusCircle,
  Trash2,
} from "lucide-react";
import SummaryCards from "../../../components/cards/SummaryCards";
import CustomModal from "../../../components/modals/CustomModal";
import RequisitionForm from "../../../components/requisitions/forms/RequisitionForm";
import { useSession } from "next-auth/react";
import { Requisition } from "../../../types/requisition";
import Swal from "sweetalert2";
import Image from "next/image";
import PreApprovedItemsForm from "@/app/components/requisitions/forms/PreApprovedItemsForm";

interface Statistics {
  totalRequisitions: number;
  totalOpenUserRequisitions: number;
  totalOpenPurchaseRequisitions: number;
  totalOpenStoreRequisitions: number;
  totalPendingApprovalUserRequisitions: number;
  totalPendingApprovalPurchaseRequisitions: number;
  totalPendingApprovalStoreRequisitions: number;
  totalReleasedUserRequisitions: number;
  totalReleasedPurchaseRequisitions: number;
  totalReleasedStoreRequisitions: number;
}

export default function RequisitionClient() {
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [modalType, setModalType] = useState("requisition");
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [addedQuickItems, setPreApprovedItems] = useState([]);
  const { data: session } = useSession();

  const [statistics, setStatistics] = useState<Statistics>({
    totalRequisitions: 0,
    totalOpenUserRequisitions: 0,
    totalOpenPurchaseRequisitions: 0,
    totalOpenStoreRequisitions: 0,
    totalPendingApprovalUserRequisitions: 0,
    totalPendingApprovalPurchaseRequisitions: 0,
    totalPendingApprovalStoreRequisitions: 0,
    totalReleasedUserRequisitions: 0,
    totalReleasedPurchaseRequisitions: 0,
    totalReleasedStoreRequisitions: 0,
  });

  const fetchRequisitions = useCallback(
    async (status?: string) => {
      setIsLoading(true);
      try {
        let filters = `contains(requestedByFor, '${
          session?.user?.profile?.no || ""
        }')`;

        if (status) {
          filters += ` and status eq '${status}'`;
        }

        const res = await getResource("requisitions", {
          params: {
            $filter: filters,
          },
        });

        if (res.error) {
          throw new Error(res.error.message);
        }

        setRequisitions([...res.value]);
      } catch (error: any) {
        await Swal.fire("Error fetching requisitions", error.message, "error");
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user?.profile?.no]
  );

  const fetchStatistics = useCallback(async () => {
    try {
      const res = await codeUnit("getRequisitionStats", {
        data: {
          employeeNo: session?.user?.profile?.no || "",
        },
      });

      if (res.error) {
        throw new Error(res.error.message);
      }
      setStatistics({ ...JSON.parse(res.value) });
    } catch (error: any) {
      console.error("Error fetching statistics:", error.message);
    }
  }, [session?.user?.profile?.no]);

  const handleRefresh = () => {
    fetchRequisitions();
    fetchStatistics();
  };

  const handleNewRequisitionRequestClick = (type) => {
    setModalType(type);
    setShowModal(true)
  };
  const handleCloseModal = () => setShowModal(false);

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

  useEffect(() => {
    if (session?.user?.profile?.no) {
      fetchRequisitions();
      fetchStatistics();
    }
  }, [fetchRequisitions, fetchStatistics, session?.user?.profile?.no]);

  const cards = useMemo(
    () => [
      {
        title: "Open Requisitions",
        value: (Number(statistics.totalOpenUserRequisitions) + Number(statistics.totalOpenStoreRequisitions) + Number(statistics.totalOpenPurchaseRequisitions)),
        description: "Open Requisitions",
        icon: <FolderOpen size={28} />,
        bgColorClass: "bg-light-info",
        textColorClass: "text-info",
        onClick: async () => {
          await fetchRequisitions("Open");
        },
      },
      {
        title: "Pending Requisitions",
        value: (Number(statistics.totalPendingApprovalUserRequisitions) + Number(statistics.totalPendingApprovalStoreRequisitions) + Number(statistics.totalPendingApprovalPurchaseRequisitions)),
        description: "Pending Requisitions",
        icon: <Clock size={28} />,
        bgColorClass: "bg-light-warning",
        textColorClass: "text-warning",
        onClick: async () => {
          await fetchRequisitions("Pending Approval");
        },
      },
      {
        title: "Released Requisitions",
        value: (Number(statistics.totalReleasedUserRequisitions) + Number(statistics.totalReleasedStoreRequisitions) + Number(statistics.totalReleasedPurchaseRequisitions)),
        description: "Released Requisitions",
        icon: <CircleCheckIcon size={28} />,
        bgColorClass: "bg-light-success",
        textColorClass: "text-success",
        onClick: async () => {
          await fetchRequisitions("Released");
        },
      },
      {
        title: "Total Requisitions",
        value: statistics.totalRequisitions,
        description: "Total Requisitions",
        icon: <Layers size={28} />,
        bgColorClass: "bg-light-warning",
        textColorClass: "text-secondary",
        onClick: async () => {
          await fetchRequisitions();
        },
      },
    ],
    [fetchRequisitions, statistics.totalOpenPurchaseRequisitions, statistics.totalOpenStoreRequisitions, statistics.totalOpenUserRequisitions, statistics.totalPendingApprovalPurchaseRequisitions, statistics.totalPendingApprovalStoreRequisitions, statistics.totalPendingApprovalUserRequisitions, statistics.totalReleasedPurchaseRequisitions, statistics.totalReleasedStoreRequisitions, statistics.totalReleasedUserRequisitions, statistics.totalRequisitions]
  );

  return (
    <div className="page-content dashboard-container p-3">
      <ToastContainer />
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
              <div className="input-group mb-3">
                <input type="text" className="form-control" aria-label="Text input with dropdown button" placeholder="Search..."/>
                <button className="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false"><FilterIcon size={16}/></button>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><a className="dropdown-item" href="#">All</a></li>
                  <li><a className="dropdown-item" href="#">Stationery</a></li>
                  <li><a className="dropdown-item" href="#">IT</a></li>
                  <li><a className="dropdown-item" href="#">Office</a></li>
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

                    <p className="mb-0 mx-2 fw-semibold">0</p>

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

                    <p className="mb-0 mx-2 fw-semibold">0</p>

                    <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(2)}>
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

                    <p className="mb-0 mx-2 fw-semibold">0</p>

                    <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(3)}>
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

                    <p className="mb-0 mx-2 fw-semibold">0</p>

                    <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(4)}>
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

                    <p className="mb-0 mx-2 fw-semibold">0</p>

                    <button className="btn btn-sm btn-outline-primary px-2 py-1" onClick={() => removePreApprovedItem(5)}>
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
                disabled={isLoading}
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
            <TabbedRequisitionRequests
              records={requisitions}
              onRefresh={handleRefresh}
              isLoading={isLoading}
            />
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
            {modalType === "requisition" && (
              <RequisitionForm
                onClose={handleCloseModal}
                onSuccess={handleRefresh}
              />
            )}
            {modalType === "quickAdd" && (<PreApprovedItemsForm />)}
          </div>
        </div>
      </CustomModal>
    </div>
  );
}
