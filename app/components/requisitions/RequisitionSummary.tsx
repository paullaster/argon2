import React, { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { Statistics } from "@/app/types/requisition";
import { formatNumber } from "@/app/utils/helpers";

interface Props {
  statistics: Statistics;
  onClickView: (status: string) => void,
}
const RequisitionSummary: React.FC<Props> = ({ statistics, onClickView }) => {

  const totalOpenRequisitions = useMemo(() => {
    return Number(statistics.totalOpenRequisitions);
  }, [statistics.totalOpenRequisitions]);

  const totalPendingRequisitions = useMemo(() => {
    return Number(statistics.totalPendingApprovalRequisitions);
  }, [statistics.totalPendingApprovalRequisitions]);

  const totalReleasedRequisitions = useMemo(() => {
    return Number(statistics.totalReleasedRequisitions)
  }, [statistics.totalReleasedRequisitions]);

  const viewByStatus = (status: 'open' | 'pendingApproval' | 'released') => {
    onClickView(status);
  }
  return (
    <div className="card">
      <div className="card-header pb-0 border-bottom border-1">
        <div className="d-flex justify-content-between">
          <div>
            <h4 className="mb-0 fw-semibold">Requisition Status</h4>
            <p>Have an overview of the most important actions</p>
          </div>
        </div>
      </div>

      <div className="card-body py-2">
        <div className="card border-start border-4 border-primary mb-2">
          <div className="card-body px-2 py-1">
            <div className="d-flex justify-content-between">
              <div>
                <h5 className="card-title fs-20">Released</h5>
                <p className="fw-light mb-1">Items that have been released</p>
              </div>

              <div>
                <div className="badge p-2 bg-primary-subtle">
                  <span className="fs-16 text-primary">{ formatNumber(totalReleasedRequisitions) }</span>
                </div>
              </div>
            </div>
            <button onClick={() => viewByStatus('released')} className="btn btn-link text-primary p-0">
              <span>View Details</span>
              <ArrowRight className="ms-1" size={16} />
            </button>
          </div>
        </div>

        <div className="card border-start border-4 border-warning mb-2">
          <div className="card-body px-2 py-1">
            <div className="d-flex justify-content-between">
              <div>
                <h5 className="card-title fs-20">In Progress</h5>
                <p className="fw-light mb-1">Items that are pending approval</p>
              </div>

              <div>
                <div className="badge p-2 bg-warning-subtle">
                  <span className="fs-16 text-warning">{ formatNumber(totalPendingRequisitions) }</span>
                </div>
              </div>
            </div>
            <button onClick={() => viewByStatus('pendingApproval')} className="btn btn-link text-warning p-0">
              <span>View Details</span>
              <ArrowRight className="ms-1" size={16} />
            </button>
          </div>
        </div>

        <div className="card border-start border-4 border-info mb-2">
          <div className="card-body px-2 py-1">
            <div className="d-flex justify-content-between">
              <div>
                <h5 className="card-title fs-20">Open</h5>
                <p className="fw-light mb-1">Items that you are yet to submit</p>
              </div>

              <div>
                <div className="badge p-2 bg-info-subtle">
                  <span className="fs-16 text-info">{ formatNumber(totalOpenRequisitions) }</span>
                </div>
              </div>
            </div>
            <button onClick={() => viewByStatus('open')} className="btn btn-link text-info p-0">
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