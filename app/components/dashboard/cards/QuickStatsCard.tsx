"use client";

import React, { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { Clock, CheckCircle, Coins, BarChart3 } from "lucide-react";
import { getResource } from "@/app/lib/api/http";
import { useThemeContext } from "@/app/context/ThemeContext";

interface QuickStats {
  expenseClaims: {
    pending: number;
    approved: number;
    total: number;
  };
  operationalAdvances: {
    pending: number;
    approved: number;
    total: number;
  };
  travelAdvances: {
    pending: number;
    approved: number;
    total: number;
  };
}

export default function QuickStatsCard() {
  const { data: session } = useSession();
  const { theme } = useThemeContext();
  const [stats, setStats] = useState<QuickStats>({
    expenseClaims: { pending: 0, approved: 0, total: 0 },
    operationalAdvances: { pending: 0, approved: 0, total: 0 },
    travelAdvances: { pending: 0, approved: 0, total: 0 },
  });
  const [isLoading, setIsLoading] = useState(true);

  const profile = session?.user?.profile;

  useEffect(() => {
    const fetchStats = async () => {
      if (!profile?.no) return;

      setIsLoading(true);
      try {
        const [expenseClaimsRes, imprestRes] = await Promise.all([
          getResource("advanceClaims", {
            params: {
              $filter: `employeeNo eq '${profile.no}'`,
            },
          }),
          getResource("imprest", {
            params: {
              $filter: `employeeNo eq '${profile.no}'`,
            },
          }),
        ]);

        const expenseClaimsData = expenseClaimsRes.error
          ? []
          : expenseClaimsRes.value || [];
        const expenseClaims = {
          pending: expenseClaimsData.filter(
            (item: any) => item.status === "Open"
          ).length,
          approved: expenseClaimsData.filter(
            (item: any) => item.status === "Released" || item.posted === true
          ).length,
          total: expenseClaimsData.length,
        };

        const imprestData = imprestRes.error ? [] : imprestRes.value || [];

        const travelAdvancesData = imprestData.filter(
          (item: any) => item.imprestType === "TRAVEL"
        );
        const travelAdvances = {
          pending: travelAdvancesData.filter(
            (item: any) => item.status === "Open"
          ).length,
          approved: travelAdvancesData.filter(
            (item: any) => item.status === "Released"
          ).length,
          total: travelAdvancesData.length,
        };

        const operationalAdvancesData = imprestData.filter(
          (item: any) => item.imprestType === "OPERATIONAL ADVANCE"
        );
        const operationalAdvances = {
          pending: operationalAdvancesData.filter(
            (item: any) => item.status === "Open"
          ).length,
          approved: operationalAdvancesData.filter(
            (item: any) => item.status === "Released"
          ).length,
          total: operationalAdvancesData.length,
        };

        setStats({
          expenseClaims,
          operationalAdvances,
          travelAdvances,
        });
      } catch (error) {
        console.error("Failed to fetch quick stats:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
  }, [profile?.no]);

  const LoadingSkeleton = () => (
    <div className="d-flex align-items-center justify-content-between p-3 mb-2 bg-light bg-opacity-50 rounded-3">
      <div className="d-flex align-items-center">
        <div
          className="bg-light rounded-circle me-3"
          style={{ width: "40px", height: "40px" }}
        ></div>
        <div>
          <div
            className="bg-light rounded mb-1"
            style={{ width: "100px", height: "14px" }}
          ></div>
          <div className="d-flex gap-2">
            <div
              className="bg-light rounded"
              style={{ width: "30px", height: "11px" }}
            ></div>
            <div
              className="bg-light rounded"
              style={{ width: "30px", height: "11px" }}
            ></div>
          </div>
        </div>
      </div>
      <div
        className="bg-light rounded"
        style={{ width: "25px", height: "14px" }}
      ></div>
    </div>
  );

  const renderStatItem = (
    icon: React.ReactNode,
    label: string,
    pending: number,
    approved: number,
    total: number,
    bgColor: string,
    textColor: string
  ) => (
    <div>
      <div
        className="d-flex align-items-center justify-content-between p-2 mb-2 rounded-3"
        style={{
          backgroundColor: `${bgColor}15`,
          border: `1px solid ${bgColor}30`,
        }}
      >
        <div className="d-flex align-items-center">
          <div
            className="d-flex align-items-center justify-content-center me-3 rounded-circle"
            style={{
              width: "32px",
              height: "32px",
              backgroundColor: bgColor,
              color: "white",
            }}
          >
            {icon}
          </div>
          <div>
            <div
              className={`fw-semibold mb-1 ${textColor}`}
              style={{ fontSize: "0.8rem" }}
            >
              {label}
            </div>
            <div className="d-flex gap-3" style={{ fontSize: "0.7rem" }}>
              <div className="d-flex align-items-center">
                <Clock size={10} className="text-warning me-1" />
                <span className="text-warning fw-bold">{pending}</span>
              </div>
              <div className="d-flex align-items-center">
                <CheckCircle size={10} className="text-success me-1" />
                <span className="text-success fw-bold">{approved}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="text-end">
          <div
            className={`fw-bold ${textColor}`}
            style={{ fontSize: "1.1rem" }}
          >
            {total}
          </div>
          <div className="text-muted" style={{ fontSize: "0.65rem" }}>
            total
          </div>
        </div>
      </div>
    </div>
  );

  const totalPending =
    stats.expenseClaims.pending +
    stats.operationalAdvances.pending +
    stats.travelAdvances.pending;
  const totalApproved =
    stats.expenseClaims.approved +
    stats.operationalAdvances.approved +
    stats.travelAdvances.approved;
  const totalAll =
    stats.expenseClaims.total +
    stats.operationalAdvances.total +
    stats.travelAdvances.total;

  return (
    <div
      className={`card h-100 ${
        theme === "dark" ? "border border-secondary" : ""
      }`}
    >
      <div className="card-body">
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h6 className="card-title fw-bold mb-0 d-flex align-items-center">
            <BarChart3 size={14} className="text-primary me-2" />
            Advances & Claims Stats
          </h6>
          <small className="text-muted">
            {new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </small>
        </div>

        {/* Stats Items */}
        {isLoading ? (
          <>
            <LoadingSkeleton />
            <LoadingSkeleton />
            <LoadingSkeleton />
          </>
        ) : (
          <>
            {renderStatItem(
              <Coins size={14} />,
              "Expense Claims",
              stats.expenseClaims.pending,
              stats.expenseClaims.approved,
              stats.expenseClaims.total,
              "#f59e0b",
              "text-warning"
            )}

            {renderStatItem(
              <Coins size={14} />,
              "Operational",
              stats.operationalAdvances.pending,
              stats.operationalAdvances.approved,
              stats.operationalAdvances.total,
              "#3b82f6",
              "text-primary"
            )}

            {renderStatItem(
              <Coins size={14} />,
              "Travel Advances",
              stats.travelAdvances.pending,
              stats.travelAdvances.approved,
              stats.travelAdvances.total,
              "#10b981",
              "text-success"
            )}
          </>
        )}

        {/* Summary Footer */}
        {!isLoading && (
          <div className="mt-3 pt-3 border-top border-light">
            <div className="row text-center">
              <div className="col-4">
                <div
                  className="text-warning fw-bold"
                  style={{ fontSize: "1rem" }}
                >
                  {totalPending}
                </div>
                <small className="text-muted">Pending</small>
              </div>
              <div className="col-4">
                <div
                  className="text-success fw-bold"
                  style={{ fontSize: "1rem" }}
                >
                  {totalApproved}
                </div>
                <small className="text-muted">Approved</small>
              </div>
              <div className="col-4">
                <div
                  className="text-primary fw-bold"
                  style={{ fontSize: "1rem" }}
                >
                  {totalAll}
                </div>
                <small className="text-muted">Total</small>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
