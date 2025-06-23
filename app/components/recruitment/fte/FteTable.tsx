"use client";

import SkeletonDataTable from "@/app/components/tables/SkeletonDataTable";

export default function FteTable() {

    const columns = [
        {
            name: "Reference",
            sortable: true,
        },
        {
            name: "Name",
        },
        {
            name: "Position",
        },
        {
            name: "Start Month",
        },
        {
            name: "Status",
        },
        {
            name: "Grading / Level",
        },
        {
            name: "FTE",
        },
        {
            name: "Actions",
        },
    ];

    const filteredData = [];
    const loading = false;

    const renderFilters = () => {
        return null
    }

    return (
        <>
            <SkeletonDataTable
                title=""
                columns={columns}
                data={loading ? [] : filteredData}
                searchPlaceholder="Search FTE..."
                loading={loading}
                filters={renderFilters()}
            />
        </>
    );
}
