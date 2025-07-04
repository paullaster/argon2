"use client";

import { useState, useMemo, useEffect } from "react";
import { EyeIcon, Pencil } from "lucide-react";
import SkeletonDataTable from "../tables/SkeletonDataTable";
import { formatDate } from "../../utils/dateFormats";
import { decodeValue, formatCurrency } from "../../utils/helpers";
import RequisitionForm from "../../components/requisitions/forms/RequisitionForm";
import CustomModal from "../../components/modals/CustomModal";
import FormInput from "../../components/inputs/FormInput";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

interface RequisitionRequestsTableProps {
  data: Array<Record<string, any>>;
  loading: boolean;
  onRefresh?: () => void;
}

interface FilterState {
  search: string;
  status: string;
  orderDate: string | null;
}

interface OrderDateFilterProps {
  disabled: boolean;
  value: string | null;
  onChange: (date: string | null) => void;
}

const OrderDateFilter = ({
                           disabled,
                           value,
                           onChange,
                         }: OrderDateFilterProps) => (
  <div className="d-flex">
    <FormInput
      type="date"
      id="orderDate"
      placeholder="Order Date"
      value={value || ""}
      onChange={(value) => onChange(value || null)}
      disabled={disabled}
      styles="mb-0"
    />
  </div>
);

interface StatusFilterProps {
  disabled: boolean;
  value: string;
  onChange: (category: string) => void;
}

const StatusFilter = ({disabled, value, onChange}: StatusFilterProps) => (
  <div className="d-flex">
    <select
      className="form-select"
      disabled={disabled}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="all">All Statuses</option>
      <option value="Open">Open</option>
      <option value="Pending Approval">Pending Approval</option>
      <option value="Released">Released</option>
    </select>
  </div>
);

export default function RequisitionRequestsTable({
                                                   data,
                                                   loading,
                                                   onRefresh,
                                                 }: RequisitionRequestsTableProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [filters, setFilters] = useState<FilterState>({
    search: "",
    status: "all",
    orderDate: null,
  });
  const [requisitionNo, setRequisitionNo] = useState<string | null>(null);
  const [clickAction, setClickAction] = useState<"View" | "Edit">("View");

  const filteredData = useMemo(() => {
    return data.filter((item) => {
      // Search filter
      const matchesSearch = item.no
        .toLowerCase()
        .includes(filters.search.toLowerCase());

      // Status filter
      const matchesStatus =
        filters.status === "all" ||
        decodeValue(item.status) === filters.status;

      // Order date filter
      const matchesOrderDate =
        !filters.orderDate ||
        new Date(item.orderDate).toDateString() ===
        new Date(filters.orderDate).toDateString();

      return matchesSearch && matchesStatus && matchesOrderDate;
    });
  }, [data, filters]);

  const handleCloseModal = () => setRequisitionNo(null);

  const handleOpenModal = (no: string, action: "View" | "Edit") => {
    setRequisitionNo(no);
    setClickAction(action);
  };

  const handleFilterChange = (
    name: keyof FilterState,
    value: string | null
  ) => {
    const newFilters = { ...filters, [name]: value };
    setFilters(newFilters);

    // Update URL when status changes
    if (name === 'status') {
      const params = new URLSearchParams(searchParams.toString());
      if (value === 'all') {
        params.delete('status');
      } else {
        params.set('status', value || '');
      }
      router.replace(`${pathname}?${params.toString()}`);
    }
  };

  useEffect(() => {
    const urlStatus = searchParams.get('status');
    if (urlStatus && ["Open", "Pending Approval", "Released"].includes(urlStatus)) {
      setFilters(prev => ({ ...prev, status: urlStatus }));
    }
  }, [searchParams]);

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
      selector: (row: Record<string, any>) => row.description,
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
      name: "Status",
      cell: (row: Record<string, any>) => {
        const status = decodeValue(row.status);

        const badgeMap = {
          Open: "badge bg-info-subtle text-info fs-12",
          Released: "badge bg-success-subtle text-success fs-12",
          "Pending Approval": "badge bg-warning-subtle text-warning fs-12",
        };
        const iconMap = {
          Open: "fas fa-folder-open me-1 fs-12",
          Released: "fas fa-check-circle me-1 fs-12",
          "Pending Approval": "fas fa-clock me-1 fs-12",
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

  const renderFilters = () => (
    <>
      <OrderDateFilter
        disabled={loading}
        value={filters.orderDate}
        onChange={(date) => handleFilterChange("orderDate", date)}
      />
      <StatusFilter
        disabled={loading}
        value={filters.status}
        onChange={(category) => handleFilterChange("status", category)}
      />
    </>
  );

  return (
    <>
      <SkeletonDataTable
        title=""
        columns={columns}
        data={loading ? [] : filteredData}
        searchPlaceholder="Search request..."
        loading={loading}
        filters={renderFilters()}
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
