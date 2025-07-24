"use client";

import React, { useMemo } from "react";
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
  const handleFilterChange = (name: keyof FilterState, value: string | null) => {
    onFilterChange({...filters, [name]: value});
  };

  const hasActiveFilters = useMemo(() => {
    return (
      filters.search !== "" ||
      filters.documentType !== "all" ||
      filters.orderDate !== null
    );
  }, [filters.orderDate, filters.search, filters.documentType]);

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
          value={filters.documentType}
          onChange={(e) => handleFilterChange("documentType", e.target.value)}
        >
          <option value="all">All Types</option>
          <option value="User Requisition">User Requisitions</option>
          <option value="Store Requisition">Store Requisitions</option>
          <option value="Purchase Requistion">Purchase Requistions</option>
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