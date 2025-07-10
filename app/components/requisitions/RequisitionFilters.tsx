"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import FormInput from "../../components/inputs/FormInput";
import { FilterState } from "@/app/types/requisition";
import FormSearchInput from "@/app/components/inputs/FormSearchInput";

interface RequisitionFiltersProps {
  loading: boolean;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
}

export default function RequisitionFilters({
                                             loading,
                                             filters,
                                             onFilterChange
                                           }: RequisitionFiltersProps) {
  const searchParams = useSearchParams();

  const handleFilterChange = (name: keyof FilterState, value: string | null) => {
    onFilterChange({...filters, [name]: value});
  };

  useEffect(() => {
    const urlStatus = searchParams.get('status');
    if (urlStatus && ["Open", "Pending Approval", "Released"].includes(urlStatus)) {
      onFilterChange({...filters, status: urlStatus});
    }
  }, [searchParams]);

  return (
    <div className="d-flex gap-2">
      <div>
        <FormSearchInput
          value={filters.search}
          placeholder="Search request..."
          disabled={loading}
          onChange={(value) => handleFilterChange("search", value)}
        />
      </div>
      <div>
        <FormInput
          type="date"
          id="orderDate"
          placeholder="Order Date"
          value={filters.orderDate || ""}
          onChange={(value) => handleFilterChange("orderDate", value || null)}
          disabled={loading}
          styles="mb-0"
        />
      </div>
      <div>
        <select
          className="form-select"
          disabled={loading}
          value={filters.status}
          onChange={(e) => handleFilterChange("status", e.target.value)}
        >
          <option value="all">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Pending Approval">Pending Approval</option>
          <option value="Released">Released</option>
        </select>
      </div>
    </div>
  );
}