"use client";

import ReusableTabbedAdvanceTable from "../tables/ReusableTabbedAdvanceTable";
import { useMemo } from "react";

interface Props {
    records: Array<Record<string, any>>
}
export default function TabbedRequisitionRequests({ records }: Props) {
    const openRequisitions = useMemo(() => {
        return records.filter((item) => item.status === 'Open')
    }, [records])

    const pendingRequisitions = useMemo(() => {
        return records.filter((item) => item.status === 'Pending')
    }, [records])

    const approvedRequisitions = useMemo(() => {
        return records.filter((item) => item.status === 'Released')
    }, [records])

    const rejectedRequisitions = useMemo(() => {
        return records.filter((item) => item.status === 'Rejected')
    }, [records])

    const tabData = [
        { key: "open", label: "Open Requisitions", data: openRequisitions },
        { key: "pending", label: "Pending Requisitions", data: pendingRequisitions },
        { key: "approved", label: "Approved Requisitions", data: approvedRequisitions },
        { key: "rejected", label: "Rejected Requisitions", data: rejectedRequisitions },
    ];

    return <ReusableTabbedAdvanceTable tabs={tabData} type="requisition"/>;
}
