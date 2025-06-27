"use client";

import React, { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import { useSession } from "next-auth/react";
import { getResource } from "@/app/lib/api/http";
import { useMySetups } from "@/app/context/SetupContext";
import { Loader2 } from "lucide-react";

interface Option {
  value: string;
  label: string;
}

interface Props {
  defaultCostCenter?: Option;
  isEditable?: boolean;
  loading?: boolean;
  existingClaim?: any; // Pass existing claim data for prefilling
  onChange?: (data: {
    expenseType: Option | null;
    travelRequest?: Option | null;
    costCenter: Option | null;
    operationCenter?: Option | null;
    project?: Option | null;
  }) => void;
}

export default function ExpenseHeaderForm({
  defaultCostCenter,
  isEditable = true,
  loading = false,
  existingClaim,
  onChange,
}: Props) {
  const { dimensions, imprestTypes, fetchSetups } = useMySetups();
  const { data: session } = useSession();
  const profileNo = session?.user?.profile?.no;
  const profile = session?.user?.profile;

  const [expenseType, setExpenseType] = useState<Option | null>(null);
  const [travelRequest, setTravelRequest] = useState<Option | null>(null);
  const [costCenter, setCostCenter] = useState<Option | null>(
    defaultCostCenter || null
  );
  const [operationCenter, setOperationCenter] = useState<Option | null>(null);
  const [project, setProject] = useState<Option | null>(null);
  const [travelRequests, setTravelRequests] = useState<Option[]>([]);
  const [loadingTravel, setLoadingTravel] = useState(false);
  const [setupsReady, setSetupsReady] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const MAX_RETRIES = 3;

  // Improved setup fetching with retry logic
  useEffect(() => {
    const fetchSetupsWithRetry = async () => {
      try {
        // Only proceed if we have a valid session
        if (!session?.user?.profile?.no) {
          return;
        }

        console.log("Fetching setups, attempt:", retryCount + 1);

        await fetchSetups(["dimensions", "imprestTypes"]);

        // Check if data was actually loaded
        if (dimensions.length > 0 && imprestTypes.length > 0) {
          setSetupsReady(true);
        } else if (retryCount < MAX_RETRIES) {
          // Retry after a delay if data is still empty
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
          }, 1000 * (retryCount + 1)); // Exponential backoff
        }
      } catch (error) {
        console.error("Failed to fetch setups:", error);
        if (retryCount < MAX_RETRIES) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
          }, 1000 * (retryCount + 1));
        }
      }
    };

    fetchSetupsWithRetry();
  }, [fetchSetups, session?.user?.profile?.no, retryCount]);

  // Reset retry count when dependencies change
  useEffect(() => {
    setRetryCount(0);
    setSetupsReady(false);
  }, [session?.user?.profile?.no]);

  // Fetch travel requests
  useEffect(() => {
    const fetchReleasedTravelRequests = async () => {
      if (!profileNo) return;
      setLoadingTravel(true);

      try {
        const res = await getResource("travelRequests", {
          params: {
            filters: {
              travellerNo: profileNo,
              approvalStatus: "Released",
            },
          },
        });

        if (res.value?.length) {
          const mappedOptions = res.value.map((item: any) => ({
            value: item.no,
            label: `${item.no} - ${item.typeOfTravel || "Travel"} to ${
              item.destinationCity ||
              item.destinationCountryCode ||
              "Destination"
            } (${item.departureDate} to ${item.returnDate})`,
          }));
          setTravelRequests(mappedOptions);
        } else {
          setTravelRequests([]);
        }
      } catch (error: any) {
        console.error(
          "❌ Failed to fetch released travel requests:",
          error.message
        );
        setTravelRequests([]);
      } finally {
        setLoadingTravel(false);
      }
    };

    fetchReleasedTravelRequests();
  }, [profileNo]);

  // Group dimensions by code
  const dimensionGroups = useMemo(() => {
    const grouped: Record<string, Option[]> = {};
    dimensions.forEach((dim: any) => {
      const key = dim.dimensionCode;
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push({
        value: dim.code,
        label: `${dim.code} - ${dim.name}`,
      });
    });
    return grouped;
  }, [dimensions]);

  // Expense type options: Only include Petty Cash Expenditure
  const expenseTypeOptions = useMemo(
    () =>
      imprestTypes
        .filter(
          (t) =>
            !t.blockApplication &&
            t.documentType === "Petty_x0020_Cash_x0020_Expenditure"
        )
        .map((t) => ({
          value: t.code,
          label: t.description.replace(/advance/i, "").trim(),
        })),
    [imprestTypes]
  );

  // Helper function to find option by value in dimension groups
  const findDimensionOption = (
    dimensionCode: string,
    value: string
  ): Option | null => {
    const options = dimensionGroups[dimensionCode] || [];
    return options.find((opt) => opt.value === value) || null;
  };

  // Prefill data from existing claim or profile defaults
  useEffect(() => {
    if (existingClaim && dimensions.length > 0 && imprestTypes.length > 0) {
      // Prefill from existing claim data
      if (existingClaim.cashType) {
        const foundExpenseType = expenseTypeOptions.find(
          (opt) => opt.value === existingClaim.cashType
        );
        setExpenseType(foundExpenseType || null);
      }

      if (existingClaim.shortcutDimension1Code) {
        const foundOC = findDimensionOption(
          "OC",
          existingClaim.shortcutDimension1Code
        );
        setOperationCenter(foundOC);
      }

      if (existingClaim.shortcutDimension2Code) {
        const foundCostCenter = findDimensionOption(
          "DEPARTMENTS",
          existingClaim.shortcutDimension2Code
        );
        setCostCenter(foundCostCenter);
      }

      if (existingClaim.shortcutDimension4Code) {
        const foundProject = findDimensionOption(
          "PROJECT",
          existingClaim.shortcutDimension4Code
        );
        setProject(foundProject);
      }

      // Don't prefill travel request as requested
    } else if (!existingClaim && profile && dimensions.length > 0) {
      // Prefill from profile defaults for new claims
      if (profile.shortcutDimension1Code) {
        const defaultOC = findDimensionOption(
          "OC",
          profile.shortcutDimension1Code
        );
        setOperationCenter(defaultOC);
      }

      if (profile.shortcutDimension2Code) {
        const defaultCostCenter = findDimensionOption(
          "DEPARTMENTS",
          profile.shortcutDimension2Code
        );
        setCostCenter(defaultCostCenter);
      }

      if (profile.shortcutDimension3Code) {
        const defaultProject = findDimensionOption(
          "PROJECT",
          profile.shortcutDimension3Code
        );
        setProject(defaultProject);
      }
    }
  }, [
    existingClaim,
    profile,
    dimensions,
    imprestTypes,
    expenseTypeOptions,
    dimensionGroups,
  ]);

  // Trigger parent onChange
  useEffect(() => {
    if (onChange) {
      onChange({
        expenseType,
        travelRequest,
        costCenter,
        operationCenter,
        project,
      });
    }
  }, [
    expenseType,
    travelRequest,
    costCenter,
    operationCenter,
    project,
    onChange,
  ]);

  // Manual refresh function
  const handleManualRefresh = () => {
    setRetryCount(0);
    setSetupsReady(false);
    fetchSetups(["dimensions", "imprestTypes"]);
  };

  // Check if data is loading
  const isDataLoading =
    loading ||
    !setupsReady ||
    !session?.user?.profile?.no ||
    !dimensions.length ||
    !imprestTypes.length;

  if (isDataLoading) {
    return (
      <div className="text-center py-2">
        <Loader2 size={16} className="text-primary animate-spin mb-1" />
        <p className="text-muted small mb-0">
          Loading... {retryCount > 0 && `(Retry ${retryCount}/${MAX_RETRIES})`}
        </p>
        {retryCount >= MAX_RETRIES && (
          <button
            className="btn btn-sm btn-outline-primary mt-1"
            onClick={handleManualRefresh}
            type="button"
          >
            Retry
          </button>
        )}
      </div>
    );
  }

  // Compact Select styles
  const compactSelectStyles = {
    control: (provided: any, state: any) => ({
      ...provided,
      minHeight: "32px",
      height: "32px",
      fontSize: "13px",
      borderRadius: "0.375rem",
      borderColor: state.isFocused ? "#86b7fe" : "#ced4da",
      boxShadow: state.isFocused
        ? "0 0 0 0.25rem rgba(13, 110, 253, 0.25)"
        : "none",
      "&:hover": {
        borderColor: "#ced4da",
      },
      opacity: !isEditable ? 0.6 : 1,
    }),
    valueContainer: (provided: any) => ({
      ...provided,
      height: "30px",
      padding: "0 8px",
    }),
    input: (provided: any) => ({
      ...provided,
      margin: "0px",
      padding: "0px",
    }),
    indicatorsContainer: (provided: any) => ({
      ...provided,
      height: "32px",
    }),
    indicatorSeparator: () => ({
      display: "none",
    }),
    dropdownIndicator: (provided: any) => ({
      ...provided,
      padding: "4px",
    }),
    clearIndicator: (provided: any) => ({
      ...provided,
      padding: "4px",
    }),
    menu: (provided: any) => ({
      ...provided,
      fontSize: "13px",
      zIndex: 9999,
    }),
    option: (provided: any) => ({
      ...provided,
      fontSize: "13px",
      padding: "6px 12px",
    }),
  };

  return (
    <div className="compact-expense-form">
      <style jsx>{`
        .compact-expense-form .form-label {
          font-size: 12px;
          font-weight: 500;
          margin-bottom: 0.25rem;
        }
        .compact-expense-form .row {
          margin-bottom: 0.5rem;
        }
        .compact-expense-form .col-sm-6 {
          padding-left: 0.25rem;
          padding-right: 0.25rem;
        }
        .compact-expense-form .form-text {
          font-size: 11px;
          margin-top: 0.125rem;
        }
      `}</style>

      <div className="row">
        {/* Expense Type */}
        <div className="col-sm-6">
          <label className="form-label">Expense Type</label>
          <Select
            options={expenseTypeOptions}
            value={expenseType}
            onChange={(selected) => {
              setExpenseType(selected);
              if (selected?.value !== "TRAVEL") setTravelRequest(null);
            }}
            placeholder="Select Expense Type"
            isSearchable
            isDisabled={!isEditable}
            styles={compactSelectStyles}
          />
        </div>

        {/* Operation Center */}
        <div className="col-sm-6">
          <label className="form-label">Operational Center</label>
          <Select
            options={dimensionGroups["OC"] || []}
            value={operationCenter}
            onChange={(selected) => setOperationCenter(selected)}
            placeholder="Select Operation Center"
            isSearchable
            isDisabled={!isEditable}
            styles={compactSelectStyles}
          />
        </div>
      </div>

      <div className="row">
        {/* Project */}
        <div className="col-sm-6">
          <label className="form-label">Project</label>
          <Select
            options={dimensionGroups["PROJECT"] || []}
            value={project}
            onChange={(selected) => setProject(selected)}
            placeholder="Select Project"
            isSearchable
            isDisabled={!isEditable}
            styles={compactSelectStyles}
          />
        </div>

        {/* Cost Center */}
        <div className="col-sm-6">
          <label className="form-label">Cost Center</label>
          <Select
            options={dimensionGroups["DEPARTMENTS"] || []}
            value={costCenter}
            onChange={(selected) => setCostCenter(selected)}
            placeholder="Select Cost Center"
            isSearchable
            isDisabled={!isEditable}
            styles={compactSelectStyles}
          />
        </div>
      </div>

      {expenseType?.value === "TRAVEL" && (
        <div className="row">
          <div className="col-12">
            <label className="form-label">Related Travel Request</label>
            {loadingTravel ? (
              <div className="d-flex align-items-center">
                <Loader2 size={14} className="text-primary animate-spin me-2" />
                <span className="form-text text-muted">
                  Loading travel requests...
                </span>
              </div>
            ) : travelRequests.length === 0 ? (
              <div className="form-text text-danger">
                No released travel requests available.
              </div>
            ) : (
              <Select
                options={travelRequests}
                value={travelRequest}
                onChange={(selected) => setTravelRequest(selected)}
                placeholder="Select Released Travel Request"
                isSearchable
                isDisabled={!isEditable}
                styles={compactSelectStyles}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
