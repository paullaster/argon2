"use client";

import React, { useEffect, useMemo, useState } from "react";
import Select from "react-select";
import { useSession } from "next-auth/react";
import { getResource } from "@/app/lib/api/http";
import { useMySetups } from "@/app/context/SetupContext";
import { Loader2 } from "lucide-react";
import FormSwitch from "@/app/components/inputs/FormSwitch";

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
    purpose?: string | null;
    description?: string | null;
    visitorNo?: string | null;
    isVisitor?: boolean | false;
    visitorName?: string | null;
    projectCode?: string | null;
    visitorEmail?: string | null;
  }) => void;
}

export default function ExpenseHeaderForm({
                                            defaultCostCenter,
                                            isEditable = true,
                                            loading = false,
                                            existingClaim,
                                            onChange,
                                          }: Props) {
  const { dimensions, userProfiles, imprestTypes, travelPurpose, fetchSetups } = useMySetups();
  const { data: session } = useSession();
  const profileNo = session?.user?.profile?.no;
  const profile = session?.user?.profile;

  const [expenseType, setExpenseType] = useState<Option | null>(null);
  const [travelRequest, setTravelRequest] = useState<Option | null>(null);
  const [costCenter, setCostCenter] = useState<Option | null>(
      defaultCostCenter || null
  );
  const [purpose, setPurpose] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [mission, setMission] = useState<string | null>(null);
  const [visitorRole, setVisitorRole] = useState<string | null>(null);
  const [operationCenter, setOperationCenter] = useState<Option | null>(null);
  const [visitorNo, setVisitorNo] = useState<string | null>(null);
  const [isVisitor, setIsVisitor] = useState(false);
  const [visitorName, setVisitorName] = useState<string | null>(null);
  const [projectCode, setProjectCode] = useState<string | null>(null);
  const [visitorEmail, setVisitorEmail] = useState<string | null>(null);
  const [project, setProject] = useState<Option | null>(null);
  const [travelRequests, setTravelRequests] = useState<Option[]>([]);
  const [loadingTravel, setLoadingTravel] = useState(false);
  const [setupsReady, setSetupsReady] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [pettyCashTypes, setPettyCashTypes] = useState<any[]>([]);
  const [loadingPettyCash, setLoadingPettyCash] = useState(false);
  const [showOtherProjectInput, setShowOtherProjectInput] = useState(false);
  const [showPurposeInput, setShowPurposeInput] = useState(false);
  const MAX_RETRIES = 3;

  // Fetch petty cash types directly using getResource
  useEffect(() => {
    const fetchPettyCashTypes = async () => {
      setLoadingPettyCash(true);
      try {
        const res = await getResource("pettyCashTypes", {
          params: {
            filters: {
              documentTypeCaption: "Claim Voucher",
            },
          },
        });

        if (res?.value && Array.isArray(res.value)) {
          setPettyCashTypes(res.value);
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

  useEffect(() => {
    const fetchSetupsWithRetry = async () => {
      try {
        if (!session?.user?.profile?.no) {
          return;
        }
        await fetchSetups(
            [
                "dimensions",
                "imprestTypes",
                "travelPurpose",
                {
                  userProfiles: {filters: {type: "Visitor"}}
                }
            ]
        );

        if (dimensions.length > 0) {
          setSetupsReady(true);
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
  }, [fetchSetups, session?.user?.profile?.no, retryCount, dimensions.length]);

  useEffect(() => {
    setRetryCount(0);
    setSetupsReady(false);
  }, [session?.user?.profile?.no]);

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
    const grouped: Record<string, Option[]> = {
      PROJECT: [], // Ensure PROJECT exists by default
      OC: [],
      DEPARTMENTS: [],
    };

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

  // Create expense type options from petty cash types
  const expenseTypeOptions = useMemo(() => {
    const options = pettyCashTypes
        .filter((t) => !t.blockApplication) // Only exclude blocked types
        .map((t) => ({
          value: t.code,
          label: t.description?.replace(/advance/i, "").trim() || t.code,
        }));
    return options;
  }, [pettyCashTypes]);

  // Helper function to find option by value in dimension groups
  const findDimensionOption = (
      dimensionCode: string,
      value: string
  ): Option | null => {
    const options = dimensionGroups[dimensionCode] || [];
    const found = options.find((opt) => opt.value === value) || null;
    return found;
  };

  useEffect(() => {
    if (existingClaim && dimensions.length > 0 && pettyCashTypes.length > 0) {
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

      if (existingClaim.purpose) {
        setPurpose(existingClaim.purpose);
      }

      if (existingClaim.description) {
        setDescription(existingClaim.description);
      }

      if (existingClaim.visitorNo) {
        setVisitorNo(existingClaim.visitorNo);
      }

      if (existingClaim.mission) {
        setMission(existingClaim.mission);
      }

      if (existingClaim.visitorRole) {
        setVisitorRole(existingClaim.visitorRole);
      }

      if (existingClaim.isVisitor) {
        setIsVisitor(existingClaim.isVisitor);
      }

      if (existingClaim.visitorName) {
        setVisitorName(existingClaim.visitorName);
      }

      if (existingClaim.projectCode) {
        setProjectCode(existingClaim.projectCode);
      }

      if (existingClaim.visitorEmail) {
        setVisitorEmail(existingClaim.visitorEmail);
      }
    } else if (!existingClaim && profile && dimensions.length > 0) {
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
        purpose,
        description,
        visitorNo,
        mission,
        visitorRole,
        isVisitor,
        visitorName,
        projectCode,
        visitorEmail,
      };
      onChange(data);
    }
  }, [
    expenseType,
    travelRequest,
    costCenter,
    operationCenter,
    project,
    onChange,
    purpose,
    description,
    visitorNo,
    mission,
    visitorRole,
    isVisitor,
    visitorName,
    projectCode,
    visitorEmail,
  ]);

  const handleManualRefresh = () => {
    setRetryCount(0);
    setSetupsReady(false);
    setPettyCashTypes([]);
    setLoadingPettyCash(true);

    fetchSetups(["dimensions"]);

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


  const newProfiles = {
    no: "NEW",
    firstName: "Add New Visitor",
    secondName: "",
    lastName: "",
  };

  const newProject = {
    value: "OTHER",
    label: "",
  };

  const newPurpose = {
    entryNo: 100,
    description	: "Other",
  };

  const updatedProjects = [newProject,...dimensionGroups["PROJECT"]];

  const allUserProfiles = [newProfiles,...userProfiles];

  const allPurposes = [...travelPurpose, newPurpose]

  // Check if data is loading
  const isDataLoading =
      loading ||
      loadingPettyCash ||
      !setupsReady ||
      !session?.user?.profile?.no ||
      !dimensions.length ||
      !pettyCashTypes.length;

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
            <div>
              Expense Types: {pettyCashTypes.length}{" "}
              {loadingPettyCash ? "⏳" : "✓"}
            </div>
            <div>
              Dimensions: {dimensions.length} {!setupsReady ? "⏳" : "✓"}
            </div>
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

  const compactInputStyles = {
    height: "32px",
    fontSize: "13px",
    borderRadius: "0.375rem",
    borderColor: "#ced4da",
    padding: "0.25rem 0.5rem",
    opacity: !isEditable ? 0.6 : 1,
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
                  if (selected?.value !== "TRAVEL") {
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
          {/* Cost Center */}
          <div className="col-sm-6">
            <label className="form-label">Cost Center</label>
            <Select
                options={dimensionGroups["DEPARTMENTS"] || []}
                value={costCenter}
                onChange={(selected) => {
                  setCostCenter(selected);
                }}
                placeholder="Select Cost Center"
                isSearchable
                isDisabled={!isEditable}
                styles={compactSelectStyles}
                noOptionsMessage={() => "No cost centers available"}
            />
          </div>
          {/* Project */}
          <div className="col-sm-6">
            <label className="form-label">Project</label>

            {projectCode || showOtherProjectInput ? (
                <input
                    type="text"
                    className="form-control"
                    style={compactInputStyles}
                    id="account-no"
                    value={projectCode}
                    onChange={(e) => setProjectCode(e.target.value)}
                    disabled={!isEditable}
                    placeholder="Enter Project"
                />
            ) : (
                <Select
                    value={updatedProjects?.find(
                        option => option === project
                    )}
                    onChange={(selectedOption) => {
                      if (selectedOption) {
                        if (selectedOption.value === "OTHER") {
                          setShowOtherProjectInput(true);
                        } else {
                          setShowOtherProjectInput(false);
                          setProject(selectedOption);
                          setProjectCode("");
                        }
                      } else {
                        // Handle clear/empty selection
                        setShowOtherProjectInput(false);
                        setProject(null);
                        setProjectCode("");
                      }
                    }}
                    getOptionLabel={(option) => `${option.value} ${option.label}`}
                    getOptionValue={(option) => option.value}
                    options={updatedProjects  || []}
                    styles={compactSelectStyles}
                    isSearchable
                    placeholder="Search and select project"
                    isClearable
                    isDisabled={!isEditable}
                />
            )
            }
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

        <div className="row">
          {/* Purpose */}
          <div className="col-sm-6">
            <label className="form-label">Purpose</label>

            {imprestTypes.some(type => type?.isTravel && type?.code === expenseType?.value) && !showPurposeInput ? (
                <select
                    id="travel-purpose"
                    className="form-select"
                    style={compactInputStyles}
                    value={purpose || ""}
                    onChange={(e) => {
                      if (e.target.value === "Other") {
                        setPurpose("")
                        setShowPurposeInput(true);
                      } else {
                        setShowPurposeInput(false);
                        setPurpose(e.target.value)
                      }
                    } }
                    disabled={!isEditable}
                    required
                >
                  <option value="">Select travel purpose</option>
                  {allPurposes.map((item) => (
                      <option key={item.entryNo} value={item.description}>
                        {item.description}
                      </option>
                  ))}
                </select>
            ) : (
                <input
                    type="text"
                    className="form-control"
                    id="purpose"
                    value={purpose || ""}
                    onChange={(e) => {
                      setPurpose(e.target.value);
                    }}
                    placeholder="Enter Purpose"
                    style={compactInputStyles}
                    disabled={!isEditable}
                />
            )}
          </div>
          {/* Description */}
          <div className="col-sm-6">
            <label className="form-label">Description</label>
            <input
                type="text"
                className="form-control"
                id="description"
                value={description || ""}
                onChange={(e) => {
                  setDescription(e.target.value);
                }}
                placeholder="Enter Description"
                style={compactInputStyles}
                disabled={!isEditable}
            />
          </div>

          <div className="col-md-3 mt-1">
            <label htmlFor="purpose" className="form-label">
              Visitor Request
            </label>
            <FormSwitch
                label=""
                id="isVisitor"
                value={isVisitor}
                onChange={(value) => {
                  setIsVisitor(value);
                  if (!value) {
                    setVisitorNo(null);
                    setVisitorName(null);
                  }
                }}
                disabled={!isEditable}
            />
          </div>
        </div>

        {isVisitor && (
          <div className="row">
            <div className={visitorNo || visitorName ? 'col-sm-6 mb-1' : 'col-sm-12 mb-1'}>
              <label className="form-label">Add New Visitor</label>
              { allUserProfiles.length === 0 ? (
                  <div className="form-text text-danger">
                    No recipients available.
                  </div>
              ) : (
                  <>
                    {visitorNo === 'NEW' || visitorName  ? (
                        <input
                            type="text"
                            id="visitor"
                            className="form-control"
                            style={compactInputStyles}
                            placeholder="Enter visitor Name"
                            value={visitorName}
                            onChange={(e) => {
                              setVisitorName(e.target.value);
                              setVisitorNo('');

                            }}
                            disabled={!isEditable}
                        />
                    ) : (
                        <Select
                            value={allUserProfiles.find(u => u.no === visitorNo) ? {
                              value: visitorNo,
                              label: `${userProfiles.find(u => u.no === visitorNo)?.firstName || ''} 
                   ${userProfiles.find(u => u.no === visitorNo)?.secondName || ''} 
                   ${userProfiles.find(u => u.no === visitorNo)?.lastName || ''}`
                            } : null}
                            onChange={(selected) => {
                              setVisitorNo(selected?.value || null);
                            }}
                            options={allUserProfiles.map(user => ({
                              value: user.no,
                              label: `${user.firstName} ${user.secondName} ${user.lastName}`
                            }))}
                            isSearchable
                            placeholder="Search and select recipient"
                            isDisabled={!isEditable}
                            styles={compactSelectStyles}
                        />
                    )}
                  </>


              )}
            </div>
            {(visitorNo || visitorName) && (
                <>
                  {/* Purpose */}
                  <div className="col-sm-6 mb-1">
                    <label className="form-label">Mission</label>
                    <input
                        type="text"
                        className="form-control"
                        id="mission"
                        value={mission || ""}
                        onChange={(e) => {
                          setMission(e.target.value);
                        }}
                        placeholder="Enter Mission"
                        style={compactInputStyles}
                        disabled={!isEditable}
                    />
                  </div>
                  {/* Visitor Role */}
                  <div className="col-sm-6 mb-1">
                    <label className="form-label">Role</label>
                    <input
                        type="text"
                        className="form-control"
                        id="mission"
                        value={visitorRole || ""}
                        onChange={(e) => {
                          setVisitorRole(e.target.value);
                        }}
                        placeholder="Enter Visitor Role"
                        style={compactInputStyles}
                        disabled={!isEditable}
                    />
                  </div>
                  {/* Visitor Email */}
                  <div className="col-sm-6 mb-1">
                    <label className="form-label">Visitor Email</label>
                    <input
                        type="email"
                        className="form-control"
                        id="visitorEmail"
                        value={visitorEmail || ""}
                        onChange={(e) => {
                          setVisitorEmail(e.target.value);
                        }}
                        placeholder="Enter Visitor Email"
                        style={compactInputStyles}
                        disabled={!isEditable}
                    />
                  </div>
                </>
            )}
          </div>
        )}


      </div>
  );
}