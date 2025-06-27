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
  existingClaim?: any;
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
  const { dimensions, fetchSetups } = useMySetups();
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
  const [pettyCashTypes, setPettyCashTypes] = useState<any[]>([]);
  const [loadingPettyCash, setLoadingPettyCash] = useState(false);
  const MAX_RETRIES = 3;

  // Fetch petty cash types directly using getResource
  useEffect(() => {
    const fetchPettyCashTypes = async () => {
      setLoadingPettyCash(true);
      try {
        console.log("🚀 Fetching pettyCashTypes...");
        const res = await getResource("pettyCashTypes", {
          params: {
            filters: {
              documentTypeCaption: "Claim Voucher",
            },
          },
        });

        console.log("💵 pettyCashTypes raw response:", res);
        
        if (res?.value && Array.isArray(res.value)) {
          setPettyCashTypes(res.value);
          console.log("✅ Successfully loaded petty cash types:", res.value);
        } else {
          console.warn("⚠️ Invalid response structure:", res);
          setPettyCashTypes([]);
        }
      } catch (error) {
        console.error("❌ Failed to fetch pettyCashTypes:", error);
        setPettyCashTypes([]);
      } finally {
        setLoadingPettyCash(false);
      }
    };

    fetchPettyCashTypes();
  }, []);

  // Fetch dimensions from setup context
  useEffect(() => {
    const fetchSetupsWithRetry = async () => {
      try {
        if (!session?.user?.profile?.no) {
          return;
        }

        console.log("🔄 Fetching dimensions setup...");
        await fetchSetups(["dimensions"]);

        if (dimensions.length > 0) {
          setSetupsReady(true);
          console.log("✅ Dimensions loaded successfully:", dimensions.length);
        } else if (retryCount < MAX_RETRIES) {
          setTimeout(() => {
            setRetryCount((prev) => prev + 1);
          }, 1000 * (retryCount + 1));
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
        console.log("🚀 Fetching travel requests for:", profileNo);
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
          console.log("✅ Travel requests loaded:", mappedOptions.length);
        } else {
          setTravelRequests([]);
          console.log("📭 No travel requests found");
        }
      } catch (error: any) {
        console.error("❌ Failed to fetch released travel requests:", error.message);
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
    console.log("📊 Dimension groups:", grouped);
    return grouped;
  }, [dimensions]);

  // Create expense type options from petty cash types
  const expenseTypeOptions = useMemo(() => {
    console.log("🔍 Processing petty cash types:", pettyCashTypes);

    const options = pettyCashTypes
      .filter((t) => !t.blockApplication) // Only exclude blocked types
      .map((t) => ({
        value: t.code,
        label: t.description?.replace(/advance/i, "").trim() || t.code,
      }));

    console.log("✅ Final expense type options:", options);
    return options;
  }, [pettyCashTypes]);

  // Helper function to find option by value in dimension groups
  const findDimensionOption = (
    dimensionCode: string,
    value: string
  ): Option | null => {
    const options = dimensionGroups[dimensionCode] || [];
    const found = options.find((opt) => opt.value === value) || null;
    console.log(`🔍 Finding dimension option: ${dimensionCode}=${value}`, found);
    return found;
  };

  // Prefill data from existing claim or profile defaults
  useEffect(() => {
    if (existingClaim && dimensions.length > 0 && pettyCashTypes.length > 0) {
      console.log("📋 Prefilling from existing claim:", existingClaim);

      // Prefill from existing claim data
      if (existingClaim.cashType) {
        const foundExpenseType = expenseTypeOptions.find(
          (opt) => opt.value === existingClaim.cashType
        );
        console.log("💼 Setting expense type:", foundExpenseType);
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

    } else if (!existingClaim && profile && dimensions.length > 0) {
      console.log("👤 Prefilling from profile defaults:", profile);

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
    pettyCashTypes,
    expenseTypeOptions,
    dimensionGroups,
  ]);

  // Trigger parent onChange
  useEffect(() => {
    if (onChange) {
      const data = {
        expenseType,
        travelRequest,
        costCenter,
        operationCenter,
        project,
      };
      console.log("📤 Triggering onChange:", data);
      onChange(data);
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
    setPettyCashTypes([]);
    setLoadingPettyCash(true);
    
    // Refresh both data sources
    fetchSetups(["dimensions"]);
    
    // Re-fetch petty cash types
    const refetchPettyCash = async () => {
      try {
        const res = await getResource("pettyCashTypes", {
          params: {
            filters: {
              documentTypeCaption: "Claim Voucher",
            },
          },
        });
        if (res?.value) {
          setPettyCashTypes(res.value);
        }
      } catch (error) {
        console.error("Failed to refetch petty cash types:", error);
      } finally {
        setLoadingPettyCash(false);
      }
    };
    
    refetchPettyCash();
  };

  // Check if data is loading
  const isDataLoading =
    loading ||
    loadingPettyCash ||
    !setupsReady ||
    !session?.user?.profile?.no ||
    !dimensions.length ||
    !pettyCashTypes.length;

  console.log("🔍 Data loading status:", {
    loading,
    loadingPettyCash,
    setupsReady,
    hasSession: !!session?.user?.profile?.no,
    dimensionsCount: dimensions.length,
    pettyCashTypesCount: pettyCashTypes.length,
    isDataLoading,
  });

  if (isDataLoading) {
    return (
      <div className="text-center py-3">
        <Loader2 size={20} className="text-primary animate-spin mb-2" />
        <div className="text-muted">
          <div>Loading expense form data...</div>
          <small className="d-block mt-1">
            {!session?.user?.profile?.no && "Waiting for user session... "}
            {loadingPettyCash && "Loading expense types... "}
            {!dimensions.length && "Loading dimensions... "}
          </small>
        </div>
        
        {/* Status indicators */}
        <div className="mt-2 p-2 bg-light rounded small text-muted">
          <div>Session: {session?.user?.profile?.no ? "✓" : "⏳"}</div>
          <div>Expense Types: {pettyCashTypes.length} {loadingPettyCash ? "⏳" : "✓"}</div>
          <div>Dimensions: {dimensions.length} {!setupsReady ? "⏳" : "✓"}</div>
        </div>

        {retryCount > 0 && (
          <p className="text-muted small mt-2">
            Retry attempt {retryCount}/{MAX_RETRIES}
          </p>
        )}
        {retryCount >= MAX_RETRIES && (
          <button
            className="btn btn-sm btn-outline-primary mt-2"
            onClick={handleManualRefresh}
            type="button"
          >
            Retry Loading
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

  console.log("✅ Rendering form with data:", {
    expenseTypeOptionsCount: expenseTypeOptions.length,
    dimensionGroupKeys: Object.keys(dimensionGroups),
    selectedExpenseType: expenseType?.label,
  });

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
              console.log("💼 Expense type changed:", selected);
              setExpenseType(selected);
              if (selected?.value !== "TRAVEL") {
                console.log("🚫 Clearing travel request (not travel expense)");
                setTravelRequest(null);
              }
            }}
            placeholder="Select Expense Type"
            isSearchable
            isDisabled={!isEditable}
            styles={compactSelectStyles}
            noOptionsMessage={() => "No expense types available"}
          />
          {expenseTypeOptions.length === 0 && (
            <div className="form-text text-warning">
              ⚠️ No expense types found. Check API connection.
            </div>
          )}
        </div>

        {/* Operation Center */}
        <div className="col-sm-6">
          <label className="form-label">Operational Center</label>
          <Select
            options={dimensionGroups["OC"] || []}
            value={operationCenter}
            onChange={(selected) => {
              console.log("🏢 Operation center changed:", selected);
              setOperationCenter(selected);
            }}
            placeholder="Select Operation Center"
            isSearchable
            isDisabled={!isEditable}
            styles={compactSelectStyles}
            noOptionsMessage={() => "No operation centers available"}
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
            onChange={(selected) => {
              console.log("📋 Project changed:", selected);
              setProject(selected);
            }}
            placeholder="Select Project"
            isSearchable
            isDisabled={!isEditable}
            styles={compactSelectStyles}
            noOptionsMessage={() => "No projects available"}
          />
        </div>

        {/* Cost Center */}
        <div className="col-sm-6">
          <label className="form-label">Cost Center</label>
          <Select
            options={dimensionGroups["DEPARTMENTS"] || []}
            value={costCenter}
            onChange={(selected) => {
              console.log("💰 Cost center changed:", selected);
              setCostCenter(selected);
            }}
            placeholder="Select Cost Center"
            isSearchable
            isDisabled={!isEditable}
            styles={compactSelectStyles}
            noOptionsMessage={() => "No cost centers available"}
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
                onChange={(selected) => {
                  console.log("✈️ Travel request changed:", selected);
                  setTravelRequest(selected);
                }}
                placeholder="Select Released Travel Request"
                isSearchable
                isDisabled={!isEditable}
                styles={compactSelectStyles}
                noOptionsMessage={() => "No matching travel requests"}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}