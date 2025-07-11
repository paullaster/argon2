"use client";

import { useState } from "react";
import { EyeIcon, Pencil } from "lucide-react";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import { formatDate } from "../../utils/dateFormats";
import { decodeValue, formatCurrency } from "../../utils/helpers";
import RequisitionForm from "../../components/requisitions/forms/RequisitionForm";
import CustomModal from "../../components/modals/CustomModal";
import RequisitionFilters from "./RequisitionFilters";
import { FilterState } from "@/app/types/requisition";

interface RequisitionRequestsTableProps {
  data: Array<Record<string, any>>;
  loading: boolean;
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onResetFilters: () => void;
  onRefresh?: () => void;
}

export default function RequisitionRequestsTable({
                                                   data,
                                                   loading,
                                                   filters,
                                                   onFiltersChange,
                                                   onResetFilters,
                                                   onRefresh,
                                                 }: RequisitionRequestsTableProps) {
  const [requisitionNo, setRequisitionNo] = useState<string | null>(null);
  const [clickAction, setClickAction] = useState<"View" | "Edit">("View");

  const handleCloseModal = () => setRequisitionNo(null);

  const handleOpenModal = (no: string, action: "View" | "Edit") => {
    setRequisitionNo(no);
    setClickAction(action);
  };

  const columns = [
    {
      name: "Reference",
      sortable: true,
      cell: (row: Record<string, any>) => (
        <span
          className="text-blue text-decoration-underline cursor-pointer"
          onClick={() => handleOpenModal(row.no, "View")}
        >
          {row.no}
        </span>
      ),
    },
    {
      name: "Title",
      selector: (row: Record<string, any>) => row.title,
    },
    {
      name: "Amount",
      sortable: true,
      selector: (row: Record<string, any>) =>
        `${formatCurrency(row.amount, row.currencyCode)}`,
    },
    {
      name: "Order Date",
      sortable: true,
      selector: (row: Record<string, any>) => formatDate(row.orderDate),
    },
    {
      name: "Due Date",
      sortable: true,
      selector: (row: Record<string, any>) => formatDate(row.dueDate),
    },
    {
      name: "Type",
      cell: (row: Record<string, any>) => {
        const status = decodeValue(row.documentType);

        const badgeMap = {
          "Purchase Requisition": "badge bg-info-subtle text-info fs-12",
          "Store Requisition": "badge bg-success-subtle text-success fs-12",
          "User Requisition": "badge bg-warning-subtle text-warning fs-12",
        };
        const iconMap = {
          "User Requisition": "fas fa-user me-1 fs-12",
          "Store Requisition": "fas fa-store me-1 fs-12",
          "Purchase Requisition": "fas fa-cart-shopping me-1 fs-12",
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
        <div className="d-flex gap-0 text-center">
          <button
            className="text-primary border-0 bg-transparent"
            title="View"
            onClick={() => handleOpenModal(row.no, "View")}
          >
            <i className="las la-eye fs-18"/>
          </button>
          {row.status === "Open" && (
            <button
              className="text-secondary border-0 bg-transparent"
              title="Edit"
              onClick={() => handleOpenModal(row.no, "Edit")}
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

  return (
    <>
      <SkeletonDataTable
        title=""
        columns={columns}
        data={loading ? [] : data}
        isSearchable={false}
        loading={loading}
        filters={
        <RequisitionFilters
          filters={filters}
          loading={loading}
          onFilterChange={onFiltersChange}
          onResetFilters={onResetFilters}
        />
      }
      />

      <CustomModal
        show={!!requisitionNo}
        onClose={handleCloseModal}
        title={`${clickAction} Requisition (${requisitionNo})`}
        size="xl"
        titleIcon={
          clickAction === "Edit" ? (
            <Pencil size={18} className="text-white"/>
          ) : (
            <EyeIcon size={18} className="text-white"/>
          )
        }
      >
        <div className="row">
          <div className="col-md-12">
            <RequisitionForm
              requisitionNo={requisitionNo}
              onClose={handleCloseModal}
              onSuccess={onRefresh}
            />
          </div>
        </div>
      </CustomModal>
    </>
  );
}