"use client";

import React, { useState, useEffect } from "react";
import OrganizerCard from "./cards/OrganizerCard";
import NewsCard from "./cards/NewsCard";
import CarbonCard from "./cards/CarbonCard";
import LinksCard from "./cards/LinksCard";
import PoliciesCard from "./cards/PoliciesCard";
import { Heart } from "lucide-react";

const CreativeDashboard = () => {
  return (
    <>
      <style jsx>{`
        .container-fluid {
          padding-left: 0 !important;
          padding-right: 0 !important;
        }

        .dashboard-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
          gap: 1rem;
          max-width: 100%;
          margin: 0 auto;
        }

        @media (max-width: 768px) {
          .dashboard-grid {
            grid-template-columns: 1fr;
            gap: 1rem;
          }

          .dashboard-container {
            padding: 1rem 0;
          }
        }
      `}</style>

      <div className="container-fluid">
        <div className="dashboard-grid">
          <OrganizerCard />
          <NewsCard />
          <CarbonCard />
          <LinksCard />
          <PoliciesCard />
        </div>
      </div>
      <div className="dashboard-container"></div>
    </>
  );
};

export default CreativeDashboard;
