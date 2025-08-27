"use client";

import React, {useState} from "react";
import {GraphDown, Notes, WarningTriangle} from "iconoir-react";
import ReactApexChart from "react-apexcharts";
import {Calendar, Globe, MapIcon, MapPin, Pen, Plane} from "lucide-react";
import FormSelect from "@/app/components/inputs/FormSelect";
import { ApexOptions } from "apexcharts";

export default function TravelBudget() {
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

    const [tripDistributionChart] = useState({
        series: [60, 10, 30],
        options: {
            chart: {
                type: 'pie',
                height: 300,
            },
            labels: ['Local Trips', 'Regional Trips', 'International Trips'],
            legend: {
                show: true,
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
            colors: ['#fbbf24', '#4ade80', '#60a5fa'],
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

    const [overallTravelGrowth] = useState({
        series: [
            {
                name: 'Approved Budget',
                data: [150000, 800000, 2500000, 700000, 800000],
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

    const [travelGrowthChart] = useState({
        series: [
            {
                name: 'Local Trips',
                data: [250000, 500000, 600000, 580000, 650000, 500000],
            },
            {
                name: 'Regional Trips',
                data: [100000, 120000, 300000, 130000, 110000, 150000],
            },
            {
                name: 'International Trips',
                data: [150000, 70000, 90000, 80000, 100000, 90000],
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
            colors: ['#fbbf24', '#4ade80', '#60a5fa'],
            xaxis: {
                categories: ['2020', '2021', '2022', '2023', '2024', '2025'],
            },
            yaxis: {
                title: { text: 'Budget in KES' },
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

    const YEAR_OPTIONS = [
        { code: "2021", description: "2021" },
        { code: "2022", description: "2022" },
        { code: "2023", description: "2023" },
        { code: "2024", description: "2024" },
        { code: "2025", description: "2025" },
    ]

    return (
        <div>
            <div className="row gx-1 align-items-stretch mb-1">
                <div className="col-3">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <div className="mb-1 d-flex align-items-center">
                            <p className="fs-12 text-gray-700 mb-0 me-auto fw-medium">APPROVED TRAVEL BUDGET</p>
                            <a href="/dashboard/finance-procurement/budgeting/travel" className="text-blue fw-medium text-decoration-underline link-offset-3 text-center">View Travel Plan</a>
                        </div>

                        <h4 className="fw-medium mb-2 text-dark fs-26">
                            KES 1,500,000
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

                <div className="col-3">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">DISTRIBUTION OF TRIPS</p>

                        <div className="d-flex align-items-center mb-2">
                            <h4 className="fw-medium mb-0 text-dark me-1 fs-26">
                                10
                            </h4>

                            <p className="mb-0 text-sm">Trips planned</p>
                        </div>

                        <div id="trips-distribution-chart">
                            <ReactApexChart
                                options={tripDistributionChart.options as ApexOptions}
                                series={tripDistributionChart.series}
                                type="donut"
                                height={220}
                            />
                        </div>

                        <hr/>

                        <div className="row gx-1 mb-2">
                            <div className="col-6 col-md-4">
                                <div className="d-flex align-items-center">
                                    <MapIcon size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">Local Trips: <b>6</b></p>
                                </div>
                            </div>

                            <div className="col-6 col-md-4">
                                <div className="d-flex align-items-center">
                                    <Plane size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">Regional Trips: <b>1</b></p>
                                </div>
                            </div>

                            <div className="col-6 col-md-4">
                                <div className="d-flex align-items-center">
                                    <Globe size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">International Trips: <b>3</b></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-3">
                    <div className="card mb-0 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">COMPLETED TRIPS: <b className="text-dark">6</b>/10</p>
                        <div className="progress mb-3">
                            <div className="progress-bar bg-success" role="progressbar" style={{width: '60%'}} aria-valuenow={60} aria-valuemin={0} aria-valuemax={100}>
                            </div>
                        </div>

                        <p className="fs-12 text-gray-700 mb-1 fw-medium">UPCOMING TRIPS: <b className="text-dark">1</b>/10</p>
                        <div className="progress mb-3">
                            <div className="progress-bar bg-warning" role="progressbar" style={{width: '10%'}} aria-valuenow={10} aria-valuemin={0} aria-valuemax={100}>
                            </div>
                        </div>

                        <p className="fs-12 text-gray-700 mb-1 fw-medium">CANCELLED TRIPS: <b className="text-dark">3</b>/10</p>
                        <div className="progress">
                            <div className="progress-bar bg-danger" role="progressbar" style={{width: '30%'}} aria-valuenow={30} aria-valuemin={0} aria-valuemax={100}>
                            </div>
                        </div>

                        <div className="d-flex align-items-center mt-2 mb-1">
                            <WarningTriangle className="text-danger me-2"/>
                            <p className="mb-0">We need to re-allocated the cancelled trips budget.</p>
                        </div>

                        <hr/>

                        <p className="fs-12 text-gray-700 mb-1 fw-medium">NEXT UPCOMING TRIP</p>
                        <div className="row gx-1 mb-2">
                            <div className="col-6 col-md-4">
                                <div className="d-flex align-items-center">
                                    <Pen size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">Trip Type: <b>Local</b></p>
                                </div>
                            </div>

                            <div className="col-6 col-md-4">
                                <div className="d-flex align-items-center">
                                    <MapPin size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">Location: <b>Mombasa</b></p>
                                </div>
                            </div>

                            <div className="col-6 col-md-4">
                                <div className="d-flex align-items-center">
                                    <Calendar size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">Date: <b>July 1, 2025</b></p>
                                </div>
                            </div>
                        </div>

                        <div className="row gx-1">
                            <div className="col">
                                <div className="d-flex align-items-center">
                                    <Notes className="text-gray-700 me-2"/>
                                    <p className="mb-0">Purpose: <b>Conference Meeting</b></p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-3 d-flex flex-column">
                    <div className="card mb-1 border rounded-2 p-4 h-100" style={{backgroundColor: '#368C76', backgroundImage: 'url(/assets/images/carbon_footprint.png)', backgroundSize: 'cover'}}>
                        <div className="h-100 d-flex flex-column justify-content-center text-white">
                            <p className="fw-bold mb-1">Carbon Footprint</p>
                            <p className="mb-0" style={{fontSize: '36px'}}>3.5 Gigaton CO2e</p>
                        </div>
                    </div>

                    <div className="card mb-0 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">EMISSIONS PER TRAVEL CATEGORY</p>

                        <div className="row gx-1 mb-1">
                            <div className="col-12">
                                <div className="d-flex align-items-center">
                                    <MapIcon size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">Local Trips: <b>0.5 Gigaton CO2e</b></p>
                                </div>
                            </div>
                        </div>

                        <div className="row gx-1 mb-1">
                            <div className="col-12">
                                <div className="d-flex align-items-center">
                                    <Plane size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">Regional Trips: <b>1.5 Gigaton CO2e</b></p>
                                </div>
                            </div>
                        </div>

                        <div className="row gx-1">
                            <div className="col-12">
                                <div className="d-flex align-items-center">
                                    <Globe size={20} className="text-gray-700 me-2"/>
                                    <p className="mb-0">International Trips: <b>2.5 Gigaton CO2e</b></p>
                                </div>
                            </div>
                        </div>

                        <hr className="my-2"/>

                        <p className="mb-0">The top emitter was of trip category <b>international</b> and the means of transport used was a <b>plane</b> with an emission of 1.5 Gigaton CO2e.</p>
                    </div>
                </div>
            </div>

            <div className="row gx-1 align-items-stretch">
                <div className="col-3">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-1 fw-medium">OVERALL BUDGET GROWTH OVER TIME</p>

                        <div id="overall-budget-chart">
                            <ReactApexChart
                                options={overallTravelGrowth.options as ApexOptions}
                                series={overallTravelGrowth.series}
                                type="line"
                                height={150}
                            />
                        </div>

                        <p className="fs-12 fw-medium mb-1 text-muted">An overview of the recent years.</p>

                        <hr/>

                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                            <tr>
                                <th className="fw-bold">Trip Type</th>
                                <th className="text-end fw-bold">Budget</th>
                            </tr>
                            </thead>

                            <tbody>
                            <tr>
                                <td>Local</td>
                                <td className="text-end">KES 800,000</td>
                            </tr>
                            <tr>
                                <td>Regional</td>
                                <td className="text-end">KES 2,500,000</td>
                            </tr>
                            <tr>
                                <td>International</td>
                                <td className="text-end">KES 4,500,00</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="col-6">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <div className="mb-1 d-flex align-items-center">
                            <p className="fs-12 text-gray-700 mb-0 me-auto fw-medium">TRAVEL CATEGORIES BUDGET GROWTH OVER TIME</p>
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

                        <div id="travel-growth-chart">
                            <ReactApexChart
                                options={travelGrowthChart.options as ApexOptions}
                                series={travelGrowthChart.series}
                                type="line"
                                height={400}
                            />
                        </div>
                    </div>
                </div>

                <div className="col-3">
                    <div className="card mb-1 border rounded-2 p-4 h-100">
                        <p className="fs-12 text-gray-700 mb-2 fw-medium">PURPOSE BREAKDOWN</p>
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                            <tr>
                                <th className="fw-bold">Purpose</th>
                                <th className="text-end fw-bold">Count</th>
                            </tr>
                            </thead>

                            <tbody>
                            <tr>
                                <td>Conference Meetings</td>
                                <td className="text-end">10</td>
                            </tr>
                            <tr>
                                <td>Presentation Meetings</td>
                                <td className="text-end">9</td>
                            </tr>
                            <tr>
                                <td>Trainings</td>
                                <td className="text-end">8</td>
                            </tr>
                            <tr>
                                <td>Team Building</td>
                                <td className="text-end">6</td>
                            </tr>
                            <tr>
                                <td>Departmental Meetings</td>
                                <td className="text-end">2</td>
                            </tr>
                            <tr>
                                <td>Bench Marking</td>
                                <td className="text-end">2</td>
                            </tr>
                            <tr>
                                <td>Marketing</td>
                                <td className="text-end">1</td>
                            </tr>
                            <tr>
                                <td>Sight Seeing</td>
                                <td className="text-end">1</td>
                            </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
