"use client";

import React, {useEffect, useState} from "react";
import {useBreadcrumb} from "@/app/context/BreadcrumbContext";
import {Tab, Tabs} from "react-bootstrap";
import TravelPlanTable from "@/app/components/budgeting/travel/TravelPlanTable";
import {Globe, Layers3, MapPin, Plane, PlusCircle} from "lucide-react";
import CustomModal from "@/app/components/modals/CustomModal";
import TravelPlanForm from "@/app/components/budgeting/travel/forms/TravelPlanForm";
import SummaryCards from "@/app/components/cards/SummaryCards";

export default function TravelClient() {
    const { setBreadcrumb } = useBreadcrumb();
    const [showModal, setShowModal] = useState(false);

    const cards = [
        {
            title: "Local",
            value: 3,
            description: "Local Trips",
            icon: <MapPin size={28} />,
            bgColorClass: "bg-light-warning",
            textColorClass: "text-warning",
        },
        {
            title: "Regional",
            value: 3,
            description: "Regional Trips",
            icon: <Plane size={28} />,
            bgColorClass: "bg-light-success",
            textColorClass: "text-info",
        },
        {
            title: "International",
            value: 2,
            description: "International Trips",
            icon: <Globe size={28} />,
            bgColorClass: "bg-success-subtle",
            textColorClass: "text-success",
        },
        {
            title: "Total",
            value: 17,
            description: "Total Trips",
            icon: <Layers3 size={28} />,
            bgColorClass: "bg-light-warning",
            textColorClass: "text-secondary",
        },
    ];

    const [placement, setPlacement] = useState<
        "right" | "top" | "bottom" | "left"
        >("right");

    const handleChangePlacement = (newPlacement: typeof placement) => {
        setPlacement(newPlacement);
        localStorage.setItem("advancePlacement", newPlacement);
    };

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            {
                label: "Finance & Procurement",
                path: "/dashboard/finance-procurement",
            },
            {
                label: "Budgeting",
                path: "/dashboard/finance-procurement/budgeting",
            },
            {
                label: "Travel Plan",
                path: "/dashboard/finance-procurement/budgeting/travel",
            },
        ]);
    }, [setBreadcrumb]);

    const data = [
        {
            year: "2024",
            tripType: "Local",
            duration: "3 days",
            destination: "Kisumu",
            purpose: "Team building",
            status: "Pending"
        },
        {
            year: "2023",
            tripType: "Local",
            duration: "3 days",
            destination: "Mombasa",
            purpose: "Conference attendance",
            status: "Approved"
        },
        {
            year: "2023",
            tripType: "Local",
            duration: "1 day",
            destination: "Nairobi",
            purpose: "Annual retreat",
            status: "Approved"
        },
        {
            year: "2024",
            tripType: "Regional",
            duration: "5 days",
            destination: "Kampala",
            purpose: "Conference attendance",
            status: "Pending"
        },
        {
            year: "2023",
            tripType: "Regional",
            duration: "5 days",
            destination: "Kigali",
            purpose: "Conference attendance",
            status: "Pending"
        },
        {
            year: "2024",
            tripType: "International",
            duration: "10 days",
            destination: "London",
            purpose: "Training workshop",
            status: "Approved"
        },
        {
            year: "2023",
            tripType: "International",
            duration: "10 days",
            destination: "New York",
            purpose: "Training workshop",
            status: "Approved"
        }
    ]

    const tabs = [
        { key: "local", label: "Local", data: data.filter(item => item.tripType === "Local") },
        { key: "regional", label: "Regional", data: data.filter(item => item.tripType === "Regional") },
        { key: "international", label: "International", data: data.filter(item => item.tripType === "International") },
    ];

    const setupTravelPlan = () => {
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
    };

    return (
        <div className="page-content dashboard-container p-3">

            <div className="row gx-1 mb-2">
                <div className="col-12">
                    <SummaryCards
                        title="Allocated Trips"
                        cards={cards}
                        layout="horizontal"
                        currentPlacement={placement}
                        onPlacementChange={handleChangePlacement}
                        actionButton={
                            <button className="btn bg-danger text-white btn-md" onClick={setupTravelPlan}>
                                <i className="fa fa-plus me-1" />
                                Setup Travel Plan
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
                                        <TravelPlanTable data={tab.data} />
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
                title="Setup Travel Plan"
                size="xl"
                titleIcon={<PlusCircle size={18} className="text-white" />}
            >
                <div className="row">
                    <div className="col-12">
                        <TravelPlanForm />
                    </div>
                </div>
            </CustomModal>
        </div>
    )
}
