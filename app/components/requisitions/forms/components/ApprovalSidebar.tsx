import React from "react";
import SimpleBar from "simplebar-react";
import "simplebar-react/dist/simplebar.min.css";
import { User, MessageCircle } from "lucide-react";

const ApprovalSidebar: React.FC = () => (
  <div className="col-md-3">
    <div className="card h-100">
      <div className="card-header bg-primary-subtle">
        <h4 className="card-title fw-semibold mb-0 text-dark">
          Requisition Approvers
        </h4>
      </div>

      <div className="card-body bg-primary-subtle pt-0">
        <div className="p-3 border rounded bg-light mb-3">
          <h6 className="text-primary mb-1">Current Approver</h6>
          <div className="d-flex justify-content-between align-items-center">
            <span>John Doe</span>
            <span className="badge bg-warning text-dark">Open</span>
          </div>
        </div>

        <SimpleBar
          style={{maxHeight: 360, paddingRight: "8px"}}
          autoHide={false}
          scrollbarMaxSize={28}
          forceVisible="y"
        >
          <div className="vertical-stepper pe-2">
            <div className="step">
              <div className="step-line active"></div>
              <div className="step-content d-flex">
                <div
                  className="step-icon-lg flex-shrink-0 mt-1 bg-warning text-white"
                  title={`Status: Open`}
                >
                  <User size={18}/>
                </div>
                <div className="ms-4 flex-grow-1">
                  <h6 className="mb-1 fw-semibold text-dark">John Doe</h6>
                  <p className="mb-0 text-warning">
                    Open
                  </p>

                  <div
                    className="p-2 mt-2 rounded bg-danger-subtle border-start border-4 border-danger comment-highlight">
                    <h6 className="text-danger d-flex align-items-center mb-2">
                      <MessageCircle size={16} className="me-2"/>
                      Comment(s)
                    </h6>
                    <ul className="mb-0 ps-3 small text-dark fw-semibold">
                      <li>No further action needed.</li>
                    </ul>
                  </div>

                  <p className="text-muted fs-12 mb-0 mt-2">
                    1d 10h 12m
                  </p>
                </div>
              </div>
            </div>
          </div>
        </SimpleBar>
      </div>
    </div>
  </div>
);

export default ApprovalSidebar;