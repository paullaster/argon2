"use client";

import React from "react";
import { Share2, Users, Globe, ChevronRight, MapPin } from "lucide-react";

const LinksCard = () => {
  const quickLinks = [
    {
      name: "SharePoint",
      icon: Share2,
      color: "from-blue-500 to-blue-600",
      url: "#",
    },
    {
      name: "Teams",
      icon: Users,
      color: "from-purple-500 to-purple-600",
      url: "#",
    },
    {
      name: "LinkedIn",
      icon: Globe,
      color: "from-blue-600 to-blue-700",
      url: "#",
    },
    {
      name: "Twitter",
      icon: Globe,
      color: "from-sky-400 to-sky-500",
      url: "#",
    },
  ];

  return (
    <div className="card links-card">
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
          background: linear-gradient(90deg, #43e97b 0%, #38f9d7 100%);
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
          background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);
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

        .quick-link {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 1rem;
          border-radius: 12px;
          text-decoration: none;
          color: inherit;
          transition: all 0.3s ease;
          border: 2px solid transparent;
          margin-bottom: 0.75rem;
        }

        .quick-link:hover {
          color: inherit;
          text-decoration: none;
          border-color: #e2e8f0;
          transform: scale(1.02);
        }

        .link-info {
          display: flex;
          align-items: center;
        }

        .link-icon {
          width: 40px;
          height: 40px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 0.75rem;
          color: white;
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
            <Share2 className="text-white" size={20} />
          </div>
          <h5 className="card-title">Quick Links</h5>
        </div>
        <Globe className="text-muted" size={20} />
      </div>
      <div className="card-body-custom">
        {quickLinks.map((link, index) => (
          <a key={index} href={link.url} className="quick-link">
            <div className="link-info">
              <div className={`link-icon bg-gradient-to-r ${link.color}`}>
                <link.icon size={20} />
              </div>
              <span className="fw-semibold">{link.name}</span>
            </div>
            <ChevronRight size={16} className="text-muted" />
          </a>
        ))}

        <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-3">
          <h6 className="fw-semibold mb-2 text-primary">
            <MapPin className="me-2" size={16} />
            Field Operations
          </h6>
          <p className="mb-0 small text-muted">
            Access real-time updates from our field teams across 15 countries.
          </p>
        </div>
      </div>
    </div>
  );
};

export default LinksCard;