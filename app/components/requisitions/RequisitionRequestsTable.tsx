"use client";

import React, { useState, useMemo } from "react";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import { formatDate } from "@/app/utils/dateFormats";
import {Laptop} from "lucide-react";

interface RequisitionRequestsTableProps {
    data: Array<Record<string, any>>;
    loading: boolean;
}

export default function RequisitionRequestsTable({data, loading}: RequisitionRequestsTableProps) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const [search, setSearch] = useState("");

    const filteredData = useMemo(() => {
        return data.filter((item) => {
            return (
                item.no.toLowerCase().includes(search.toLowerCase())
            );
        });
    }, [search, data]);

    const formatDocumentType = (type: string) => {
        switch (type) {
            case "Purchase_x0020_Requisition":
                return "Purchase Requisition";
            case "User_x0020_Requisition":
                return "User Requisition";
            default:
                return type;
        }
    }

    const columns = [
        {
            name: "Requisition #",
            sortable: true,
            cell: (row: Record<string, any>) => (
                <span
                    className="text-blue text-decoration-underline cursor-pointer"
                    onClick={() => console.log("View", row)}
                >
          {row.no}
        </span>
            ),
        },
        {
            name: "Title",
            cell: (row: Record<string, any>) => (
                <div className="d-flex align-items-center">
                    <span className="badge p-1" style={{ backgroundColor: '#f0fdf4'}}>
                        <span className="fs-16 text-info"><Laptop className="fs-12 text-primary"/></span>
                    </span>
                    <span className="fw-normal">
                        {row.description}
                    </span>
                </div>
            )
        },
        {
            name: "Type",
            selector: (row: Record<string, any>) => formatDocumentType(row.documentType),
        },
        {
            name: "Requested By",
            selector: (row: Record<string, any>) => row.RequestedByName,
        },
        {
            name: "Date",
            selector: (row: Record<string, any>) => formatDate(row.orderDate),
        },
        {
            name: "Status",
            cell: (row: Record<string, any>) => {
                const badgeMap = {
                    Open: "badge bg-info-subtle text-info fs-12",
                    Released: "badge bg-success-subtle text-success fs-12",
                    "Pending Approval": "badge bg-warning-subtle text-warning fs-12",
                };
                const iconMap = {
                    Open: "fas fa-folder-open me-1 fs-12",
                    Released: "fas fa-check-circle me-1 fs-12",
                    "Pending Approval": "fas fa-clock me-1 fs-12",
                };
                return (
                    <span className={badgeMap[row.status]}>
                        <i className={iconMap[row.status]}/> {row.status}
                    </span>
                );
            },
        },
        {
            name: "Actions",
            cell: (row: Record<string, any>) => (
                <div className="d-flex gap-0">
                    <button
                        className="text-primary border-0 bg-transparent"
                        title="View"
                        onClick={() => console.log("open", row)}
                    >
                        <i className="las la-eye fs-18"/>
                    </button>

                    <button
                        className="text-secondary border-0 bg-transparent"
                        title="Edit"
                        onClick={() => console.log("edit", row)}
                    >
                        <i className="las la-pen fs-18"/>
                    </button>
                </div>
            ),
            ignoreRowClick: true,
            style: {minWidth: "120px"},
        },
    ];

    return (
        <>
            <SkeletonDataTable
                title=""
                columns={columns}
                data={loading ? [] : filteredData}
                searchPlaceholder="Search requisitions..."
                loading={loading}
                includeStatusFilter={true}
                includeDateFilter={true}
            />
        </>
    );
}
