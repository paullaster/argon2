"use client";

import { Wallet, Eye, PlusCircle } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import Skeleton from "react-loading-skeleton";
import { useSession } from "next-auth/react";
import { getResource } from "@/app/lib/api/http";
import { useAdvance } from "../../context/AdvanceContext";
import CustomModal from "@/app/components/modals/CustomModal";
import AdvanceClaimForm from "@/app/components/advances/forms/AdvanceClaimForm";

export default function ExpenseClaimCard({handleNavigate}: {
  handleNavigate: (e: React.MouseEvent, href: string) => void
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [claimMetrics, setClaimMetrics] = useState<{ pending: number; released: number } | null>(null);
  const [isClaimLoading, setIsClaimLoading] = useState(false);
  const [showClaimCounts, setShowClaimCounts] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const {data: session} = useSession();
  const {actions} = useAdvance();
  const {dispatcher} = actions;

  const fetchClaims = useCallback(async () => {
    if (!session?.user?.profile?.no) return;
    setIsClaimLoading(true);
    try {
      const res = await getResource("advanceClaims", {
        params: {
          $filter: `employeeNo eq '${session?.user?.profile?.no}'`,
        },
      });
      if (res.error) throw new Error(res.error.message);

      const data = res.value || [];
      const pending = data.filter((claim: any) => claim.status === "Pending Approval").length;
      const released = data.filter((claim: any) => claim.status === "Released").length;

      setClaimMetrics({pending, released});
    } catch (error: any) {
      console.error("❌ Failed to fetch advance claims:", error.message);
    } finally {
      setIsClaimLoading(false);
    }
  }, [session?.user?.profile?.no]);

  const handleCardClick = (cardIndex: number) => {
    const newIndex = activeIndex === cardIndex ? null : cardIndex;
    setActiveIndex(newIndex);
    setShowClaimCounts(newIndex === 2);
  };

  const handleOpenModal = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    dispatcher({
      type: "ADVANCE_CREATION_STATUSES",
      payload: {isNew: false, isEditing: false, setForView: false},
    });
    dispatcher({
      type: "SET_EXISTING_ADVANCE_LINES",
      payload: [],
    });
  };

  useEffect(() => {
    if (activeIndex === 2 && !claimMetrics && !isClaimLoading) {
      fetchClaims();
    }
  }, [activeIndex, claimMetrics, isClaimLoading, fetchClaims]);

  return (
    <div className="col">
      <div
        className={`card request-hover-card h-100 text-center d-flex flex-column p-2 position-relative ${
          activeIndex === 2 ? "active" : ""
        }`}
        onClick={() => handleCardClick(2)}
        style={{cursor: "pointer"}}
      >
        <div className="card-body d-flex flex-column justify-content-center align-items-center py-3">
          <div className="mb-2">
            <Wallet className="text-primary card-icon" size={28}/>
            <h6 className="mt-2 fw-semibold small text-uppercase">Expense Claims</h6>
          </div>
          <div className="row g-2 mb-2 w-100">
            <div className="col-6">
              <div className="p-2 bg-light-primary rounded">
                <h6 className="mb-0 small">Pending</h6>
                <h5 className="text-primary">
                  {isClaimLoading ? (
                    <Skeleton width={30}/>
                  ) : showClaimCounts ? (
                    claimMetrics?.pending ?? "--"
                  ) : (
                    <button
                      type="button"
                      className="btn btn-link p-0 border-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowClaimCounts(true);
                        fetchClaims();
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
                  {isClaimLoading ? (
                    <Skeleton width={30}/>
                  ) : showClaimCounts ? (
                    claimMetrics?.released ?? "--"
                  ) : (
                    <button
                      type="button"
                      className="btn btn-link p-0 border-0"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowClaimCounts(true);
                        fetchClaims();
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
            onClick={(e) => handleNavigate(e, "/dashboard/make-request/advanceClaims")}
            type="button"
          >
            <Eye size={16}/> View
          </button>
        </div>
      </div>

      <CustomModal
        show={showModal}
        onClose={handleCloseModal}
        title="New Expense Claim"
        size="xxl"
        titleIcon={<PlusCircle size={18} className="text-white"/>}
      >
        <div className="row">
          <div className="col-md-12">
            <AdvanceClaimForm
              refetch={fetchClaims}
              onSuccess={() => {
                fetchClaims();
                handleCloseModal();
              }}
            />
          </div>
        </div>
      </CustomModal>
    </div>
  );
}