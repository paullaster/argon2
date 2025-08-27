"use client";

import SkeletonDataTable from "@/app/components/tables/SkeletonDataTable";
import React, {useMemo} from "react";
import {decodeValue} from "@/app/utils/helpers";
// import FormInput from "@/app/components/inputs/FormInput";
import FormSelect from "@/app/components/inputs/FormSelect";

interface TravelPlanTableProps {
    data: Array<Record<string, any>>;
}

export default function TravelPlanTable({data}: TravelPlanTableProps) {

    const columns = [
        {
            name: "Year",
            sortable: true,
            selector: (row: any) => row.year,
        },
        {
            name: "Purpose",
            selector: (row: any) => row.purpose,
        },
        {
            name: "Destination",
            selector: (row: any) => row.destination,
        },
        {
            name: "Duration",
            selector: (row: any) => row.duration,
        },
        {
            name: "Status",
            cell: (row: Record<string, any>) => {
                const status = decodeValue(row.status);

                const badgeMap = {
                    Pending: "badge bg-info-subtle text-info fs-12",
                    Approved: "badge bg-success-subtle text-success fs-12",
                    Rejected: "badge bg-warning-subtle text-warning fs-12",
                };
                const iconMap = {
                    Pending: "fas fa-folder-open me-1 fs-12",
                    Approved: "fas fa-check-circle me-1 fs-12",
                    Rejected: "fas fa-clock me-1 fs-12",
                };

                return (
                    <span className={badgeMap[status]}>
                    <i className={iconMap[status]}/> {status}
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
                        onClick={() => console.log(row.no, "View")}
                    >
                        <i className="las la-eye fs-18"/>
                    </button>
                    {row.status === "Pending" && (
                        <button
                            className="text-secondary border-0 bg-transparent"
                            title="Ammend"
                            onClick={() => console.log(row.no, "Edit")}
                        >
                            <i className="las la-pen fs-18"/>
                        </button>
                    )}
                </div>
            ),
            ignoreRowClick: true,
            style: {minWidth: "120px"},
        },
    ];

    const filteredData = useMemo(() => {
        return data.map((item) => ({
            year: item.year,
            tripType: item.tripType,
            duration: item.duration,
            destination: item.destination,
            purpose: item.purpose,
            status: item.status,
        }));
    }, [data]);

    const loading = false;

    const renderFilters = () => (
        <>
            <div className="d-flex">
                <FormSelect
                    label=""
                    value=""
                    placeholder={"Select Trip Year"}
                    onChange={(value) => console.log("year", value)}
                    options={[
                        { code: "all", description: "All Years" },
                        { code: "2024", description: "2024" },
                        { code: "2023", description: "2023" },
                    ]}
                />
            </div>
        </>
    );

    return (
        <>
            <SkeletonDataTable
                title=""
                columns={columns}
                data={loading ? [] : filteredData}
                searchPlaceholder="Search Purpose..."
                loading={loading}
                filters={renderFilters()}
            />
        </>
    );
}
