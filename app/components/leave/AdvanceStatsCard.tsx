"use client";

import { JSX, useEffect, useState } from "react";
import { Send, Clock, CheckCircle, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useThemeContext } from "@/app/context/ThemeContext";
import React from "react";

interface Advance {
  status: "Open" | "Released" | "Pending Approval";
  [key: string]: any;
}

interface Props {
  employee?: {
    number: string;
    nationalId: string;
    mobilePhone: string;
  };
}

export default function SalaryAdvanceStatsCard({ employee }: Props) {
  const [advances, setAdvances] = useState<Advance[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { theme } = useThemeContext();

  useEffect(() => {
    if (!employee?.number) return;

    const fetchAdvances = async () => {
      try {
        const res = await fetch(
          `/api/bc/advances/salary/requests?employeeNo=${employee.number}`
        );
        const json = await res.json();
        const fetched = json?.data?.value || [];
        setAdvances(fetched);
      } catch (error) {
        console.error("❌ Failed to fetch advances:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdvances();
  }, [employee?.number]);

  const statusCount = (status: string) =>
    advances.filter((a) => a.status === status).length;

  const handleCardClick = (status: string) => {
    const tab = {
      Open: "open",
      "Pending Approval": "pending",
      Released: "released",
    }[status];

    if (tab) {
      router.push(`/dashboard/make-request/advances?tab=${tab}`);
    }
  };

  const LoadingSkeleton = () => (
    <div className="d-flex align-items-center justify-content-between p-2 mb-2 bg-light bg-opacity-50 rounded-3">
      <div className="d-flex align-items-center">
        <div
          className="bg-light rounded-circle me-3"
          style={{ width: "32px", height: "32px" }}
        ></div>
        <div>
          <div
            className="bg-light rounded mb-1"
            style={{ width: "100px", height: "12px" }}
          ></div>
          <div
            className="bg-light rounded"
            style={{ width: "70px", height: "10px" }}
          ></div>
        </div>
      </div>
      <div className="text-end">
        <div
          className="bg-light rounded mb-1"
          style={{ width: "25px", height: "20px" }}
        ></div>
        <div
          className="bg-light rounded"
          style={{ width: "18px", height: "9px" }}
        ></div>
      </div>
    </div>
  );

  const renderStatItem = (
    icon: JSX.Element,
    title: string,
    statusKey: string,
    subtitle: string,
    bgColor: string,
    textColor: string,
    count: number
  ) => {
    const isDisabled = count === 0;

    return (
      <div
        className={`d-flex align-items-center justify-content-between p-2 mb-2 rounded-3 transition-all position-relative overflow-hidden ${
          isDisabled ? "opacity-50" : "cursor-pointer"
        }`}
        style={{
          backgroundColor: `${bgColor}15`,
          border: `1px solid ${bgColor}30`,
          cursor: isDisabled ? "not-allowed" : "pointer",
          transition: "all 0.2s ease-in-out",
        }}
        onClick={() => !isDisabled && handleCardClick(statusKey)}
        onMouseEnter={(e) => {
          if (!isDisabled) {
            e.currentTarget.style.transform = "translateY(-1px)";
            e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.1)";
            e.currentTarget.style.backgroundColor = `${bgColor}25`;
          }
        }}
        onMouseLeave={(e) => {
          if (!isDisabled) {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "none";
            e.currentTarget.style.backgroundColor = `${bgColor}15`;
          }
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
            {React.cloneElement(icon, { size: 14 })}
          </div>
          <div>
            <div
              className={`fw-semibold mb-1 ${textColor}`}
              style={{ fontSize: "0.75rem" }}
            >
              {title}
            </div>
            <div className="text-muted" style={{ fontSize: "0.75rem" }}>
              {subtitle}
            </div>
          </div>
        </div>

        <div className="text-end">
          <div
            className={`fw-bold ${textColor}`}
            style={{ fontSize: "1.3rem" }}
          >
            {count}
          </div>
          <div className="text-muted" style={{ fontSize: "0.7rem" }}>
            {count === 1 ? "request" : "requests"}
          </div>
        </div>
      </div>
    );
  };

  const openCount = statusCount("Open");
  const pendingCount = statusCount("Pending Approval");
  const releasedCount = statusCount("Released");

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
            <TrendingUp size={14} className="text-primary me-2" />
            Salary Advance Stats
          </h6>
          <small className="text-muted">
            {new Date().toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}
          </small>
        </div>

        {/* Stats Items */}
        {loading ? (
          <>
            <LoadingSkeleton />
            <LoadingSkeleton />
            <LoadingSkeleton />
          </>
        ) : (
          <>
            {renderStatItem(
              <Send />,
              "Open Requests",
              "Open",
              "Awaiting Submission",
              "#3b82f6",
              "text-primary",
              openCount
            )}

            {renderStatItem(
              <Clock />,
              "Pending Approval",
              "Pending Approval",
              "Under Review",
              "#f59e0b",
              "text-warning",
              pendingCount
            )}

            {renderStatItem(
              <CheckCircle />,
              "Released Advances",
              "Released",
              "Successfully Processed",
              "#10b981",
              "text-success",
              releasedCount
            )}
          </>
        )}

        {/* Quick Action Link */}
        {!loading && (
          <div className="mt-3">
            <a
              href="/dashboard/make-request/advances"
              className="btn btn-danger btn-sm w-100 d-flex align-items-center justify-content-center"
              onClick={(e) => {
                e.preventDefault();
                router.push("/dashboard/make-request/advances");
              }}
            >
              <Send size={14} className="me-2" />
              New Salary Advance
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
