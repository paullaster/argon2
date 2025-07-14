"use client";

import { useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import DataTable from "react-data-table-component";
import { Download } from "lucide-react";
import { Button } from "react-bootstrap";
import Papa from "papaparse";
import { saveAs } from "file-saver";
import "./datatable-custom.css";
import FormSearchInput from "@/app/components/inputs/FormSearchInput";

interface SkeletonDataTableProps {
  title?: string;
  columns: any[];
  data: any[];
  filters?: React.ReactNode;
  actions?: React.ReactNode;
  searchPlaceholder?: string;
  loading?: boolean;
  isSearchable?: boolean;
}

export default function SkeletonDataTable({
  title,
  columns,
  data,
  filters,
  actions,
  searchPlaceholder = "Search...",
  loading = false,
  isSearchable = true,
}: SkeletonDataTableProps) {
  const { data: session } = useSession();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = useMemo(() => {
    if (!searchTerm) return data;

    const lowercasedSearch = searchTerm.toLowerCase();
    return data.filter((item) =>
      Object.values(item).some((val) =>
        String(val).toLowerCase().includes(lowercasedSearch)
      )
    );
  }, [data, searchTerm]);

  const handleExportCSV = () => {
    if (!title || !session?.user?.profile?.number) return;

    const csv = Papa.unparse(filteredData);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const fileName = `${title.split(" ").join("")}-${
      session.user.profile.number
    }-${Date.now()}.csv`;
    saveAs(blob, fileName);
  };

  const renderLoadingSkeleton = () => (
    <div className="table-responsive">
      <div className="table">
        {[...Array(6)].map((_, index) => (
          <div className="skeleton-row" key={index}>
            {[...Array(7)].map((_, colIndex) => (
              <div
                className={`skeleton-cell skeleton-col-${colIndex + 1}`}
                key={colIndex}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="text-center text-muted mt-2">Loading data...</div>
    </div>
  );

  return (
    <div className="container-fluid px-3 mt-1">
      {title && <h5 className="fw-bold mb-3">{title}</h5>}

      <div className="d-flex justify-content-between align-items-center flex-wrap gap-3 mb-3">
        <div className="d-flex align-items-center">
          <div className="d-flex gap-2 align-items-center flex-grow-1">
            {isSearchable && (
              <FormSearchInput
                value={searchTerm}
                placeholder={searchPlaceholder}
                disabled={loading}
                onChange={(value) => setSearchTerm(value)}
              />
            )}
            {filters}
            {actions}
          </div>
        </div>

        <Button
          variant="secondary"
          onClick={handleExportCSV}
          disabled={loading}
        >
          <Download size={16} className="me-1" /> Export CSV
        </Button>
      </div>

      {loading ? (
        renderLoadingSkeleton()
      ) : (
        <div className="datatable-scroll-container">
          <DataTable
            className="react-data-table"
            columns={columns}
            data={filteredData}
            pagination
            highlightOnHover
            striped
            responsive
            selectableRows
            persistTableHead
          />
        </div>
      )}
    </div>
  );
}
