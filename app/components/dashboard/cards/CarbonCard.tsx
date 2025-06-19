"use client";

import React from "react";
import { Leaf, Target, TrendingUp } from "lucide-react";

const CarbonCard = () => {
  const carbonData = {
    current: 2.4,
    target: 2.0,
    trend: -12,
    activities: ["Transportation", "Energy", "Waste"],
  };

  return (
    <div className="card carbon-card">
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
          background: linear-gradient(90deg, #4facfe 0%, #00f2fe 100%);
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
          background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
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

        .carbon-metric {
          text-align: center;
          padding: 1.5rem;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border-radius: 16px;
          margin-bottom: 1rem;
        }

        .carbon-value {
          font-size: 2.5rem;
          font-weight: 800;
          margin-bottom: 0.25rem;
        }

        .carbon-label {
          font-size: 0.875rem;
          opacity: 0.9;
        }

        .carbon-trend {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          margin-top: 0.5rem;
          font-size: 0.875rem;
        }

        .trend-positive {
          color: #10b981;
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
            <Leaf className="text-white" size={20} />
          </div>
          <h5 className="card-title">Carbon Impact</h5>
        </div>
        <Target className="text-success" size={20} />
      </div>
      <div className="card-body-custom">
        <div className="carbon-metric">
          <div className="carbon-value">{carbonData.current}</div>
          <div className="carbon-label">Tons CO₂ this month</div>
          <div className="carbon-trend trend-positive">
            <TrendingUp size={16} />
            {carbonData.trend}% vs last month
          </div>
        </div>

        <h6 className="fw-semibold mb-3">Impact Areas</h6>
        {carbonData.activities.map((activity, index) => (
          <div
            key={index}
            className="d-flex justify-content-between align-items-center mb-2"
          >
            <span className="text-muted">{activity}</span>
            <div className="d-flex align-items-center">
              <div
                className="bg-success rounded-pill me-2"
                style={{
                  width: `${Math.random() * 60 + 20}%`,
                  height: "4px",
                }}
              ></div>
              <small className="text-muted">
                {(Math.random() * 0.8 + 0.1).toFixed(1)}t
              </small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default CarbonCard;
