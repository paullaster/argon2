"use client";

import ReusableTabbedAdvanceTable from "../tables/ReusableTabbedAdvanceTable";
import { useMemo } from "react";

interface Props {
    records: Array<Record<string, any>>
}
export default function TabbedRequisitionRequests({ records }: Props) {
    const openRequisitions = useMemo(() => {
        return records.filter((item) => item.documentType === 'Purchase_x0020_Requisition')
    }, [records])

    const pendingRequisitions = useMemo(() => {
        return records.filter((item) => item.documentType === 'Purchase_x0020_Requisition')
    }, [records])

    const approvedRequisitions = useMemo(() => {
        return records.filter((item) => item.documentType === 'Purchase_x0020_Requisition')
    }, [records])

    const rejectedRequisitions = useMemo(() => {
        return records.filter((item) => item.documentType === 'Purchase_x0020_Requisition')
    }, [records])

    const tabData = [
        { key: "open", label: "Open Requisitions", data: openRequisitions },
        { key: "pending", label: "Pending Requisitions", data: pendingRequisitions },
        { key: "approved", label: "Approved Requisitions", data: approvedRequisitions },
        { key: "rejected", label: "Rejected Requisitions", data: rejectedRequisitions },
    ];

    return <ReusableTabbedAdvanceTable tabs={tabData} type="requisition"/>;
}
