import React, { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { Statistics } from "@/app/types/requisition";
import { formatNumber } from "@/app/utils/helpers";
import { useRouter } from "next/navigation";

interface Props {
  statistics: Statistics;
}
const RequisitionSummary: React.FC<Props> = ({ statistics }) => {
  const router = useRouter();

  const totalOpenRequisitions = useMemo(() => {
    return Number(statistics.totalOpenUserRequisitions) + Number(statistics.totalOpenStoreRequisitions) + Number(statistics.totalOpenPurchaseRequisitions);
  }, [statistics.totalOpenPurchaseRequisitions, statistics.totalOpenStoreRequisitions, statistics.totalOpenUserRequisitions]);

  const totalPendingRequisitions = useMemo(() => {
    return Number(statistics.totalPendingApprovalUserRequisitions) + Number(statistics.totalPendingApprovalStoreRequisitions) + Number(statistics.totalPendingApprovalPurchaseRequisitions);
  }, [statistics.totalPendingApprovalPurchaseRequisitions, statistics.totalPendingApprovalStoreRequisitions, statistics.totalPendingApprovalUserRequisitions]);

  const totalReleasedRequisitions = useMemo(() => {
    return Number(statistics.totalReleasedUserRequisitions) + Number(statistics.totalReleasedStoreRequisitions) + Number(statistics.totalReleasedPurchaseRequisitions)
  }, [statistics.totalReleasedPurchaseRequisitions, statistics.totalReleasedStoreRequisitions, statistics.totalReleasedUserRequisitions]);

  const viewByStatus = (status: 'Open' | 'Pending Approval' | 'Released') => {
    router.push(`/dashboard/make-request/requisitions?status=${status}`);
  }
  return (
    <div className="card h-100">
      <div className="card-header pb-0 border-bottom border-1">
        <div className="d-flex justify-content-between">
          <div>
            <h4 className="mb-0 fw-semibold">Requisition Status</h4>
            <p>Have an overview of the most important actions</p>
          </div>
        </div>
      </div>

      <div className="card-body">
        <div className="card border-start border-4 border-primary">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h5 className="card-title fs-20">Released</h5>
                <p className="fw-light mb-3">Items that have been released</p>
              </div>

              <div>
                <div className="badge p-2 bg-primary-subtle">
                  <span className="fs-16 text-primary">{ formatNumber(totalReleasedRequisitions) }</span>
                </div>
              </div>
            </div>
            <button onClick={() => viewByStatus('Released')} className="btn btn-link text-primary p-0">
              <span>View Details</span>
              <ArrowRight className="ms-1" size={16} />
            </button>
          </div>
        </div>

        <div className="card border-start border-4 border-warning">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h5 className="card-title fs-20">In Progress</h5>
                <p className="fw-light mb-3">Items that are being processed</p>
              </div>

              <div>
                <div className="badge p-2 bg-warning-subtle">
                  <span className="fs-16 text-warning">{ formatNumber(totalPendingRequisitions) }</span>
                </div>
              </div>
            </div>
            <button onClick={() => viewByStatus('Pending Approval')} className="btn btn-link text-warning p-0">
              <span>View Details</span>
              <ArrowRight className="ms-1" size={16} />
            </button>
          </div>
        </div>

        <div className="card border-start border-4 border-info">
          <div className="card-body">
            <div className="d-flex justify-content-between">
              <div>
                <h5 className="card-title fs-20">Open</h5>
                <p className="fw-light mb-3">Items that you are yet to submit</p>
              </div>

              <div>
                <div className="badge p-2 bg-info-subtle">
                  <span className="fs-16 text-info">{ formatNumber(totalOpenRequisitions) }</span>
                </div>
              </div>
            </div>
            <button onClick={() => viewByStatus('Open')} className="btn btn-link text-info p-0">
              <span>View Details</span>
              <ArrowRight className="ms-1" size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RequisitionSummary;