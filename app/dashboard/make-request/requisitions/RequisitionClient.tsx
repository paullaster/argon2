"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { codeUnit, getResource } from "@/app/lib/api/http";
import { ToastContainer } from "react-toastify";
import {
  PlusCircle,
} from "lucide-react";
import CustomModal from "../../../components/modals/CustomModal";
import RequisitionForm from "../../../components/requisitions/forms/RequisitionForm";
import { useSession } from "next-auth/react";
import { Requisition, Statistics } from "@/app/types/requisition";
import Swal from "sweetalert2";
import RequisitionSummary from "@/app/components/requisitions/RequisitionSummary";
import QuickItemsSection from "@/app/components/requisitions/QuickItemsSection";
import { decodeValue } from "@/app/utils/helpers";
import ReusableTabbedTable from "@/app/components/tables/ReusableTabbedTable";
import RequisitionRequestsTable from "@/app/components/requisitions/RequisitionRequestsTable";
import { useBreadcrumb } from "@/app/context/BreadcrumbContext";

export default function RequisitionClient() {
  const [requisitions, setRequisitions] = useState<Requisition[]>([]);
  const [modalType, setModalType] = useState("requisition");
  const [isLoading, setIsLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const { data: session } = useSession();
  const { setBreadcrumb } = useBreadcrumb();

  const [statistics, setStatistics] = useState<Statistics>({
    totalRequisitions: 0,
    totalOpenUserRequisitions: 0,
    totalOpenPurchaseRequisitions: 0,
    totalOpenStoreRequisitions: 0,
    totalPendingApprovalUserRequisitions: 0,
    totalPendingApprovalPurchaseRequisitions: 0,
    totalPendingApprovalStoreRequisitions: 0,
    totalReleasedUserRequisitions: 0,
    totalReleasedPurchaseRequisitions: 0,
    totalReleasedStoreRequisitions: 0,
  });

  const fetchRequisitions = useCallback(
    async (status?: string) => {
      setIsLoading(true);
      try {
        let filters = `contains(requestedByFor, '${
          session?.user?.profile?.no || ""
        }')`;

        if (status) {
          filters += ` and status eq '${status}'`;
        }

        const res = await getResource("requisitions", {
          params: {
            $filter: filters,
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

  const handleNewRequisitionRequestClick = (type) => {
    setModalType(type);
    setShowModal(true);
  };
  const handleCloseModal = () => {
    setShowModal(false);
  };

  const userRequisitions = useMemo(() => {
    return requisitions.filter((item) => decodeValue(item.documentType) === "User Requisition");
  }, [requisitions]);

  const storeRequisitions = useMemo(() => {
    return requisitions.filter(
      (item) => decodeValue(item.documentType) === "Store Requisition"
    );
  }, [requisitions]);

  const purchaseRequisitions = useMemo(() => {
    return requisitions.filter((item) => decodeValue(item.documentType) === "Purchase Requisition");
  }, [requisitions]);

  const tabData = [
    { key: "user", label: "User Requisitions", data: userRequisitions },
    { key: "store", label: "Store Requisitions", data: storeRequisitions },
    { key: "purchase", label: "Purchase Requisitions", data: purchaseRequisitions },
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
              onClick={() => handleNewRequisitionRequestClick('requisition')}>
              <i className="fa fa-plus me-1" />
              New Requisition
            </button>
          </div>
        </div>
      </div>

      <div className="row gx-3 mb-2">
        <div className="col-12 col-md-4">
          <RequisitionSummary statistics={statistics} />
        </div>

        <QuickItemsSection onSuccess={handleRefresh} />
      </div>

      <div className="row gx-1">
        <div className="col-12">
          <div className="card h-100 p-2">
            <ReusableTabbedTable
              tabs={tabData}
              defaultActiveKey="user"
              renderTable={({data}) => (
                <RequisitionRequestsTable
                  data={data}
                  loading={isLoading}
                  onRefresh={handleRefresh}
                />
              )}
            />
          </div>
        </div>
      </div>

      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title={modalType === "requisition" ? "New Requisition" : "Submit Your Added Items"}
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
