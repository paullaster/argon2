"use client";

import {useEffect} from "react";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";
// import SummaryCards from "@/app/components/cards/SummaryCards";
import BudgetSummary from "@/app/components/budgeting/summary/BudgetSummary";
import FteBudget from "@/app/components/budgeting/fte/FteBudget";
import TravelBudget from "@/app/components/budgeting/travel/TravelBudget";
import FormSelect from "@/app/components/inputs/FormSelect";
// import {Briefcase, NewspaperIcon, Plane, Users} from "lucide-react";

export default function RecruitmentClient() {
    const { setBreadcrumb } = useBreadcrumb();
    // const [activeStatusTab, setActiveStatusTab] = useState("all");
    // const tabRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setBreadcrumb([
            { label: "Dashboard", path: "/dashboard" },
            { label: "Budgeting", path: "/dashboard/budgeting" },
        ]);
    }, [setBreadcrumb]);

    // const cards = useMemo(
    //     () => [
    //         {
    //             title: "Summary View",
    //             value: ``,
    //             description: "Summary view",
    //             icon: <Briefcase size={28} />,
    //             bgColorClass: "bg-light-info",
    //             textColorClass: "text-info",
    //             onClick: () => scrollToTab("all"),
    //         },
    //         {
    //             title: "FTE ",
    //             value: ``,
    //             description: "FTE",
    //             icon: <Users size={28} />,
    //             bgColorClass: "bg-light-success",
    //             textColorClass: "text-success",
    //             onClick: () => scrollToTab("fte"),
    //         },
    //         {
    //             title: "Travel",
    //             value: ``,
    //             description: "Travel",
    //             icon: <Plane size={28} />,
    //             bgColorClass: "bg-light-warning",
    //             textColorClass: "text-danger",
    //             onClick: () => scrollToTab("Released"),
    //         },
    //         {
    //             title: "Procurement",
    //             value: ``,
    //             description: "Procurement",
    //             icon: <NewspaperIcon size={28} />,
    //             bgColorClass: "bg-light-info",
    //             textColorClass: "text-secondary",
    //             onClick: () => scrollToTab("Open"),
    //         },
    //     ], []);

    // const scrollToTab = (tab: string) => {
    //     // setActiveStatusTab(tab);
    //     setTimeout(() => {
    //         tabRef.current?.scrollIntoView({ behavior: "smooth" });
    //     }, 100);
    // };

    const YEAR_OPTIONS = [
        { code: "2022", description: "2022" },
        { code: "2023", description: "2023" },
        { code: "2024", description: "2024" },
        { code: "2025", description: "2025" },
        { code: "2026", description: "2026" },
        { code: "2026", description: "2026" },
        { code: "2027", description: "2027" },
    ]

    const DEPARTMENT_OPTIONS = [
        { code: "all", description: "All Departments" },
        { code: "hr", description: "Human Resources" },
        { code: "finance", description: "Finance" },
        { code: "it", description: "Information Technology" },
        { code: "marketing", description: "Marketing" },
    ]

    return (
        <div className="page-content dashboard-container p-3">
            <div className="d-flex align-items-center mb-3">
                <p className="fw-bold fs-20 me-3 mb-0">AP2025</p>

                <div className="me-3">
                    <FormSelect
                        label=""
                        value="2025"
                        onChange={(value) => console.log(value)}
                        options={YEAR_OPTIONS}
                        required
                    />
                </div>

                <div>
                    <FormSelect
                        label=""
                        value="it"
                        onChange={(value) => console.log(value)}
                        options={DEPARTMENT_OPTIONS}
                        required
                    />
                </div>
            </div>

            <ul className="nav nav-pills mb-3" id="pills-tab" role="tablist">
                <li className="nav-item" role="presentation">
                    <button className="nav-link active" id="pills-summary-tab" data-bs-toggle="pill" data-bs-target="#pills-summary" type="button" role="tab" aria-controls="pills-summary" aria-selected="true">Summary</button>
                </li>
                <li className="nav-item" role="presentation">
                    <button className="nav-link" id="pills-fte-tab" data-bs-toggle="pill" data-bs-target="#pills-fte" type="button" role="tab" aria-controls="pills-fte" aria-selected="false">FTE</button>
                </li>
                <li className="nav-item" role="presentation">
                    <button className="nav-link" id="pills-travel-tab" data-bs-toggle="pill" data-bs-target="#pills-travel" type="button" role="tab" aria-controls="pills-travel" aria-selected="false">Travel</button>
                </li>
                <li className="nav-item" role="presentation">
                    <button className="nav-link" id="pills-procurement-tab" data-bs-toggle="pill" data-bs-target="#pills-procurement" type="button" role="tab" aria-controls="pills-procurement" aria-selected="false">Procurement</button>
                </li>
                <li className="nav-item" role="presentation">
                    <button className="nav-link" id="pills-investments-tab" data-bs-toggle="pill" data-bs-target="#pills-investments" type="button" role="tab" aria-controls="pills-investments" aria-selected="false">Investments</button>
                </li>
            </ul>

            <div className="tab-content" id="pills-tabContent">
                <div className="tab-pane fade show active" id="pills-summary" role="tabpanel" aria-labelledby="pills-summary-tab">
                    <BudgetSummary/>
                </div>
                <div className="tab-pane fade" id="pills-fte" role="tabpanel" aria-labelledby="pills-fte-tab">
                    <FteBudget/>
                </div>
                <div className="tab-pane fade" id="pills-travel" role="tabpanel" aria-labelledby="pills-travel-tab">
                    <TravelBudget/>
                </div>
                <div className="tab-pane fade" id="pills-procurement" role="tabpanel" aria-labelledby="pills-procurement-tab">
                    Coming Soon...
                </div>
                <div className="tab-pane fade" id="pills-investments" role="tabpanel" aria-labelledby="pills-investments-tab">
                    Coming Soon...
                </div>
            </div>
        </div>
    );
}
