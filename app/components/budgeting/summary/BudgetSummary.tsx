"use client";

import React, {useState} from "react";
import {NewspaperIcon, Pen, Plane, Users} from "lucide-react";
import {GraphDown, GraphUp, MoneySquare, Notes, WarningTriangle} from "iconoir-react";
import ReactApexChart from 'react-apexcharts';
import FormSelect from "@/app/components/inputs/FormSelect";
import { ApexOptions } from "apexcharts";

export default function BudgetSummary() {
    const [summaryYearsChart] = useState({
        series: [
            {
                name: 'Approved Budget',
                data: [150000, 80000, 250000, 150000, 800000],
            },
        ],
        options: {
            chart: {
                type: 'line',
                height: 350,
                toolbar: {
                    show: false,
                },
            },
            stroke: {
                curve: 'smooth',
                width: 3,
            },
            colors: ['#334155'],
            markers: {
                size: 5,
                color: '#FFFFFF',
                strokeColor: '#000000',
            },
            xaxis: {
                categories: ['2020', '2021', '2023', '2024', '2025'],
                labels: {
                    show: false,
                },
                axisBorder: {
                    show: false,
                },
                axisTicks: {
                    show: false,
                },
            },
            yaxis: {
                show: false,
            },
            grid: {
                show: false,
            },
            title: {
                text: undefined,
            },
        },
    });

    const [budgetShare] = useState({
        series: [70, 30],
        options: {
            chart: {
                type: 'donut',
                height: 300,
            },
            labels: ['Total Remaining Budget Share', 'Allocated Budget Share'],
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
            colors: ['#fee2e2', '#dc2626'],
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

    const [yearlyBudget] = useState({
        series: [
            {
                name: 'FTE',
                data: [44, 55, 41, 67, 22, 43],
            },
            {
                name: 'Travel',
                data: [13, 23, 20, 8, 13, 27],
            },
            {
                name: 'Procurement',
                data: [11, 17, 15, 15, 21, 14],
            },
            {
                name: 'Investments',
                data: [11, 17, 15, 15, 21, 14],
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
                    formatter: (val) => `${val}%`,
                },
            },
            tooltip: {
                y: {
                    formatter: (val) => `${val}%`,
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
            colors: ['#10b981', '#ef4444', '#3b82f6', '#f59e0b'],
        },
    })

    const [lionsShare] = useState({
        series: [70, 30],
        options: {
            chart: {
                type: 'donut',
                height: 300,
            },
            labels: ['Total Remaining Budget Share', 'Allocated Budget Share'],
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
            colors: ['#ecfccb', '#65a30d'],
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

    const [yearlySpendingChart] = useState({
        series: [
            {
                name: 'FTE',
                data: [100000, 120000, 300000, 100003, 110000, 100005],
            },
            {
                name: 'Travel',
                data: [250000, 500000, 600000, 500008, 650000, 500000],
            },
            {
                name: 'Procurement',
                data: [150000, 70000, 90000, 80000, 100000, 90000],
            },
            {
                name: 'Investments',
                data: [30000, 40000, 50000, 60000, 40000, 30000],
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
            colors: ['#10b981', '#ef4444', '#3b82f6', '#f59e0b'],
            xaxis: {
                categories: ['2020', '2021', '2022', '2023', '2024', '2025'],
            },
            yaxis: {
                title: { text: 'Amount in KES' },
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

    const [travelBudgetShare] = useState({
        series: [70, 30],
        options: {
            chart: {
                type: 'donut',
                height: 300,
            },
            labels: ['Remaining Org Budget', 'Allocated Travel Budget'],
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
            colors: ['#ede9fe', '#7c3aed'],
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

    const YEAR_OPTIONS = [
        { code: "2021", description: "2021" },
        { code: "2022", description: "2022" },
        { code: "2023", description: "2023" },
        { code: "2024", description: "2024" },
        { code: "2025", description: "2025" },
    ]

    return (
        <div className="">
            <div className="row gx-1 align-items-stretch mb-1">
                <div className="col-3 d-flex flex-column">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">APPROVED ORG BUDGET</p>

                        <h4 className="fw-medium mb-2 text-dark fs-26">
                            KES 4,800,000
                        </h4>

                        <div className="d-flex align-items-center mb-1">
                            <GraphUp className="text-success me-1"/>
                            <p className="mb-0 text-gray-800 fw-medium">+10% increase from previous year.</p>
                        </div>

                        <div id="summary-years-chart">
                            <ReactApexChart
                                options={summaryYearsChart.options as ApexOptions}
                                series={summaryYearsChart.series}
                                type="line"
                                height={120}
                            />
                        </div>

                        <p className="fs-12 fw-medium mb-0">An overview of the recent years.</p>
                    </div>

                    <div className="card mb-0 border rounded-2 h-100 p-4">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">BUDGET SPENDING</p>
                        <div className="progress mb-3">
                            <div className="progress-bar bg-success" role="progressbar" style={{width: '25%'}} aria-valuenow={25} aria-valuemin={0} aria-valuemax={100}>
                            </div>
                        </div>
                        <p className="mb-0 fs-12 fw-medium">We have only used 25% (KES 950,000) of our budget so far.</p>
                    </div>
                </div>

                <div className="col-3">
                    <div className="card mb-0 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">ALLOCATED BUDGET SHARE</p>
                        <div id="budget-share-chart">
                            <ReactApexChart
                                options={budgetShare.options as ApexOptions}
                                series={budgetShare.series}
                                type="donut"
                                height={220}
                            />
                        </div>

                        <div className="d-flex align-items-center justify-content-center mt-1 mb-1">
                            <div className="d-flex align-items-center me-2">
                                <div style={{ width: '10px', height: '10px', backgroundColor: '#dc2626'}}>
                                </div>
                                <p className="mb-0 ms-1">Allocated Budget</p>
                            </div>

                            <div className="d-flex align-items-center">
                                <div style={{ width: '10px', height: '10px', backgroundColor: '#fee2e2'}}>
                                </div>
                                <p className="mb-0 ms-1">Remaining Total Inst. Budget</p>
                            </div>
                        </div>

                        <hr/>

                        <p className="mb-2">We have been allocated <b>30%</b> of the total organisation budget.</p>

                        <div className="d-flex align-items-center">
                            <GraphDown className="text-danger me-1"/>
                            <p className="mb-0 text-gray-800 fw-medium">-5% decrease from previous year.</p>
                        </div>
                    </div>
                </div>

                <div className="col-6">
                    <div className="card mb-0 border rounded-2 p-4 h-100">
                        <div className="mb-1 d-flex align-items-center">
                            <p className="fs-12 text-gray-700 mb-0 fw-medium me-auto">YEAR OVER YEAR BUDGET GROWTH</p>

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
                        <div id="year-over-year-chart">
                            <ReactApexChart
                                options={yearlyBudget.options as ApexOptions}
                                series={yearlyBudget.series}
                                type="bar"
                                height={370}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="row gx-1 align-items-stretch mb-4">
                <div className="col-3">
                    <div className="card mb-0 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">LIONS SHARE</p>

                        <div className="d-flex align-items-center mb-2">
                            <h4 className="fw-medium mb-0 text-dark me-1 fs-26">
                                Travel
                            </h4>

                            <p className="mb-0 text-sm">KES 2,500,000</p>
                        </div>

                        <div id="budget-share-chart">
                            <ReactApexChart
                                options={lionsShare.options as ApexOptions}
                                series={lionsShare.series}
                                type="donut"
                                height={220}
                            />
                        </div>

                        <div className="d-flex align-items-center justify-content-center mt-1 mb-1">
                            <div className="d-flex align-items-center me-2">
                                <div style={{ width: '10px', height: '10px', backgroundColor: '#65a30d'}}>
                                </div>
                                <p className="mb-0 ms-1">Travel Budget</p>
                            </div>

                            <div className="d-flex align-items-center">
                                <div style={{ width: '10px', height: '10px', backgroundColor: '#ecfccb'}}>
                                </div>
                                <p className="mb-0 ms-1">Remaining Budget</p>
                            </div>
                        </div>

                        <hr/>

                        <p className="mb-2">Travel was allocated <b>30%</b> of the total organisation budget.</p>

                        <div className="d-flex align-items-center">
                            <GraphUp className="text-success me-1"/>
                            <p className="mb-0 text-gray-800 fw-medium">+5% increase from previous year.</p>
                        </div>
                    </div>
                </div>

                <div className="col-6">
                    <div className="card mb-0 border rounded-2 p-4 h-100">
                        <div className="mb-1 d-flex align-items-center">
                            <p className="fs-12 text-gray-700 mb-0 fw-medium me-auto">YEAR OVER YEAR SPENDING</p>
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
                                options={yearlySpendingChart.options as ApexOptions}
                                series={yearlySpendingChart.series}
                                type="line"
                                height={380}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-3">
                    <div className="card mb-0 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">SUMMARY</p>
                        <div className="d-flex align-items-center mb-1">
                            <Notes className="text-gray-700 me-2"/>
                            <p className="mb-0">Actual Budget: <b>KES 4,800,000</b></p>
                        </div>
                        <div className="d-flex align-items-center mb-2">
                            <Pen size={20} className="text-gray-700 me-2"/>
                            <p className="mb-0">Planned Budget: <b>KES 6,000,000</b></p>
                        </div>

                        <div className="d-flex align-items-center mb-1">
                            <WarningTriangle className="text-danger me-2"/>
                            <p className="mb-0">There is a deficit of KES 1,200,000 in our budget.</p>
                        </div>

                        <hr/>

                        <p className="fs-12 text-gray-700 mb-1 fw-medium">REMEDIES</p>
                        <ul className="mb-0">
                            <li>Reduce cost on Travel.</li>
                            <li>Reduce cost on FTEs.</li>
                            <li>Have a cost analysis documentation.</li>
                        </ul>

                        <hr/>
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">FORECAST FOR NEXT YEAR</p>
                        <div className="d-flex align-items-center mb-1">
                            <Plane size={20} className="text-gray-700 me-2"/>
                            <p className="mb-0">Travel: <b>5% increase</b></p>
                        </div>

                        <div className="d-flex align-items-center mb-1">
                            <Users size={20} className="text-gray-700 me-2"/>
                            <p className="mb-0">FTE: <b>10% increase</b></p>
                        </div>

                        <div className="d-flex align-items-center mb-1">
                            <NewspaperIcon size={20} className="text-gray-700 me-2"/>
                            <p className="mb-0">Procurement: <b>2% decrease</b></p>
                        </div>

                        <div className="d-flex align-items-center">
                            <MoneySquare className="text-gray-700 me-2"/>
                            <p className="mb-0">Investments: <b>5% increase</b></p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="row gx-1">
                <div className="col-12 mb-4 px-2 ">
                    <h5 className="fw-semibold mb-1 fs-18">Bird's eye view of other modules</h5>
                    <p className="mb-0">Navigate to the tabs for a more detailed view of a particular category.</p>
                </div>
            </div>

            <div className="row gx-1 align-items-stretch mb-1">
                <div className="col-3 d-flex flex-column h-100">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">APPROVED FTE BUDGET</p>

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
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">APPROVED TRAVEL BUDGET</p>

                        <h4 className="fw-medium mb-2 text-dark fs-26">
                            KES 2,500,000
                        </h4>

                        <div className="d-flex align-items-center mb-1">
                            <GraphDown className="text-danger me-1"/>
                            <p className="mb-0 text-gray-800 fw-medium">-15% decrease from previous year.</p>
                        </div>

                        <div id="travel-budget-share">
                            <ReactApexChart
                                options={travelBudgetShare.options as ApexOptions}
                                series={travelBudgetShare.series}
                                type="donut"
                                height={220}
                            />
                        </div>

                        <div className="d-flex align-items-center justify-content-center mt-1 mb-1">
                            <div className="d-flex align-items-center me-2">
                                <div style={{ width: '10px', height: '10px', backgroundColor: '#7c3aed'}}>
                                </div>
                                <p className="mb-0 ms-1">Allocated Travel Budget</p>
                            </div>

                            <div className="d-flex align-items-center">
                                <div style={{ width: '10px', height: '10px', backgroundColor: '#ede9fe'}}>
                                </div>
                                <p className="mb-0 ms-1">Remaining Org Budget</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
