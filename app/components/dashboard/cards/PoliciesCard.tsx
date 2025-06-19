"use client";

import React from "react";
import { FileText, AlertTriangle, Bell } from "lucide-react";

const PoliciesCard = () => {
  const policies = [
    {
      title: "Safety Guidelines",
      category: "Security",
      updated: "2 days ago",
      urgent: true,
    },
    {
      title: "Travel Policy",
      category: "Operations",
      updated: "1 week ago",
      urgent: false,
    },
    {
      title: "Code of Conduct",
      category: "HR",
      updated: "3 weeks ago",
      urgent: false,
    },
  ];

  return (
    <div className="card policies-card">
      <style jsx>{`
        .card {
          background: white;
          border-radius: 10px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
          border: none;
          transition: all 0.3s ease;
          overflow: hidden;
          position: relative;
        }

        .card:hover {
          transform: translateY(-5px);
          box-shadow: 0 20px 40px rgba(0, 0, 0, 0.15);
        }

        .card::before {
          content: "";
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #fa709a 0%, #fee140 100%);
        }

        .card-header-custom {
          background: linear-gradient(135deg, #f8f9fa 0%, #ffffff 100%);
          border-bottom: 1px solid #e9ecef;
          padding: 1.5rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .card-icon {
          width: 45px;
          height: 45px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 1rem;
          background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
        }

        .card-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin: 0;
          display: flex;
          align-items: center;
        }

        .card-body-custom {
          padding: 1.5rem;
        }

        .policy-item {
          background: #f8fafc;
          border-radius: 12px;
          padding: 1rem;
          margin-bottom: 0.75rem;
          transition: all 0.3s ease;
          border-left: 4px solid #e2e8f0;
        }

        .policy-item:hover {
          background: #f1f5f9;
          border-left-color: #e52129;
          transform: translateX(5px);
        }

        .policy-urgent {
          border-left-color: #ef4444;
          background: #fef2f2;
        }

        .policy-header {
          display: flex;
          justify-content: between;
          align-items: start;
          margin-bottom: 0.5rem;
        }

        .policy-title {
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 0.25rem;
        }

        .policy-meta {
          font-size: 0.875rem;
          color: #64748b;
        }

        .urgent-badge {
          background: #fee2e2;
          color: #dc2626;
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 0.25rem;
        }

        @media (max-width: 768px) {
          .card-header-custom,
          .card-body-custom {
            padding: 1rem;
          }
        }
      `}</style>

      <div className="card-header-custom">
        <div className="d-flex align-items-center">
          <div className="card-icon">
            <FileText className="text-white" size={20} />
          </div>
          <h5 className="card-title">Policies & Guidelines</h5>
        </div>
        <AlertTriangle className="text-warning" size={20} />
      </div>
      <div className="card-body-custom">
        {policies.map((policy, index) => (
          <div
            key={index}
            className={`policy-item ${policy.urgent ? "policy-urgent" : ""}`}
          >
            <div className="d-flex justify-content-between align-items-start mb-2">
              <div className="policy-title">{policy.title}</div>
              {policy.urgent && (
                <span className="urgent-badge">
                  <AlertTriangle size={12} />
                  Urgent
                </span>
              )}
            </div>
            <div className="policy-meta">
              <span className="badge bg-secondary me-2">{policy.category}</span>
              Updated {policy.updated}
            </div>
          </div>
        ))}

        <div className="mt-3 p-3 bg-warning bg-opacity-10 rounded-3 border border-warning border-opacity-25">
          <h6 className="fw-semibold mb-2 text-warning-emphasis">
            <Bell className="me-2" size={16} />
            Policy Updates
          </h6>
          <p className="mb-0 small text-muted">
            New safety protocols effective immediately. All staff must review
            before field deployment.
          </p>
        </div>
      </div>
    </div>
  );
};

export default PoliciesCard;
