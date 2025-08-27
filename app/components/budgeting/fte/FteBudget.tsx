"use client";

import {CalendarFold, Pen, PlusCircle, Shield, SquareUserRound, StickyNote, Users} from "lucide-react";
import React, {useState} from "react";
import ReactApexChart from "react-apexcharts";
import {GraphUp, Notes, WarningTriangle} from "iconoir-react";
import FormSelect from "@/app/components/inputs/FormSelect";
import CompareFteModal from "@/app/components/recruitment/fte/CompareFteModal";
import CustomModal from "@/app/components/modals/CustomModal";
import { ApexOptions } from "apexcharts";

export default function FteBudget() {
    const [modalType, setModalType] = useState('comparison');
    const [showModal, setShowModal] = useState(false);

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

    const [actualAndPlannedChart] = useState({
        series: [
            {
                name: 'Actual',
                data: [130000, 830000, 200000, 80000, 130000, 270000],
            },
            {
                name: 'Planned',
                data: [440000, 550000, 410000, 670000, 220000, 430000],
            },
        ],
        options: {
            chart: {
                type: 'bar',
                toolbar: { show: false },
            },
            plotOptions: {
                bar: {
                    horizontal: false,
                },
            },
            dataLabels: {
                enabled: false,
            },
            stroke: {
                width: 1,
                colors: ['#fff'],
            },
            xaxis: {
                categories: ['2020', '2021', '2022', '2023', '2024', '2025'],
                labels: {
                    style: {
                        fontSize: '12px',
                    },
                },
            },
            yaxis: {
                labels: {
                    formatter: (val) => `${val}`,
                },
                title: {
                    text: 'Amount in KES',
                }
            },
            tooltip: {
                y: {
                    formatter: (val) => `${val}`,
                },
            },
            fill: {
                opacity: 1,
            },
            legend: {
                position: 'bottom',
                horizontalAlign: 'center',
                offsetX: 10,
            },
            colors: ['#e11d48', '#ffe4e6'],
        },
    })

    const YEAR_OPTIONS = [
        { code: "2021", description: "2021" },
        { code: "2022", description: "2022" },
        { code: "2023", description: "2023" },
        { code: "2024", description: "2024" },
        { code: "2025", description: "2025" },
    ]

    const showDetailedComparison = () => {
        setModalType('comparison');
        setShowModal(true);
    }

    const handleCloseModal = () => {
        setShowModal(false);
    };

    return (
        <div>
            <div className="row gx-1 align-items-stretch mb-1">
                <div className="col-3">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <div className="mb-1 d-flex align-items-center">
                            <p className="fs-12 text-gray-700 mb-0 me-auto fw-medium">APPROVED FTE BUDGET</p>
                            <a href="/dashboard/hr-recruitment/fte" className="text-blue fw-medium text-decoration-underline link-offset-3 text-center">Request & view FTEs</a>
                        </div>

                        <h4 className="fw-medium mb-2 text-dark fs-26">
                            KES 1,500,000
                        </h4>

                        <div className="d-flex align-items-center mb-1">
                            <GraphUp className="text-success me-1"/>
                            <p className="mb-0 text-gray-800 fw-medium">+6.45% increase from previous year.</p>
                        </div>

                        <div id="fte-budget-share">
                            <ReactApexChart
                                options={fteBudgetShare.options as ApexOptions}
                                series={fteBudgetShare.series}
                                type="donut"
                                height={220}
                            />
                        </div>

                        <div className="d-flex align-items-center justify-content-center mt-1 mb-0">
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

                <div className="col-3">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">PLANNED HEAD COUNT</p>
                        <h4 className="fw-medium mb-2 text-dark fs-26">
                            50
                        </h4>

                        <div className="d-flex align-items-center mb-1">
                            <GraphUp className="text-success me-1"/>
                            <p className="mb-0 text-gray-800 fw-medium">+3% increase from previous year.</p>
                        </div>

                        <hr/>

                        <p className="fs-12 text-gray-700 mb-1 fw-medium">FILLED POSITIONS</p>
                        <div className="progress mb-3">
                            <div className="progress-bar bg-dark" role="progressbar" style={{width: '20%'}} aria-valuenow={20} aria-valuemin={0} aria-valuemax={100}>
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

                <div className="col-6">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <div className="mb-1 d-flex align-items-center">
                            <p className="fs-12 text-gray-700 mb-0 me-auto fw-medium">FTE GROWTH OVER TIME</p>
                            <div className="d-flex align-items-center">
                                <FormSelect
                                    label=""
                                    value="2021"
                                    onChange={(value) => console.log(value)}
                                    options={YEAR_OPTIONS}
                                    required
                                />

                                <p className="mb-0 mx-2">To</p>

                                <FormSelect
                                    label=""
                                    value="2025"
                                    onChange={(value) => console.log(value)}
                                    options={YEAR_OPTIONS}
                                    required
                                />
                            </div>
                        </div>

                        <div id="fte-growth-chart">
                            <ReactApexChart
                                options={staffTrendChart.options as ApexOptions}
                                series={staffTrendChart.series}
                                type="line"
                                height={330}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="row gx-1 align-items-stretch mb-1">
                <div className="col-5">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <div className="mb-1 d-flex align-items-center">
                            <p className="fs-12 text-gray-700 mb-0 me-auto fw-medium">ACTUAL VS PLANNED BUDGET USAGE</p>
                            <div className="d-flex align-items-center">
                                <FormSelect
                                    label=""
                                    value="2021"
                                    onChange={(value) => console.log(value)}
                                    options={YEAR_OPTIONS}
                                    required
                                />

                                <p className="mb-0 mx-2">To</p>

                                <FormSelect
                                    label=""
                                    value="2025"
                                    onChange={(value) => console.log(value)}
                                    options={YEAR_OPTIONS}
                                    required
                                />
                            </div>
                        </div>
                        <div id="fte-actual-planned-chart">
                            <ReactApexChart
                                options={actualAndPlannedChart.options as ApexOptions}
                                series={actualAndPlannedChart.series}
                                type="bar"
                                height={370}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-4">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <div className="mb-2 d-flex align-items-center">
                            <p className="fs-12 text-gray-700 mb-0 me-auto fw-medium">BREAKDOWN PER CATEGORY</p>
                            <button className="btn btn-link text-blue fw-medium text-decoration-underline link-offset-3 text-center py-0" onClick={showDetailedComparison}>View Detailed Comparison</button>
                        </div>
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                            <tr>
                                <th className="fw-bold">Category</th>
                                <th className="fw-bold">Planned Budget</th>
                                <th className="fw-bold">Actual Budget</th>
                            </tr>
                            </thead>

                            <tbody>
                            <tr>
                                <td>Full-Time Staff</td>
                                <td>KES 1,500,000</td>
                                <td className="">KES 1,400,000</td>
                            </tr>
                            <tr>
                                <td>Consultants</td>
                                <td>KES 1,500,000</td>
                                <td className="">KES 1,400,000</td>
                            </tr>
                            <tr>
                                <td>Temp Hires</td>
                                <td>KES 1,500,000</td>
                                <td className="">KES 1,400,000</td>
                            </tr>
                            <tr>
                                <td>Interns</td>
                                <td>KES 1,500,000</td>
                                <td className="">KES 1,400,000</td>
                            </tr>
                            <tr>
                                <td>Detachments</td>
                                <td>KES 1,500,000</td>
                                <td className="">KES 1,400,000</td>
                            </tr>
                            </tbody>
                        </table>

                        <hr/>

                        <p className="mb-0"><b>Consultants</b> get most budget allocation of the total FTE budget (KES 1,500,000).</p>
                    </div>
                </div>

                <div className="col-3">
                    <div className="card mb-0 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">SUMMARY</p>
                        <div className="d-flex align-items-center mb-1">
                            <Notes className="text-gray-700 me-2"/>
                            <p className="mb-0">Actual Budget: <b>KES 1,500,000</b></p>
                        </div>
                        <div className="d-flex align-items-center mb-2">
                            <Pen size={20} className="text-gray-700 me-2"/>
                            <p className="mb-0">Planned Budget: <b>KES 2,000,000</b></p>
                        </div>

                        <div className="d-flex align-items-center mb-1">
                            <WarningTriangle className="text-danger me-2"/>
                            <p className="mb-0">There is a deficit of KES 1,200,000 in our FTE budget.</p>
                        </div>

                        <hr/>

                        <p className="fs-12 text-gray-700 mb-1 fw-medium">REMEDIES</p>
                        <ul className="mb-0">
                            <li>Reduce number of consultants.</li>
                            <li>Hire on time.</li>
                            <li>Increase overall FTE budget .</li>
                        </ul>

                        <hr/>
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">FORECAST FOR NEXT YEAR</p>
                        <div className="row gx-1 mb-2">
                            <div className="col-6">
                                <div className="d-flex align-items-center">
                                    <Users size={16} className="me-1"/>
                                    <p className="mb-0 fw-medium">Full-Time Staff: 1</p>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="d-flex align-items-center">
                                    <StickyNote size={16} className="me-1"/>
                                    <p className="mb-0 fw-medium">Consultants: 3</p>
                                </div>
                            </div>
                        </div>
                        <div className="row gx-1 mb-2">
                            <div className="col-6">
                                <div className="d-flex align-items-center">
                                    <CalendarFold size={16} className="me-1"/>
                                    <p className="mb-0 fw-medium">Temp Hires: 6</p>
                                </div>
                            </div>
                            <div className="col-6">
                                <div className="d-flex align-items-center">
                                    <SquareUserRound size={16} className="me-1"/>
                                    <p className="mb-0 fw-medium">Interns: 4</p>
                                </div>
                            </div>
                        </div>
                        <div className="row gx-1">
                            <div className="col-6">
                                <div className="d-flex align-items-center">
                                    <Shield size={16} className="me-1"/>
                                    <p className="mb-0 fw-medium">Detachments: 1</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <CustomModal
                show={showModal}
                onClose={handleCloseModal}
                title={modalType === "comparison" && "FTE comparison View"}
                size="xl"
                titleIcon={<PlusCircle size={18} className="text-white" />}
            >
                <div className="row">
                    <div className="col-12">
                        {modalType === 'comparison' && <CompareFteModal />}
                    </div>
                </div>
            </CustomModal>
        </div>
    );
}
