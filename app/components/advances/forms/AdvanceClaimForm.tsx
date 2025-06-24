import { useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import {
  createResource,
  getResource,
  patchResource,
  codeUnit,
} from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { AdvanceClaim } from "@/app/types/advanceClaim";
import ClaimLinesForm from "./Claim/ClaimLinesForm";
import "./Claim/AdvanceClaimForm.css";
import ApprovalProgressCard from "./ApprovalProgressCard";
import {
  FileText,
  List,
  Check,
  ArrowRight,
  ArrowLeft,
  Edit,
  Send,
  X,
  AlertTriangle,
  CheckCircle,
  Loader,
} from "lucide-react";
import { useMySetups } from "@/app/context/SetupContext";
import MpesaDetails from "./components/MpesaDetails";
import BankDetails from "./components/BankDetails";
import CashDetails from "./components/CashDetails";
import ClaimAttachmentsUpload from "./components/ClaimAttachmentsUpload";

export default function AdvanceClaimForm({
  refetch,
  existingClaim,
}: {
  refetch: () => void;
  existingClaim?: AdvanceClaim | null;
}) {
  const { data: session } = useSession();
  const profile = session?.user?.profile;
  const [submitting, setSubmitting] = useState(false);
  const [description, setDescription] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [statusActionLoading, setStatusActionLoading] = useState(false);
  const [claimLines, setClaimLines] = useState<any[]>([]);
  const [linesLoading, setLinesLoading] = useState(false);
  const [claimHeader, setClaimHeader] = useState<AdvanceClaim | null>(
    existingClaim || null
  );

  const [currencyCode, setCurrencyCode] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);

  const {
    paymentMethods,
    currencies,
    banks,
    bankBranches,
    cashHours: cashHourOptions,
    fetchSetups,
  } = useMySetups();

  const [accountNo, setAccountNo] = useState("");
  const [bank, setBank] = useState("");
  const [branch, setBranch] = useState("");
  const [chequeName, setChequeName] = useState("");
  const [swiftCode, setSwiftCode] = useState("");
  const [collectionDate, setCollectionDate] = useState("");
  const [cashHour, setCashHour] = useState("");
  const selectedMethod = paymentMethods.find((pm) => pm.code === paymentMethod);
  const [filteredEmployeeBanks, setFilteredEmployeeBanks] = useState<any[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);

  useEffect(() => {
    fetchSetups([
      "currencies",
      { paymentMethods: { filters: { isAdvance: true } } },
      "banks",
      "bankBranches",
      "cashHours",
      {
        employeeBanks: {
          filters: {
            employee: profile?.no,
            currency: currencyCode === "KES" ? "" : currencyCode,
          },
        },
      },
    ]);
  }, [fetchSetups, profile?.no, currencyCode]);

  const [phone, setPhone] = useState(
    profile?.phoneNo?.replace("+254", "") || ""
  );
  const [idNumber, setIdNumber] = useState(
    profile?.identificationDocumentNo || ""
  );

  function decodeDocumentType(value: string): string {
    return value.replace(/_x0020_/g, " ");
  }

  useEffect(() => {
    if (existingClaim?.description) {
      setDescription(existingClaim.description);
      setCurrentStep(2);
    }
  }, [existingClaim]);
  useEffect(() => {
    const isKES = currencyCode === "KES";
    const allowCash =
      currencyCode === "KES" || currencyCode === "EUR" || currencyCode === "";

    const validMethods = paymentMethods.filter((pm) => {
      if (pm.type === "Mpesa" && !isKES) return false;
      if (pm.type === "Cash" && !allowCash) return false;
      return true;
    });

    const isCurrentMethodValid = validMethods.some(
      (pm) => pm.code === paymentMethod
    );

    if (!isCurrentMethodValid) {
      setPaymentMethod(validMethods[0]?.code || "");
    }
  }, [currencyCode, paymentMethods]);

  useEffect(() => {
    const selected = paymentMethods.find((pm) => pm.code === paymentMethod);
    const isKES = currencyCode === "KES";

    if (!isKES && selected?.type === "Mpesa") {
      const fallback = paymentMethods.find((pm) => pm.type !== "Mpesa");
      if (fallback) {
        console.log(
          "⚠️ Resetting payment method from MPESA to:",
          fallback.code
        );
        setPaymentMethod(fallback.code);
      }
    }
  }, [currencyCode, paymentMethod, paymentMethods]);

  useEffect(() => {
    if (existingClaim) {
      setCurrencyCode(existingClaim.currencyCode || "KES");
      setPaymentMethod(existingClaim.paymentMethod || "");
    } else if (currencyCode === null && paymentMethod === null) {
      setCurrencyCode("KES");
      const defaultPayment = paymentMethods.find((pm) => pm.type === "Mpesa");
      setPaymentMethod(defaultPayment?.code || "");
    }
  }, [existingClaim, paymentMethods]);

  const currentStatus = (
    claimHeader?.status ||
    existingClaim?.status ||
    ""
  ).toLowerCase();
  const isEditable = !currentStatus || currentStatus === "open";

  const hasUploadedFiles = uploadedFiles.length > 0;
  const canEditAttachments = currentStatus === "open" || !currentStatus;
  const shouldShowAttachments = canEditAttachments || hasUploadedFiles;

  const isEditingExistingClaim =
    existingClaim && existingClaim.status?.toLowerCase() === "open";

  const showSubmitForApproval =
    currentStatus === "open" && (claimHeader?.no || existingClaim?.no);
  const showCancelApproval = currentStatus === "pending approval";

  useEffect(() => {
    const isBankPayment = selectedMethod?.type?.toLowerCase().includes("bank");

    if (!isBankPayment) return;

    const currencyFilter = currencyCode === "KES" ? "" : currencyCode;

    const matchingBank = filteredEmployeeBanks.find(
      (b: any) => (b.currency || "") === currencyFilter
    );

    if (matchingBank) {
      setAccountNo(matchingBank.accountNo ?? "");
      setBank(matchingBank.bankCode ?? "");
      setBranch(matchingBank.bankBranch ?? "");
      setChequeName(matchingBank.name ?? "");
      setSwiftCode(matchingBank.swiftCode ?? "");
    } else {
      setAccountNo("");
      setBank("");
      setBranch("");
      setChequeName("");
      setSwiftCode("");
    }
  }, [filteredEmployeeBanks, currencyCode, selectedMethod]);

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

  const filteredBranches = useMemo(
    () => bankBranches.filter((b: Record<string, any>) => b.mainBank === bank),
    [bankBranches, bank]
  );

  useEffect(() => {
    const isKES = currencyCode === "KES";
    const allowCash =
      currencyCode === "KES" || currencyCode === "EUR" || currencyCode === "";

    const validMethods = paymentMethods.filter((pm) => {
      if (pm.type === "Mpesa" && !isKES) return false;
      if (pm.type === "Cash" && !allowCash) return false;
      return true;
    });

    const stillValid = validMethods.some((pm) => pm.code === paymentMethod);

    console.log("🔄 Currency changed:", currencyCode);
    console.log(
      "🔍 Valid methods:",
      validMethods.map((m) => m.code)
    );
    console.log("✅ Still valid:", stillValid);

    if (!stillValid) {
      setPaymentMethod(validMethods[0]?.code || "");
      console.log("⚠️ Reset payment method to:", validMethods[0]?.code || "");
    }
  }, [currencyCode, paymentMethods]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setSubmitting(true);

    try {
      const baseData = {
        employeeNo: profile.no ?? "",
        employeeName: profile.fullName ?? "",
        shortcutDimension1Code: profile.shortcutDimension1Code ?? "",
        shortcutDimension2Code: profile.shortcutDimension2Code ?? "",
        shortcutDimension3Code: profile.shortcutDimension3Code ?? "",
        shortcutDimension4Code: profile.shortcutDimension4Code ?? "",
        description,
        currencyCode: currencyCode === "KES" ? "" : currencyCode,
        paymentMethod,
      };

      const selectedType = selectedMethod?.type;

      if (selectedType === "Mpesa") {
        Object.assign(baseData, {
          phoneNo: `+254${phone}`,
          idPassportNumber: idNumber,
        });
      }

      if (selectedType?.includes("Bank")) {
        Object.assign(baseData, {
          collectingAccountNo: accountNo,
          bankCode: bank,
          bankBranchCode: branch,
          bankName: banks.find((b: any) => b.no === bank)?.name || "",
          bankBranchName:
            bankBranches.find((b: any) => b.branchNo === branch)?.name || "",
          collectingAccountName: chequeName,
          swiftCode,
        });
      }

      if (selectedType === "Cash") {
        Object.assign(baseData, {
          collectionDate,
          cashHours: cashHour,
        });
      }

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
            ...baseData,
          },
        });
      } else {
        res = await createResource("advanceClaims", { data: baseData });

        if (res?.no) {
          setClaimHeader(res);
          await refetchClaimData();
          setCurrentStep(2);
        }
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
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const fetchEmployeeBanks = async () => {
    if (!profile?.no) return;

    const currency = currencyCode === "KES" ? "" : currencyCode;

    const res = await getResource("employeeBanks", {
      params: {
        $filter: `employee eq '${profile.no}' and currency eq '${currency}'`,
      },
    });

    if (!res.error) {
      setFilteredEmployeeBanks(res.value || []);
    }
  };

  useEffect(() => {
    fetchEmployeeBanks();
  }, [currencyCode, profile?.no]);

  const handleSubmitForApproval = async () => {
    const confirm = await Swal.fire({
      title: "Submit for Approval?",
      text: "This will send your claim for approval. You won't be able to edit it afterward.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Submit",
      cancelButtonText: "Cancel",
    });

    if (!confirm.isConfirmed) return;

    const claimNo = claimHeader?.no || existingClaim?.no;
    if (!claimNo) return;

    setStatusActionLoading(true);

    try {
      const res = await codeUnit("cashClaimApprovals", {
        data: {
          headerNo: claimNo,
        },
      });

      if (res.error || res.success === false) {
        throw new Error(
          res?.error?.message || "Failed to submit for approval."
        );
      }

      Swal.fire(
        "Submitted!",
        "Your claim has been submitted for approval.",
        "success"
      );
      await refetchClaimData();
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setStatusActionLoading(false);
    }
  };

  const handleCancelApproval = async () => {
    const confirm = await Swal.fire({
      title: "Cancel Approval Request?",
      text: "This will return your claim to draft status so you can edit it again.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Cancel Request",
      cancelButtonText: "Keep in Approval",
    });

    if (!confirm.isConfirmed) return;

    const claimNo = claimHeader?.no || existingClaim?.no;
    if (!claimNo) return;

    setStatusActionLoading(true);

    try {
      const res = await codeUnit("cancelCashClaimApprovals", {
        data: {
          headerNo: claimNo,
        },
      });

      if (res.error || res.success === false) {
        throw new Error(res?.error?.message || "Failed to cancel approval.");
      }

      Swal.fire(
        "Cancelled!",
        "Your claim has been returned to draft status.",
        "success"
      );
      await refetchClaimData();
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setStatusActionLoading(false);
    }
  };

  const refetchClaimData = async () => {
    if (!claimHeader?.no) return;

    try {
      setLinesLoading(true);
      const claimRes = await getResource("advanceClaims", {
        params: {
          $filter: `no eq '${claimHeader.no}'`,
        },
      });

      if (claimRes?.value?.[0]) {
        setClaimHeader(claimRes.value[0]);
        refetch();
      }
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

  const handleStepClick = (step: number) => {
    if (step === 2 && !claimHeader?.no && !existingClaim?.no) {
      return;
    }
    setCurrentStep(step);
  };

  if (currencyCode === null || paymentMethod === null) {
    return (
      <div className="d-flex justify-content-center align-items-center py-5">
        <Loader className="me-2 animate-spin" />
        <span>Loading advance claims form...</span>
      </div>
    );
  }

  return (
    <div className="row">
      <div className="col-md-8">
        {/* Progress Steps Header */}
        <div className="card shadow-sm mb-4">
          <div className="card-header bg-white border-bottom-0">
            <div className="d-flex align-items-center justify-content-between">
              <h5 className="mb-0 fw-semibold text-danger">
                {isEditingExistingClaim
                  ? "Advance Claim"
                  : "Create Advance Claim"}
              </h5>
              <div className="d-flex align-items-center gap-3">
                <div
                  className="d-flex align-items-center gap-2 cursor-pointer"
                  onClick={() => handleStepClick(1)}
                  style={{ cursor: "pointer" }}
                >
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center ${
                      claimHeader?.no || existingClaim?.no
                        ? "bg-danger text-white"
                        : currentStep >= 1
                        ? "bg-danger text-white"
                        : "bg-light text-muted"
                    }`}
                    style={{
                      width: "28px",
                      height: "28px",
                      fontSize: "10px",
                      fontWeight: "600",
                    }}
                  >
                    {claimHeader?.no || existingClaim?.no ? "✓" : "1"}
                  </div>
                  <span
                    className={`fw-medium ${
                      currentStep >= 1 ? "text-danger" : "text-muted"
                    }`}
                  >
                    Claim Header
                  </span>
                  {(claimHeader || existingClaim) && (
                    <div className="small text-muted">
                      ({claimHeader?.no || existingClaim?.no}
                      {(claimHeader?.totalAmount ||
                        existingClaim?.totalAmount) && (
                        <span>
                          {" "}
                          •{" "}
                          {claimHeader?.currencyCode ||
                            existingClaim?.currencyCode}{" "}
                          {Number(
                            claimHeader?.totalAmount ||
                              existingClaim?.totalAmount ||
                              0
                          ).toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      )}
                      )
                    </div>
                  )}
                </div>
                <div
                  className={`border-top ${
                    claimHeader?.no || existingClaim?.no
                      ? "border-danger"
                      : "border-light"
                  }`}
                  style={{ width: "40px", height: "2px" }}
                ></div>
                <div
                  className={`d-flex align-items-center gap-2 ${
                    !(claimHeader?.no || existingClaim?.no)
                      ? ""
                      : "cursor-pointer"
                  }`}
                  onClick={() => handleStepClick(2)}
                  style={{
                    cursor: !(claimHeader?.no || existingClaim?.no)
                      ? "not-allowed"
                      : "pointer",
                    opacity: !(claimHeader?.no || existingClaim?.no) ? 0.6 : 1,
                  }}
                >
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center ${
                      currentStep >= 2 && (claimHeader?.no || existingClaim?.no)
                        ? "bg-danger text-white"
                        : "bg-light text-muted"
                    }`}
                    style={{
                      width: "30px",
                      height: "30px",
                      fontSize: "12px",
                      fontWeight: "600",
                    }}
                  >
                    2
                  </div>
                  <span
                    className={`fw-medium ${
                      currentStep >= 2 && (claimHeader?.no || existingClaim?.no)
                        ? "text-primary"
                        : "text-muted"
                    }`}
                  >
                    Line Items
                  </span>
                  <div className="small text-muted">
                    (
                    {claimHeader?.no || existingClaim?.no
                      ? `${claimLines.length} items`
                      : "Complete header first"}
                    )
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div>
          {currentStep === 1 && (
            <div className="card shadow-sm">
              <div className="card-header bg-danger text-white">
                <h5 className="mb-0">
                  <FileText size={20} className="me-2" />
                  Claim Header Information
                </h5>
              </div>
              <div className="card-body">
                {(claimHeader?.no || existingClaim?.no) && (
                  <div
                    className="alert alert-success d-flex align-items-center mb-4"
                    role="alert"
                  >
                    <CheckCircle size={20} className="me-2" />
                    <div>
                      <strong>
                        Header {isEditingExistingClaim ? "loaded" : "submitted"}{" "}
                        successfully!
                      </strong>
                      <div className="small">
                        Claim Number: {claimHeader?.no || existingClaim?.no}
                      </div>
                    </div>
                    <button
                      className="btn btn-success btn-sm ms-auto"
                      onClick={() => setCurrentStep(2)}
                    >
                      Continue to Line Items{" "}
                      <ArrowRight size={16} className="ms-1" />
                    </button>
                  </div>
                )}

                <div>
                  <div className="row">
                    <div className="row mb-4">
                      <div className="col-md-6">
                        <label className="form-label fw-medium">
                          Currency Code *
                        </label>
                        <select
                          className="form-select"
                          value={currencyCode}
                          onChange={(e) => setCurrencyCode(e.target.value)}
                          disabled={!isEditable}
                          required
                        >
                          <option value="">-- Select Currency --</option>
                          <option value="KES">Kenyan Shilling</option>
                          {currencies
                            .filter(
                              (c: any) =>
                                !c.isGlobalCurrency && c.code !== "KES"
                            )
                            .map((c: any) => (
                              <option key={c.code} value={c.code}>
                                {c.description}
                              </option>
                            ))}
                        </select>
                      </div>
                      <div className="col-md-6">
                        <label className="form-label fw-medium">
                          Payment Method *
                        </label>
                        <select
                          className="form-select"
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                          disabled={!isEditable}
                          required
                        >
                          <option value="">-- Select Payment Method --</option>
                          {paymentMethods
                            .filter((pm: any) => {
                              const isKES = currencyCode === "KES";
                              const allowCash =
                                currencyCode === "KES" ||
                                currencyCode === "EUR" ||
                                currencyCode === "";
                              if (pm.type === "Mpesa" && !isKES) return false;
                              if (pm.type === "Cash" && !allowCash)
                                return false;
                              return true;
                            })
                            .map((pm: any) => (
                              <option key={pm.code} value={pm.code}>
                                {pm.description}
                              </option>
                            ))}
                        </select>
                      </div>
                    </div>

                    {selectedMethod?.type === "Mpesa" && (
                      <MpesaDetails
                        phone={phone}
                        setPhone={setPhone}
                        idNumber={idNumber}
                        setIdNumber={setIdNumber}
                        isViewMode={!isEditable}
                      />
                    )}

                    {selectedMethod?.type?.includes("Bank") && (
                      <BankDetails
                        accountNo={accountNo}
                        setAccountNo={setAccountNo}
                        bank={bank}
                        setBank={setBank}
                        branch={branch}
                        setBranch={setBranch}
                        chequeName={chequeName}
                        setChequeName={setChequeName}
                        swiftCode={swiftCode}
                        setSwiftCode={setSwiftCode}
                        paymentMethod={paymentMethod}
                        banks={banks}
                        filteredBranches={filteredBranches}
                        isViewMode={!isEditable}
                      />
                    )}

                    {selectedMethod?.type === "Cash" && (
                      <CashDetails
                        collectionDate={collectionDate}
                        setCollectionDate={setCollectionDate}
                        cashHour={cashHour}
                        setCashHour={setCashHour}
                        cashHourOptions={cashHourOptions}
                        isViewMode={!isEditable}
                        status={claimHeader?.status || existingClaim?.status}
                      />
                    )}

                    <div className="col-12">
                      <div className="mb-4">
                        <label className="form-label fw-medium">
                          <Edit size={16} className="me-1" />
                          Description *
                        </label>
                        <textarea
                          className="form-control"
                          rows={3}
                          required
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          placeholder="Enter a detailed description of your claim..."
                          disabled={!isEditable}
                          style={
                            !isEditable
                              ? {
                                  backgroundColor: "#f8f9fa",
                                  color: "#6c757d",
                                  cursor: "not-allowed",
                                }
                              : {}
                          }
                        />
                        <div className="form-text">
                          Provide a clear description that explains the purpose
                          of this claim.
                        </div>
                      </div>
                    </div>

                    {(claimHeader?.no || existingClaim?.no) &&
                      shouldShowAttachments && (
                        <div className="mb-4">
                          <label className="form-label fw-medium d-flex justify-content-between">
                            Attachments
                            {!canEditAttachments && !hasUploadedFiles && (
                              <span className="text-muted small">
                                No attachments uploaded
                              </span>
                            )}
                          </label>
                          <ClaimAttachmentsUpload
                            claimNo={claimHeader?.no || existingClaim?.no}
                            status={
                              claimHeader?.status || existingClaim?.status || ""
                            }
                            canEdit={canEditAttachments}
                            uploadedFiles={uploadedFiles}
                            setUploadedFiles={setUploadedFiles}
                          />
                        </div>
                      )}
                  </div>

                  {isEditable && (
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-primary px-4"
                        onClick={handleSubmit}
                        disabled={submitting || !description.trim()}
                      >
                        {submitting ? (
                          <>
                            <Loader size={16} className="me-2 animate-spin" />
                            Submitting...
                          </>
                        ) : (
                          <>
                            <Check size={16} className="me-2" />
                            {isEditingExistingClaim
                              ? "Update Header"
                              : "Submit Header"}
                          </>
                        )}
                      </button>
                      {(claimHeader?.no || existingClaim?.no) && (
                        <button
                          type="button"
                          className="btn btn-outline-primary"
                          onClick={() => setCurrentStep(2)}
                        >
                          Continue to Line Items{" "}
                          <ArrowRight size={16} className="ms-1" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
          {currentStep === 2 && (
            <div className="card shadow-sm">
              <div className="card-header bg-danger text-white">
                <h5 className="mb-0">
                  <List size={20} className="me-2" />
                  Claim Line Items
                </h5>
              </div>
              <div className="card-body">
                {(existingClaim?.no || claimHeader?.no) && currentStep === 2 ? (
                  <ClaimLinesForm
                    claimNo={claimHeader?.no || existingClaim?.no || ""}
                    existingLines={claimLines}
                    loading={linesLoading}
                    refetchClaimData={refetchClaimData}
                    status={claimHeader?.status || existingClaim?.status}
                  />
                ) : (
                  <div className="text-center py-5">
                    <div className="mb-4">
                      <AlertTriangle size={48} className="text-warning" />
                    </div>
                    <h5 className="text-muted">Header Required</h5>
                    <p className="text-muted mb-4">
                      Please complete and submit the claim header before adding
                      line items.
                    </p>
                    <button
                      className="btn btn-primary"
                      onClick={() => setCurrentStep(1)}
                    >
                      <ArrowLeft size={16} className="me-2" />
                      Go Back to Header
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
        {(showSubmitForApproval || showCancelApproval) && (
          <div className="card shadow-sm mb-4">
            <div className="card-body py-3">
              <div className="d-flex align-items-center justify-content-between">
                <div>
                  <h6 className="mb-1 text-muted">Status Actions</h6>
                  <small className="text-muted">
                    Current Status:{" "}
                    <span className="fw-medium text-capitalize">
                      {currentStatus}
                    </span>
                  </small>
                </div>
                <div className="d-flex gap-2">
                  {showSubmitForApproval && (
                    <button
                      className="btn btn-danger"
                      onClick={handleSubmitForApproval}
                      disabled={statusActionLoading}
                    >
                      {statusActionLoading ? (
                        <Loader size={16} className="me-2 animate-spin" />
                      ) : (
                        <Send size={16} className="me-2" />
                      )}
                      Submit for Approval
                    </button>
                  )}
                  {showCancelApproval && (
                    <button
                      className="btn btn-outline-danger"
                      onClick={handleCancelApproval}
                      disabled={statusActionLoading}
                    >
                      {statusActionLoading ? (
                        <Loader size={16} className="me-2 animate-spin" />
                      ) : (
                        <X size={16} className="me-2" />
                      )}
                      Cancel Approval Request
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
        <div className="d-flex justify-content-between mt-4 pt-3 border-top">
          <button
            className={`btn btn-outline-secondary ${
              currentStep === 1 ? "invisible" : ""
            }`}
            onClick={() => setCurrentStep(currentStep - 1)}
            disabled={currentStep === 1}
          >
            <ArrowLeft size={16} className="me-2" />
            Previous
          </button>
          <div className="text-muted small">Step {currentStep} of 2</div>
          <button
            className={`btn btn-primary ${
              currentStep === 2 || !(claimHeader?.no || existingClaim?.no)
                ? "invisible"
                : ""
            }`}
            onClick={() => setCurrentStep(2)}
            disabled={!(claimHeader?.no || existingClaim?.no)}
          >
            Next
            <ArrowRight size={16} className="ms-2" />
          </button>
        </div>
      </div>

      <div className="col-md-4">
        <ApprovalProgressCard
          documentNo={claimHeader?.no || null}
          applicationDate={claimHeader?.applicationDate}
          title="Advance Claim Approval"
          key={claimHeader?.no + claimHeader?.status}
        />
      </div>
    </div>
  );
}
