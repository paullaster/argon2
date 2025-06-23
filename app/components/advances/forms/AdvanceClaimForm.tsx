import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import { createResource, getResource, patchResource } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { AdvanceClaim } from "@/app/types/advanceClaim";
import ClaimLinesForm from "./Claim/ClaimLinesForm";
import "./Claim/AdvanceClaimForm.css";
import VerticalProgressCard from "./VerticalProgressCard";

export default function AdvanceClaimForm({
  refetch,
  existingClaim,
}: {
  refetch: () => void;
  existingClaim?: AdvanceClaim | null;
}) {
  const { data: session } = useSession();
  const [submitting, setSubmitting] = useState(false);
  const [description, setDescription] = useState("");
  const [currentStep, setCurrentStep] = useState(1);

  const [claimLines, setClaimLines] = useState<any[]>([]);
  const [linesLoading, setLinesLoading] = useState(false);
  const [claimHeader, setClaimHeader] = useState<AdvanceClaim | null>(
    existingClaim || null
  );

  const profile = session?.user?.profile;

  function decodeDocumentType(value: string): string {
    return value.replace(/_x0020_/g, " ");
  }

  useEffect(() => {
    if (existingClaim?.description) {
      setDescription(existingClaim.description);
      setCurrentStep(2);
    }
  }, [existingClaim]);

  const isEditable =
    !existingClaim || existingClaim.status?.toLowerCase() === "open";

  const isEditingExistingClaim =
    existingClaim && existingClaim.status?.toLowerCase() === "open";

  const claimData = useMemo(() => {
    if (!profile) return null;

    return {
      employeeNo: profile.no ?? "",
      employeeName: profile.fullName ?? "",
      shortcutDimension1Code: profile.shortcutDimension1Code ?? "",
      shortcutDimension2Code: profile.shortcutDimension2Code ?? "",
      shortcutDimension3Code: profile.shortcutDimension3Code ?? "",
      shortcutDimension4Code: profile.shortcutDimension4Code ?? "",
      description,
    };
  }, [profile, description]);

  useEffect(() => {
    const fetchLines = async () => {
      if (!existingClaim?.no) return;

      try {
        setLinesLoading(true);
        const res = await getResource("advanceClaimsLines", {
          params: {
            $filter: `documentNo eq '${existingClaim.no}'`,
          },
        });

        if (res.error) {
          throw new Error(res.error.message);
        }

        setClaimLines(res.value || []);
      } catch (err: any) {
        Swal.fire("Error", err.message, "error");
      } finally {
        setLinesLoading(false);
      }
    };

    if (existingClaim?.no && currentStep === 2) {
      fetchLines();
    }
  }, [existingClaim?.no, currentStep]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimData) return;

    setSubmitting(true);

    try {
      let res;

      if (
        isEditingExistingClaim &&
        claimHeader?.no &&
        claimHeader?.documentType
      ) {
        res = await patchResource("advanceClaims", {
          primaryKey: ["no", "documentType"],
          data: {
            no: claimHeader.no,
            documentType: decodeDocumentType(claimHeader.documentType),
            description,
          },
        });
      } else {
        res = await createResource("advanceClaims", { data: claimData });
      }

      if (res?.error) {
        return Swal.fire("Error", res.error.message, "error");
      }

      Swal.fire(
        "Success",
        isEditingExistingClaim
          ? "Advance claim updated successfully!"
          : "Advance claim submitted successfully!",
        "success"
      );
      refetch();
      setCurrentStep(2); // Move to Step 2
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const refetchClaimData = async () => {
    if (!claimHeader?.no) return;

    try {
      setLinesLoading(true);

      // 🔁 Refetch updated header
      const claimRes = await getResource("advanceClaims", {
        params: {
          $filter: `no eq '${claimHeader.no}'`,
        },
      });

      if (claimRes?.value?.[0]) {
        setClaimHeader(claimRes.value[0]); // ✅ Update local header
        refetch(); // ✅ Refresh parent table summary
      }

      // 🔁 Refetch claim lines
      const linesRes = await getResource("advanceClaimsLines", {
        params: {
          $filter: `documentNo eq '${claimHeader.no}'`,
        },
      });

      setClaimLines(linesRes?.value || []);
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setLinesLoading(false);
    }
  };

  return (
    <div className="row">
      <div className="col-md-8">
        <div className="modern-accordion-container">
          <div className="custom-accordion" id="claimAccordion">
            {/* Step 1: Cash Claim Header */}
            <div className="accordion-step">
              <h2 className="step-header" id="headingHeader">
                <button
                  className={`step-toggle-btn ${
                    currentStep !== 1 ? "collapsed" : "active"
                  }`}
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseHeader"
                  aria-expanded={currentStep === 1}
                  aria-controls="collapseHeader"
                >
                  <div className="step-main-content">
                    <span className="step-number">1</span>
                    <div className="step-title-section">
                      <div className="step-title">Cash Claim Header</div>
                      {claimHeader?.no && (
                        <div className="step-meta">
                          <span className="claim-badge claim-number-badge">
                            {claimHeader.no}
                          </span>
                          {claimHeader.totalAmount && (
                            <span className="claim-badge claim-amount-badge">
                              {claimHeader.currencyCode || ""}{" "}
                              {Number(claimHeader.totalAmount).toLocaleString(
                                undefined,
                                {
                                  minimumFractionDigits: 2,
                                  maximumFractionDigits: 2,
                                }
                              )}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  <svg
                    className="expand-icon"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
              </h2>
              <div
                id="collapseHeader"
                className={`step-contents-wrapper accordion-collapse collapse ${
                  currentStep === 1 ? "show" : ""
                }`}
                aria-labelledby="headingHeader"
                data-bs-parent="#claimAccordion"
              >
                <div className="step-contents">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                      <label className="form-label fw-medium">
                        Description
                      </label>
                      <input
                        className="form-control"
                        required
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Enter claim description"
                        disabled={!isEditable}
                        style={
                          !isEditable
                            ? {
                                backgroundColor: "#f1f1f1",
                                color: "#6b7280",
                                cursor: "not-allowed",
                              }
                            : {}
                        }
                      />
                    </div>

                    {isEditable && (
                      <button
                        className="btn btn-primary"
                        type="submit"
                        disabled={submitting}
                      >
                        {submitting
                          ? "Submitting..."
                          : isEditingExistingClaim
                          ? "Edit Advance Claim"
                          : "Submit Claim"}
                      </button>
                    )}
                  </form>
                </div>
              </div>
            </div>

            {/* Step 2: Claim Lines */}
            <div className="accordion-step">
              <h2 className="step-header" id="headingLines">
                <button
                  className={`step-toggle-btn ${
                    currentStep !== 2 ? "collapsed" : "active"
                  }`}
                  type="button"
                  data-bs-toggle="collapse"
                  data-bs-target="#collapseLines"
                  aria-expanded={currentStep === 2}
                  aria-controls="collapseLines"
                >
                  <div className="step-main-content">
                    <span className="step-number">2</span>
                    <div className="step-title-section">
                      <div className="step-title">Claim Lines</div>
                    </div>
                  </div>
                  <svg
                    className="expand-icon"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>
              </h2>
              <div
                id="collapseLines"
                className={`step-contents-wrapper accordion-collapse collapse ${
                  currentStep === 2 ? "show" : ""
                }`}
                aria-labelledby="headingLines"
                data-bs-parent="#claimAccordion"
              >
                <div className="step-contents">
                  {existingClaim?.no && currentStep === 2 ? (
                    <ClaimLinesForm
                      claimNo={claimHeader?.no || ""}
                      existingLines={claimLines}
                      loading={linesLoading}
                      refetchClaimData={refetchClaimData}
                      status={claimHeader?.status}
                    />
                  ) : (
                    <div className="empty-state">
                      <svg
                        className="empty-state-icon"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                      </svg>
                      <p className="empty-state-text">
                        Please submit the header first.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="col-md-4">
        <VerticalProgressCard />
      </div>
    </div>
  );
}
