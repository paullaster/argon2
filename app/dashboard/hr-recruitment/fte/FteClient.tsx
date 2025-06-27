"use client";

import {useBreadcrumb} from "@/app/context/BreadcrumbContext";
import {useEffect, useState} from "react";
import CustomModal from "../../../components/modals/CustomModal";
import {ClipboardList, Delete, Layers3, PlusCircle, User} from "lucide-react";
import RequestFteForm from "@/app/components/recruitment/fte/forms/RequestFteForm";
import FteTable from "@/app/components/recruitment/fte/FteTable";
import {Tab, Tabs} from "react-bootstrap";

export default function FteClient() {
    const { setBreadcrumb } = useBreadcrumb();
    const [showModal, setShowModal] = useState(false);

    const cards = [
        {
            title: "Hired",
            value: 10,
            description: "Hired FTEs",
            icon: <User size={28} />,
            bgColorClass: "bg-light-warning",
            textColorClass: "text-warning",
        },
        {
            title: "Pending",
            value: 5,
            description: "Pending Hire",
            icon: <ClipboardList size={28} />,
            bgColorClass: "bg-light-success",
            textColorClass: "text-success",
        },
        {
            title: "Rejected",
            value: 2,
            description: "Rejected FTEs",
            icon: <Delete size={28} />,
            bgColorClass: "bg-danger-subtle",
            textColorClass: "text-info",
        },
        {
            title: "Total",
            value: 17,
            description: "Total FTEs",
            icon: <Layers3 size={28} />,
            bgColorClass: "bg-light-warning",
            textColorClass: "text-secondary",
        },
    ];

    const tabs = [
        { key: "approved", label: "Hired & Current", data: [] },
        { key: "pending", label: "Pending Hire", data: [] },
        { key: "rejected", label: "Rejected", data: [] },
    ];

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            {
                label: "HR & Recruitment",
                path: "/dashboard/hr-recruitment",
            },
            {
                label: "FTEs",
                path: "/dashboard/hr-recruitment/fte",
            },
        ]);
    }, [setBreadcrumb]);

    const handleNewFteRequest = () => {
        console.log("New FTE Request Button Clicked")
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
    };

  return (
      <div className="page-content dashboard-container p-3">
          <div className="row gx-1 mb-2">
              <div className="col-4">
                  <div className="card mb-0 rounded-0 p-4" style={{ borderLeft: "6px solid #15803d"}}>
                      <div className="mb-2">
                          <h5 className="card-title fw-semibold mb-0">Total FTE Cost For Yr 2025</h5>
                      </div>
                      <p>This shows the total cost you have spent on your FTEs for financial year 2025 in <b>IT & Facilities Dept</b>.</p>
                      <p className="fs-18 fw-light">KES 400,000</p>
                  </div>
              </div>

              <div className="col-4">
                  <div className="card mb-0 rounded-0 p-4" style={{ borderLeft: "6px solid #b91c1c"}}>
                      <div className="mb-2">
                          <h5 className="card-title fw-semibold mb-0">FTE Cost Not Spent</h5>
                      </div>
                      <p>This marks the amount not spent on hiring new FTEs for the financial year 2025 in <b>IT & Facilities Dept</b>.</p>
                      <p className="fs-18 fw-light">KES 500,000</p>
                  </div>
              </div>

              <div className="col-4">
                  <div className="card mb-0 rounded-0 p-4">
                      <div className="row mb-2">
                          {cards.map((card, index) => (
                              <div key={index} className="col-6">
                                  <div className={`status-card text-center rounded p-1 d-flex align-items-center align-items-center`}
                                       style={{ cursor: "pointer" }}
                                       onClick={() => {}}>
                                      <div className={`me-2 ${card.textColorClass}`}>
                                          {card.icon}
                                      </div>
                                      <h6 className={`me-1 mb-0 fw-bold ${card.textColorClass}`}>
                                          {card.value}
                                      </h6>
                                      <small className="text-muted">{card.description}</small>
                                  </div>
                              </div>
                          ))}
                      </div>

                      <button className="btn bg-danger text-white btn-md" onClick={handleNewFteRequest}>
                          <i className="fa fa-plus me-1" />
                          Request New FTE
                      </button>
                  </div>
              </div>
          </div>

          <div className="row">
              <div className="col-12">
                  <div className="card h-100 p-2">
                      <Tabs defaultActiveKey={tabs[0]?.key || "approved"} className="mb-0">
                          {tabs.map((tab) => (
                              <Tab key={tab.key} eventKey={tab.key} title={`${tab.label} (${tab.data.length})`}>
                                  <div className="pt-3">
                                      <FteTable/>
                                  </div>
                              </Tab>
                          ))}
                      </Tabs>
                  </div>
              </div>
          </div>

          <CustomModal
              show={showModal}
              onClose={handleCloseModal}
              title="Request A New FTE"
              size="xl"
              titleIcon={<PlusCircle size={18} className="text-white" />}
          >
              <div className="row">
                  <div className="col-12">
                    <RequestFteForm />
                  </div>
              </div>
          </CustomModal>
      </div>
  );
}
