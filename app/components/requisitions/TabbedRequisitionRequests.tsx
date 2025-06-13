"use client";

import ReusableTabbedTable from "../tables/ReusableTabbedTable";
import { useMemo } from "react";
import { decodeValue } from "../../utils/helpers";

interface Props {
  records: Array<Record<string, any>>;
  isLoading: boolean;
  onRefresh?: () => void;
}
export default function TabbedRequisitionRequests({
  records,
  isLoading,
  onRefresh,
}: Props) {
  const userRequisitions = useMemo(() => {
    return records.filter((item) => decodeValue(item.documentType) === "User Requisition");
  }, [records]);

  const storeRequisitions = useMemo(() => {
    return records.filter(
      (item) => decodeValue(item.documentType) === "Store Requisition"
    );
  }, [records]);

  const purchaseRequisitions = useMemo(() => {
    return records.filter((item) => decodeValue(item.documentType) === "Purchase Requisition");
  }, [records]);

  const tabData = [
    { key: "user", label: "User Requisitions", data: userRequisitions },
    { key: "store", label: "Store Requisitions", data: storeRequisitions },
    { key: "purchase", label: "Purchase Requisitions", data: purchaseRequisitions },
  ];

  return (
    <ReusableTabbedTable
      tabs={tabData}
      type="requisition"
      isLoading={isLoading}
      onRefresh={onRefresh}
    />
  );
}
