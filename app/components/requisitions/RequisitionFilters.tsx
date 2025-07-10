"use client";

import React, { useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import FormInput from "../../components/inputs/FormInput";
import { FilterState } from "@/app/types/requisition";
import FormSearchInput from "@/app/components/inputs/FormSearchInput";
import { CircleXIcon } from "lucide-react";

interface RequisitionFiltersProps {
  loading: boolean;
  filters: FilterState;
  onFilterChange: (filters: FilterState) => void;
  onResetFilters: () => void;
}

export default function RequisitionFilters({
                                             loading,
                                             filters,
                                             onFilterChange,
                                             onResetFilters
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

  const hasActiveFilters = useMemo(() => {
    return (
      filters.search !== "" ||
      filters.status !== "all" ||
      filters.orderDate !== null
    );
  }, [filters.orderDate, filters.search, filters.status]);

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
      {hasActiveFilters && (
        <div>
          <button
            onClick={onResetFilters}
            disabled={loading}
            className="btn btn-primary"
          >
            <CircleXIcon size={16} className="me-1" />
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}