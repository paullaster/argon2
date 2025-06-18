"use client";

import {useBreadcrumb} from "@/app/context/BreadcrumbContext";
import {useEffect, useState} from "react";
import CustomModal from "../../../../components/modals/CustomModal";
import {PlusCircle} from "lucide-react";
import RequestFteForm from "@/app/components/budgets/fte/forms/RequestFteForm";
import FteTable from "@/app/components/budgets/fte/FteTable";
import {Tab, Tabs} from "react-bootstrap";
import Link from "next/link";

export default function FteClient() {
    const { setBreadcrumb } = useBreadcrumb();
    const [showModal, setShowModal] = useState(false);

    const cards = [

    ];

    const tabs = [
        { key: "approved", label: "Approved FTEs", data: [] },
        { key: "pending", label: "Pending FTEs", data: [] },
        { key: "rejected", label: "Rejected FTEs", data: [] },
    ];

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "Make Request", path: "/dashboard/make-request" },
            {
                label: "Budgets",
                path: "/dashboard/make-request/budgets",
            },
            {
                label: "FTEs",
                path: "/dashboard/make-request/budgets/fte",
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
          <div className="row mb-3">
              <div className="col-12">
                  <div className="card p-4 text-white" style={{
                      backgroundImage: `linear-gradient(0deg, rgba(0, 0, 0, 0.50) 0%, rgba(0, 0, 0, 0.50) 100%), url('/assets/images/fte_plan.jpg')`,
                      backgroundSize: "cover",
                  }}>
                      <div className="d-flex justify-content-between align-items-center">
                          <h3 className="fs-2 fw-semibold mb-0">FTE Budget Plan</h3>

                          <div>
                              <h3 className="mb-1">IT & Facilities Dept.</h3>
                              <p className="mb-0">Not your department? <Link href="" className="text-white text-decoration-underline cursor-pointer">Sign Out</Link></p>
                          </div>
                      </div>
                  </div>
              </div>
          </div>

          <div className="row mb-3">
              <div className="col-4">
                  <div className="card  rounded-0 p-4" style={{ borderLeft: "6px solid #15803d"}}>
                    <h4 className="fw-semibold mb-2">Current Year Plan 2025</h4>
                    <p>Get started by requesting a new FTE for the current financial year.</p>
                    <button
                        className="btn bg-danger text-white btn-md w-50"
                        onClick={() => handleNewFteRequest()}>
                        <i className="fa fa-plus me-1" />
                        Request New FTE
                    </button>
                  </div>
              </div>

              <div className="col-4">
                  <div className="card  rounded-0 p-4" style={{ borderLeft: "6px solid #1d4ed8"}}>
                      <h4 className="fw-semibold mb-1">Total Cost For Yr 2025</h4>
                      <p>This shows the total cost you have spent on your FTEs for financial year 2025.</p>
                      <p className="fs-18 fw-light">KES 400,000</p>
                  </div>
              </div>

              <div className="col-4">
                  <div className="card  rounded-0 p-4" style={{ borderLeft: "6px solid #b91c1c"}}>
                      <h4 className="fw-semibold mb-1">Cost Not Spent</h4>
                      <p>This marks the amount not spent on hiring new FTEs for the financial year.</p>
                      <p className="fs-18 fw-light">KES 500,000</p>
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
              size="md"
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
