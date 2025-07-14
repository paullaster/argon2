"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { codeUnit, getResource } from "@/app/lib/api/http";
import { ToastContainer } from "react-toastify";
import {
  PlusCircle,
} from "lucide-react";
import CustomModal from "../../../components/modals/CustomModal";
import RequisitionForm from "../../../components/requisitions/forms/RequisitionForm";
import { useSession } from "next-auth/react";
import { FilterState, Requisition, Statistics } from "@/app/types/requisition";
import Swal from "sweetalert2";
import RequisitionSummary from "@/app/components/requisitions/RequisitionSummary";
import QuickItemsSection from "@/app/components/requisitions/QuickItemsSection";
import { decodeValue } from "@/app/utils/helpers";
import ReusableTabbedTable from "@/app/components/tables/ReusableTabbedTable";
import RequisitionRequestsTable from "@/app/components/requisitions/RequisitionRequestsTable";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";

const initialFilters: FilterState = {
  search: "",
  documentType: "all",
  orderDate: null,
};

export default function RequisitionClient() {
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { data: session } = useSession();
  const { setBreadcrumb } = useBreadcrumb();
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const tableRef = useRef<HTMLDivElement>(null);
  const [statistics, setStatistics] = useState<Statistics>({
    totalRequisitions: 0,
    totalOpenRequisitions: 0,
    totalPendingApprovalRequisitions: 0,
    totalReleasedRequisitions: 0,
    totalUserRequisitions: 0,
    totalStoreRequisitions: 0,
    totalPurchaseRequisitions: 0,
  });
  const [activeTab, setActiveTab] = useState('open')

  const filteredData = useMemo(() => {
    return requisitions.filter((item) => {
      // Search filter
      const matchesSearch = item.searchText
        .toLowerCase()
        .includes(filters.search.toLowerCase());

      // Status filter
      const matchesStatus =
        filters.documentType === "all" ||
        decodeValue(item.documentType) === filters.documentType;

      // Order date filter
      const matchesOrderDate =
        !filters.orderDate ||
        new Date(item.orderDate).toDateString() ===
        new Date(filters.orderDate).toDateString();

      return matchesSearch && matchesStatus && matchesOrderDate;
    });
  }, [requisitions, filters]);

  const fetchRequisitions = useCallback(
    async () => {
      setIsLoading(true);
      try {
        const res = await getResource("requisitions", {
          params: {
            $filter: `contains(requestedByFor, '${session?.user?.profile?.no || ""}')`,
            $orderby: 'orderDate desc'
          },
        });

        if (res.error) {
          throw new Error(res.error.message);
        }

        setRequisitions([...res.value]);
      } catch (error: any) {
        await Swal.fire("Error fetching requisitions", error.message, "error");
      } finally {
        setIsLoading(false);
      }
    },
    [session?.user?.profile?.no]
  );

  const fetchStatistics = useCallback(async () => {
    try {
      const res = await codeUnit("getRequisitionStats", {
        data: {
          employeeNo: session?.user?.profile?.no || "",
        },
      });

      if (res.error) {
        throw new Error(res.error.message);
      }
      setStatistics({ ...JSON.parse(res.value) });
    } catch (error: any) {
      console.error("Error fetching statistics:", error.message);
    }
  }, [session?.user?.profile?.no]);

  const handleRefresh = () => {
    fetchRequisitions();
    fetchStatistics();
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleNavigation = (status: string) => {
    setActiveTab(status);

    tableRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  };

  const handleResetFilters = () => {
    setFilters(initialFilters);
  };

  const requisitionsByStatus = useMemo(() => {
    return {
      open: filteredData.filter((item) => item.status === 'Open'),
      pendingApproval: filteredData.filter((item) => decodeValue(item.status) === 'Pending Approval'),
      released: filteredData.filter((item) => item.status === 'Released'),
      rejected: filteredData.filter((item) => item.status === 'Rejected'),
      planned: filteredData.filter((item) => item.documentStatus === 'Planned'),
      fulfilled: filteredData.filter((item) => item.documentStatus === 'Fulfilled'),
      procured: filteredData.filter((item) => item.documentStatus === 'Procured'),
      archived: filteredData.filter((item) => item.documentStatus === 'Archived'),
    };
  }, [filteredData]);

  const tabData = [
    { key: "open", label: "Open", data: requisitionsByStatus.open },
    { key: "pendingApproval", label: "Pending Approval", data: requisitionsByStatus.pendingApproval },
    { key: "released", label: "Released", data: requisitionsByStatus.released },
    { key: "rejected", label: "Rejected", data: requisitionsByStatus.rejected },
    { key: "planned", label: "Planned", data: requisitionsByStatus.planned },
    { key: "fulfilled", label: "Fulfilled", data: requisitionsByStatus.fulfilled },
    { key: "procured", label: "Procured", data: requisitionsByStatus.procured },
    { key: "archived", label: "Archived", data: requisitionsByStatus.archived },
  ];

  useEffect(() => {
    if (session?.user?.profile?.no) {
      fetchRequisitions();
      fetchStatistics();
    }
  }, [fetchRequisitions, fetchStatistics, session?.user?.profile?.no]);

  useEffect(() => {
    setBreadcrumb([
      { label: "Dashboard", path: "/dashboard" },
      { label: "Make Request", path: "/dashboard/make-request" },
      { label: "Requisition", path: "/dashboard/make-request/requisitions" },
    ]);
  }, [setBreadcrumb]);

  return (
    <div className="page-content dashboard-container p-3">
      <ToastContainer />
      <div className="row mb-3">
        <div className="col-12">
          <div className="d-flex justify-content-between align-items-center">
            <h3 className="fw-semibold mb-0">Your Requisitions 🗒️</h3>

            <button
              className="btn bg-danger text-white btn-md"
              onClick={() => setShowModal(true)}>
              <i className="fa fa-plus me-1" />
              New Purchase Requisition
            </button>
          </div>
        </div>
      </div>

      <div className="row gx-3 mb-2">
        <div className="col-12 col-md-4">
          <RequisitionSummary
            statistics={statistics}
            onClickView={handleNavigation}
          />
        </div>

        <QuickItemsSection onSuccess={handleRefresh} />
      </div>

      <div ref={tableRef} className="row gx-1">
        <div className="col-12">
          <div className="card h-100 p-2">
            <ReusableTabbedTable
              tabs={tabData}
              defaultActiveKey={activeTab}
              renderTable={({data}) => (
                <RequisitionRequestsTable
                  data={data}
                  filters={filters}
                  loading={isLoading}
                  onRefresh={handleRefresh}
                  onFiltersChange={setFilters}
                  onResetFilters={handleResetFilters}
                />
              )}
            />
          </div>
        </div>
      </div>

      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title="New Purchase Requisition"
        size="xl"
        titleIcon={<PlusCircle size={18} className="text-white" />}
      >
        <div className="row">
          <div className="col-md-12">
            <RequisitionForm
              onClose={handleCloseModal}
              onSuccess={handleRefresh}
            />
          </div>
        </div>
      </CustomModal>
    </div>
  );
}
