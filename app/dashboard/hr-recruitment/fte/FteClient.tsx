"use client";

import {useBreadcrumb} from "@/app/context/BreadcrumbContext";
import React, {useEffect, useState} from "react";
import CustomModal from "../../../components/modals/CustomModal";
import {ClipboardList, Delete, Layers3, PlusCircle, User} from "lucide-react";
import RequestFteForm from "@/app/components/recruitment/fte/forms/RequestFteForm";
import FteTable from "@/app/components/recruitment/fte/FteTable";
import {Tab, Tabs} from "react-bootstrap";
import CompareFteModal from "@/app/components/recruitment/fte/CompareFteModal";
import SummaryCards from "@/app/components/cards/SummaryCards";

export default function FteClient() {
    const { setBreadcrumb } = useBreadcrumb();
    const [modalType, setModalType] = useState('new');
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
            textColorClass: "text-danger",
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
                path: "/dashboard/hr-recruitment/recruitment",
            },
            {
                label: "FTEs",
                path: "/dashboard/hr-recruitment/fte",
            },
        ]);
    }, [setBreadcrumb]);

    const handleNewFteRequest = () => {
        setModalType('new');
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
    };

    const compareFteData = () => {
        setModalType('compare');
        setShowModal(true);
    }

  return (
      <div className="page-content dashboard-container p-3">
          <p className="fs-18 fw-bold">AP2025</p>

          <div className="row gx-1 mb-2">
              <div className="col-12">
                  <SummaryCards
                      cards={cards}
                      layout="horizontal"
                      currentPlacement="top"
                      onPlacementChange=""
                      actionButton={
                          <button className="btn bg-danger text-white btn-md" onClick={handleNewFteRequest}>
                              <i className="fa fa-plus me-1" />
                              Request New FTE
                          </button>
                      }
                  />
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
              title={modalType === "new" ? "Request A New FTE" : "FTE comparison View"}
              size="xl"
              titleIcon={<PlusCircle size={18} className="text-white" />}
          >
              <div className="row">
                  <div className="col-12">
                        {modalType === 'new' ? (
                            <RequestFteForm />
                        ) : (
                            <CompareFteModal />
                        )}
                  </div>
              </div>
          </CustomModal>
      </div>
  );
}
