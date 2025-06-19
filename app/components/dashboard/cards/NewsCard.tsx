"use client";

import React from "react";
import { Newspaper, Bell, Users } from "lucide-react";

const NewsCard = () => {
  const newsUpdates = [
    {
      title: "New Medical Center Opens in Kenya",
      time: "2 hours ago",
      priority: "high",
    },
    {
      title: "Staff Safety Training Updates",
      time: "5 hours ago",
      priority: "medium",
    },
    {
      title: "Monthly Impact Report Released",
      time: "1 day ago",
      priority: "low",
    },
  ];

  return (
    <div className="card news-card">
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
          background: linear-gradient(90deg, #f093fb 0%, #f5576c 100%);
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
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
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

        .news-item {
          padding: 1rem 0;
          border-bottom: 1px solid #e2e8f0;
          transition: all 0.3s ease;
        }

        .news-item:last-child {
          border-bottom: none;
        }

        .news-item:hover {
          background: linear-gradient(90deg, transparent, #f8fafc, transparent);
          margin: 0 -1.5rem;
          padding: 1rem 1.5rem;
          border-radius: 8px;
        }

        .news-title {
          font-weight: 600;
          color: #1e293b;
          margin-bottom: 0.5rem;
          line-height: 1.4;
        }

        .news-meta {
          font-size: 0.875rem;
          color: #64748b;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .priority-badge {
          padding: 0.25rem 0.5rem;
          border-radius: 12px;
          font-size: 0.75rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .priority-high {
          background: #fee2e2;
          color: #dc2626;
        }

        .priority-medium {
          background: #fef3c7;
          color: #d97706;
        }

        .priority-low {
          background: #dcfce7;
          color: #16a34a;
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
            <Newspaper className="text-white" size={20} />
          </div>
          <h5 className="card-title">News & Updates</h5>
        </div>
        <span className="badge bg-danger rounded-pill">3</span>
      </div>
      <div className="card-body-custom">
        {newsUpdates.map((news, index) => (
          <div key={index} className="news-item">
            <div className="news-title">{news.title}</div>
            <div className="news-meta">
              <Bell size={14} />
              <span>{news.time}</span>
              <span className={`priority-badge priority-${news.priority}`}>
                {news.priority}
              </span>
            </div>
          </div>
        ))}

        <div className="mt-3 p-3 bg-light rounded-3">
          <h6 className="fw-semibold mb-2">
            <Users className="me-2 text-primary" size={16} />
            Staff Updates
          </h6>
          <p className="mb-0 small text-muted">
            Welcome 12 new team members this month! Join our virtual onboarding
            session.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NewsCard;
