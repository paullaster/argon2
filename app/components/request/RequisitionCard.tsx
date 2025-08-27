"use client";

import { Wallet, Eye, PlusCircle } from "lucide-react";
import { useState, useCallback } from "react";
import Skeleton from "react-loading-skeleton";
import { useSession } from "next-auth/react";
import { codeUnit } from "@/app/lib/api/http";
import CustomModal from "@/app/components/modals/CustomModal";
import RequisitionForm from "@/app/components/requisitions/forms/RequisitionForm";
import { Statistics } from "@/app/types/requisition";

export default function RequisitionCard({handleNavigate}: {
  handleNavigate: (e: React.MouseEvent, href: string) => void
}) {
  const [statistics, setStatistics] = useState<Statistics>({
    totalRequisitions: 0,
    totalOpenRequisitions: 0,
    totalPendingApprovalRequisitions: 0,
    totalReleasedRequisitions: 0,
    totalUserRequisitions: 0,
    totalStoreRequisitions: 0,
    totalPurchaseRequisitions: 0,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showCounts, setShowCounts] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const {data: session} = useSession();

  const fetchMetrics = useCallback(async () => {
    if (!session?.user?.profile?.no) return;
    setIsLoading(true);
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
      console.error("❌ Failed to fetch metrics:", error.message);
    } finally {
      setIsLoading(false);
    }
  }, [session?.user?.profile?.no]);

  const handleCardClick = () => {
    setShowCounts(true);
    fetchMetrics();
  };

  const handleOpenModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
  };

  const handleSuccess = () => {
    setShowModal(false);
    handleNavigate(null, "/dashboard/make-request/requisitions");
  }

  return (
    <div className="col">
      <div
        className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative`}
        onClick={handleCardClick}
        style={{cursor: "pointer"}}
      >
        <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
          <div className="mb-2">
            <Wallet className="text-primary card-icon" size={28}/>
            <h6 className="mt-2 fw-semibold small text-uppercase">Requisition</h6>
          </div>
          <div className="row g-2 mb-2 w-100">
            <div className="col-6">
              <div className="p-2 bg-light-primary rounded">
                <h6 className="mb-0 small">Pending</h6>
                <h5 className="text-primary">
                  {isLoading ? (
                    <Skeleton width={30}/>
                  ) : showCounts ? (
                    statistics.totalPendingApprovalRequisitions ?? "--"
                  ) : (
                    <button
                      type="button"
                      className="btn btn-link p-0 border-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowCounts(true);
                        fetchMetrics();
                      }}
                    >
                      <Eye size={18}/>
                    </button>
                  )}
                </h5>
              </div>
            </div>
            <div className="col-6">
              <div className="p-2 bg-light-success rounded">
                <h6 className="mb-0 small">Approved</h6>
                <h5 className="text-primary">
                  {isLoading ? (
                    <Skeleton width={30}/>
                  ) : showCounts ? (
                    statistics.totalReleasedRequisitions ?? "--"
                  ) : (
                    <button
                      type="button"
                      className="btn btn-link p-0 border-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowCounts(true);
                        fetchMetrics();
                      }}
                    >
                      <Eye size={18}/>
                    </button>
                  )}
                </h5>
              </div>
            </div>
          </div>
        </div>

        <div className="card-footer border-0 bg-transparent d-flex justify-content-center gap-3 pb-3 pt-0">
          <button
            className="btn btn-sm btn-outline-success d-flex align-items-center gap-1"
            onClick={handleOpenModal}
            type="button"
          >
            <PlusCircle size={16}/> New
          </button>
          <button
            className="btn btn-sm btn-outline-info d-flex align-items-center gap-1"
            onClick={(e) => handleNavigate(e, "/dashboard/make-request/requisitions")}
            type="button"
          >
            <Eye size={16}/> View
          </button>
        </div>
      </div>

      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title="New Purchase Requisition"
        size="xxl"
        titleIcon={<PlusCircle size={18} className="text-white"/>}
      >
        <div className="row">
          <div className="col-md-12">
            <RequisitionForm
              onClose={handleCloseModal}
              onSuccess={handleSuccess}
            />
          </div>
        </div>
      </CustomModal>
    </div>
  );
}