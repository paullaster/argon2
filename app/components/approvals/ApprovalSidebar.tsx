import React, { useEffect, useMemo, useState } from "react";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import "./ApprovalSidebar.css";
import { User, MessageCircle } from "lucide-react";
import { getResource } from "@/app/lib/api/http";
import { ApprovalEntry } from "@/app/types/approvalEntry";
import Skeleton from "react-loading-skeleton";
import { formatISODuration } from "@/app/utils/helpers";
import { formatDate } from "@/app/utils/dateFormats";
import Image from "next/image";

interface ApprovalSidebarProps {
  documentNo?: string;
  documentDate?: string;
}

const ApprovalSidebar: React.FC<ApprovalSidebarProps> = ({documentNo, documentDate}) => {
  const [approvalEntries, setApprovalEntries] = useState<ApprovalEntry[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchApprovalEntries = async () => {
      try {
        setLoading(true);
        
        const res = await getResource("approvalEntries", {
          params: {
            filters: {documentNo: documentNo},
            $expand: 'approvalComments',
          }
        });
        
        if (res.error) {
          throw new Error(res.error.message);
        }
        
        setApprovalEntries(res.value);
      } catch (error: any) {
        console.error("Error fetching approval entries", error.message);
      } finally {
        setLoading(false);
      }
    }
    
    fetchApprovalEntries();
  }, [documentNo]);

  const currentApprover = useMemo(() => {
    return approvalEntries.find(entry => entry.status === 'Open');
  }, [approvalEntries]);

  return (
    <div className="col-md-3">
      <div className="card h-100">
        <div className="card-header bg-primary-subtle">
          <h4 className="card-title fw-semibold mb-0 text-dark">
            Approvers
          </h4>
        </div>

        <div className="card-body bg-primary-subtle pt-0">
          {loading ? (
            <ApproverSkeletonLoader/>
          ) : (
            currentApprover && (
              <CurrentApprover approver={currentApprover} />
            )
          )}

          <SimpleBar
            style={{maxHeight: 360, paddingRight: "8px"}}
            autoHide={false}
            scrollbarMaxSize={28}
            forceVisible="y"
          >
            <div className="vertical-stepper pe-1 ps-1">
              {loading ? (
                <ListSkeletonLoader count={2} />
              ) : (
                approvalEntries.length === 0 ? (
                  <EmptyState />
                ) : (
                  approvalEntries.map((entry, key) => (
                    <ApprovalEntryCard key={key} entry={entry}/>
                  ))
                )
              )}
            </div>
          </SimpleBar>

          {documentDate && (
            <div className="bg-primary-subtle p-2 border-dashed border-primary rounded mt-3">
              <span className="text-primary fw-semibold">Note:</span>
              <div className="text-primary mt-1">
                This request was created on {formatDate(documentDate)}.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const CurrentApprover = React.memo(({approver}: {approver: ApprovalEntry;}) => (
  <div className="p-3 border rounded bg-light mb-3">
    <h6 className="text-primary mb-1">Current Approver</h6>
    <div className="d-flex justify-content-between align-items-center">
      <span>{approver.approverName}</span>
      <span className="badge bg-warning text-dark">{approver.status}</span>
    </div>
  </div>
));

CurrentApprover.displayName = 'CurrentApprover';

const ApprovalEntryCard = React.memo(({entry}: {entry: ApprovalEntry;}) => {
  const statusStepColor = useMemo(() => {
    return {
      Open: 'active',
      Approved: 'completed',
      Canceled: 'muted'
    }[entry.status] || 'muted'
  }, [entry.status]);

  const statuBgColor = useMemo(() => {
    return {
      Open: 'bg-warning',
      Approved: 'bg-success',
      Canceled: 'bg-danger',
      Rejected: 'bg-danger',
    }[entry.status] || 'bg-muted'
  }, [entry.status]);

  const statusTextColor = useMemo(() => {
    return {
      Open: 'text-warning',
      Approved: 'text-success',
      Canceled: 'text-danger',
      Rejected: 'text-danger',
    }[entry.status] || 'text-muted'
  }, [entry.status]);

  return (
    <div className="step">
      <div className={`step-line ${statusStepColor}`}></div>
      <div className="step-content d-flex">
        <div
          className={`step-icon-lg flex-shrink-0 mt-1 ${statuBgColor} text-white`}
          title={`Status: ${entry.status}`}
        >
          <User size={18}/>
        </div>
        <div className="ms-4 flex-grow-1">
          <h6 className="mb-1 text-dark">{entry.approverName || 'N/A'}</h6>
          <p className={`mb-0 ${statusTextColor}`}>
            {entry.status}
          </p>

          {entry.approvalComments.length > 0 && (
            <div
              className="p-2 mt-2 rounded bg-danger-subtle border-start border-4 border-danger comment-highlight">
              <h6 className="text-danger d-flex align-items-center mb-2">
                <MessageCircle size={16} className="me-1"/>
                Comment(s)
              </h6>
              <ul className="mb-0 ps-3 small text-dark fw-semibold">
                {entry.approvalComments.map((comment) => (
                  <li key={`comment-${comment.entryNo}`}>{comment.comment}</li>
                ))}
              </ul>
            </div>
          )}

          <p className="text-muted fs-12 mb-0 mt-2">
            {formatISODuration(entry.ageing)}
          </p>
        </div>
      </div>
    </div>
  );
});

ApprovalEntryCard.displayName = 'ApprovalEntryCard';

const ListSkeletonLoader = React.memo(({count = 1}: { count: number; }) => (
  [...Array(count)].map((_, index) => (
    <div key={index} className="step mb-3 d-flex gap-3 align-items-start">
      <Skeleton width={44} height={44} circle={true}/>
      <div className="flex-grow-1">
        <Skeleton className="mb-1" width={90} height={14} borderRadius={14}/>
        <Skeleton className="mb-2" width={50} height={20} borderRadius={14}/>
        <Skeleton className="mb-1" width={110} height={50} borderRadius={14}/>
        <Skeleton className="mb-2" width={90} height={14} borderRadius={14}/>
      </div>
    </div>
  ))
));

ListSkeletonLoader.displayName = 'ListSkeletonLoader';

const ApproverSkeletonLoader = React.memo(() => (
  <div className="p-3 border rounded bg-light mb-3">
    <h6 className="text-primary mb-1"><Skeleton width={75} height={14}/></h6>
    <div className="d-flex justify-content-between align-items-center">
      <span><Skeleton width={90} height={14}/></span>
      <span className="badge text-dark"><Skeleton width={40} height={14}/></span>
    </div>
  </div>
));

ApproverSkeletonLoader.displayName = 'ApproverSkeletonLoader';

const EmptyState = React.memo(() => (
  <div className="d-flex flex-column align-items-center justify-content-center">
    <Image
      src="/assets/images/no_data.svg"
      alt="No items added"
      width={200}
      height={120}
      className="img-fluid mb-4"
    />
    <h5 className="fw-semibold mb-1">No appovers at the moment.</h5>
    <p>Approvers will appear here.</p>
  </div>
));

EmptyState.displayName = 'EmptyState';

export default ApprovalSidebar;