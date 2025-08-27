"use client";

import {
    ArrowRight,
    Briefcase,
    BriefcaseBusiness, CalendarFold,
    ClipboardList,
    Delete,
    Layers3,
    PlusCircle, Shield, SquareUserRound, StickyNote,
    User,
    Users
} from "lucide-react";
import React, {useState} from "react";
import {Tab, Tabs} from "react-bootstrap";
import FteTable from "@/app/components/recruitment/fte/FteTable";
import CustomModal from "@/app/components/modals/CustomModal";
import RequestFteForm from "@/app/components/recruitment/fte/forms/RequestFteForm";
import CompareFteModal from "@/app/components/recruitment/fte/CompareFteModal";
import {GraphUp} from "iconoir-react";
import ReactApexChart from "react-apexcharts";

export default function FteBudget() {
    const [fteBudgetShare] = useState({
        series: [85, 15],
        options: {
            chart: {
                type: 'donut',
                height: 300,
            },
            labels: ['Remaining Org Budget', 'Allocated FTE Share'],
            legend: {
                show: false,
            },
            tooltip: {
                enabled: true,
                theme: 'light',
                fillSeriesColor: false,
                marker: {
                    show: false,
                },
                y: {
                    formatter: (val) => `${val}%`,
                },
            },
            colors: ['#dcfce7', '#16a34a'],
            stroke: {
                show: false,
            },
            plotOptions: {
                pie: {
                    donut: {
                        size: '35%',
                        labels: {
                            show: true,
                            name: {
                                show: false,
                            },
                            value: {
                                show: true,
                                fontSize: '22px',
                                fontWeight: 600,
                                formatter: (val) => `${val}%`,
                            },
                            total: {
                                show: false,
                            },
                        },
                    },
                },
            },
            dataLabels: {
                enabled: false,
            },
            states: {
                hover: {
                    filter: {
                        type: 'none',
                    },
                },
                active: {
                    filter: {
                        type: 'none',
                    },
                },
            },
        },
    });

    const [staffTrendChart] = useState({
        series: [
            {
                name: 'Full Time Staff',
                data: [25, 50, 60, 58, 65, 50],
            },
            {
                name: 'Interns',
                data: [10, 12, 30, 13, 11, 15],
            },
            {
                name: 'Consultants',
                data: [15, 7, 9, 8, 10, 9],
            },
            {
                name: 'Temp Hires',
                data: [3, 4, 5, 6, 4, 3],
            },
            {
                name: 'Detachments',
                data: [1, 0, 8, 3, 3, 6],
            },
        ],
        options: {
            chart: {
                type: 'line',
                height: 350,
                toolbar: { show: false },
            },
            stroke: {
                curve: 'smooth',
                width: 2,
            },
            markers: {
                size: 4,
                strokeWidth: 2,
                strokeColors: '#fff',
            },
            colors: ['#1E3A8A', '#059669', '#F59E0B', '#DC2626', '#292524'],
            xaxis: {
                categories: ['2020', '2021', '2022', '2023', '2024', '2025'],
            },
            yaxis: {
                title: { text: 'Number of Staff' },
                min: 0,
            },
            legend: {
                position: 'bottom',
                horizontalAlign: 'center',
            },
            tooltip: {
                shared: true,
                intersect: false,
            },
            grid: {
                strokeDashArray: 4,
            },
        },
    });

    return (
        <div className="row gx-1 align-items-stretch">
            <div className="col-3 d-flex flex-column h-100">
                <div className="card mb-1 border rounded-2 p-4 h-100">
                    <p className="fs-12 text-gray-700 mb-1 fw-medium">APPROVED FTE BUDGET</p>

                    <h4 className="fw-medium mb-2 text-dark fs-26">
                        KES 1,500,000
                    </h4>

                    <div className="d-flex align-items-center mb-1">
                        <GraphUp size={28} className="text-success me-1"/>
                        <p className="mb-0 text-gray-800 fw-medium">+6.45% increase from previous year.</p>
                    </div>

                    <div id="fte-budget-share">
                        <ReactApexChart
                            options={fteBudgetShare.options}
                            series={fteBudgetShare.series}
                            type="donut"
                            height={220}
                        />
                    </div>

                    <div className="d-flex align-items-center justify-content-center mt-1 mb-1">
                        <div className="d-flex align-items-center me-2">
                            <div style={{ width: '10px', height: '10px', backgroundColor: '#16a34a'}}>
                            </div>
                            <p className="mb-0 ms-1">Allocated FTE Budget</p>
                        </div>

                        <div className="d-flex align-items-center">
                            <div style={{ width: '10px', height: '10px', backgroundColor: '#dcfce7'}}>
                            </div>
                            <p className="mb-0 ms-1">Remaining Org Budget</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-3 d-flex flex-column h-100">
                <div className="card mb-1 border rounded-2 p-4 h-100">
                    <p className="fs-12 text-gray-700 mb-1 fw-medium">PLANNED HEAD COUNT</p>
                    <h4 className="fw-medium mb-2 text-dark fs-26">
                        50
                    </h4>

                    <div className="d-flex align-items-center mb-1">
                        <GraphUp size={28} className="text-success me-1"/>
                        <p className="mb-0 text-gray-800 fw-medium">+3% increase from previous year.</p>
                    </div>

                    <hr/>

                    <p className="fs-12 text-gray-700 mb-1 fw-medium">FILLED POSITIONS</p>
                    <div className="progress mb-3">
                        <div className="progress-bar bg-dark" role="progressbar" style={{width: '20%'}} aria-valuenow="20" aria-valuemin="0" aria-valuemax="100">
                        </div>
                    </div>

                    <p className="mb-0 fs-12 fw-medium">We have only filled <b>20%</b> (10) FTE of our planned headcount so far.</p>

                    <hr/>

                    <div className="row gx-1 mb-2">
                        <div className="col-6">
                            <div className="d-flex align-items-center">
                                <Users size={16} className="me-1"/>
                                <p className="mb-0 fw-medium">Full-Time Staff: 1/5</p>
                            </div>
                        </div>
                        <div className="col-6">
                            <div className="d-flex align-items-center">
                                <StickyNote size={16} className="me-1"/>
                                <p className="mb-0 fw-medium">Consultants: 3/10</p>
                            </div>
                        </div>
                    </div>
                    <div className="row gx-1 mb-2">
                        <div className="col-6">
                            <div className="d-flex align-items-center">
                                <CalendarFold size={16} className="me-1"/>
                                <p className="mb-0 fw-medium">Temp Hires: 6/15</p>
                            </div>
                        </div>
                        <div className="col-6">
                            <div className="d-flex align-items-center">
                                <SquareUserRound size={16} className="me-1"/>
                                <p className="mb-0 fw-medium">Interns: 4/10</p>
                            </div>
                        </div>
                    </div>
                    <div className="row gx-1">
                        <div className="col-6">
                            <div className="d-flex align-items-center">
                                <Shield size={16} className="me-1"/>
                                <p className="mb-0 fw-medium">Detachments: 1/4</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-6 d-flex flex-column h-100">
                <div className="card mb-1 border rounded-2 p-4 h-100">
                    <p className="fs-12 text-gray-700 mb-1 fw-medium">FTE GROWTH OVER TIME</p>

                    <div id="fte-growth-chart">
                        <ReactApexChart
                            options={staffTrendChart.options}
                            series={staffTrendChart.series}
                            type="line"
                            height={300}
                        />
                    </div>
                </div>
            </div>








            {/*<div className="row gx-1 mb-2">*/}
                {/*<div className="col-3">*/}
                {/*    <div className="card text-success" style={{ borderLeft: "6px solid #15803d"}}>*/}
                {/*        <div className="card-body">*/}
                {/*            <div className="card-body pt-0">*/}
                {/*                <div className="mb-1">*/}
                {/*                    <Users size={22} />*/}
                {/*                </div>*/}

                {/*                <h4 className="fw-medium mb-2 fs-24">*/}
                {/*                    10*/}
                {/*                </h4>*/}

                {/*                <p className="mb-0 text-dark">Planned head count.</p>*/}
                {/*            </div>*/}
                {/*        </div>*/}
                {/*    </div>*/}
                {/*</div>*/}

                {/*<div className="col-3">*/}
                {/*    <div className="card text-info" style={{ borderLeft: "6px solid #1e40af"}}>*/}
                {/*        <div className="card-body">*/}
                {/*            <div className="card-body pt-0">*/}
                {/*                <div className="mb-1">*/}
                {/*                    <Briefcase size={22} />*/}
                {/*                </div>*/}

                {/*                <h4 className="fw-medium mb-2 fs-24">*/}
                {/*                    KES 400,000*/}
                {/*                </h4>*/}

                {/*                <p className="mb-0 text-dark">Approved FTE budget</p>*/}
                {/*            </div>*/}
                {/*        </div>*/}
                {/*    </div>*/}
                {/*</div>*/}
            {/*</div>*/}

            {/*<div className="row">*/}
            {/*    <div className="col-12">*/}
            {/*        <div className="card h-100 p-2">*/}
            {/*            <Tabs defaultActiveKey={tabs[0]?.key || "approved"} className="mb-0">*/}
            {/*                {tabs.map((tab) => (*/}
            {/*                    <Tab key={tab.key} eventKey={tab.key} title={`${tab.label} (${tab.data.length})`}>*/}
            {/*                        <div className="pt-3">*/}
            {/*                            <FteTable/>*/}
            {/*                        </div>*/}
            {/*                    </Tab>*/}
            {/*                ))}*/}
            {/*            </Tabs>*/}
            {/*        </div>*/}
            {/*    </div>*/}
            {/*</div>*/}

            {/*<CustomModal*/}
            {/*    show={showModal}*/}
            {/*    onClose={handleCloseModal}*/}
            {/*    title={modalType === "new" ? "Request A New FTE" : "FTE comparison View"}*/}
            {/*    size="xl"*/}
            {/*    titleIcon={<PlusCircle size={18} className="text-white" />}*/}
            {/*>*/}
            {/*    <div className="row">*/}
            {/*        <div className="col-12">*/}
            {/*            {modalType === 'new' ? (*/}
            {/*                <RequestFteForm />*/}
            {/*            ) : (*/}
            {/*                <CompareFteModal />*/}
            {/*            )}*/}
            {/*        </div>*/}
            {/*    </div>*/}
            {/*</CustomModal>*/}
        </div>
    );
}
