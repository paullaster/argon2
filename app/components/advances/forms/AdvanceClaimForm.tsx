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
import "./Claim/AdvanceClaimForm.css";
import ApprovalProgressCard from "./ApprovalProgressCard";
import { useMySetups } from "@/app/context/SetupContext";
import ClaimFormActions from "./Claim/ClaimFormActions";
import ExpenseHeaderAccordion from "./Claim/ExpenseHeaderAccordion";
import ClaimLinesAccordion from "./Claim/ClaimLinesAccordion";
import ClaimAttachmentsAccordion from "./Claim/ClaimAttachmentsAccordion";
import PaymentOptionsAccordion from "./Claim/PaymentOptionsAccordion";
import { Loader2 } from "lucide-react";

export interface Option {
  label: string;
  value: string;
}

export default function AdvanceClaimForm({
  refetch,
  existingClaim,
  onSuccess,
}: {
  refetch: () => void;
  existingClaim?: AdvanceClaim | null;
  onSuccess?: () => void;
}) {
  const { data: session } = useSession();
  const profile = session?.user?.profile;
  const [submitting, setSubmitting] = useState(false);
  const [claimLines, setClaimLines] = useState<any[]>([]);
  const [linesLoading, setLinesLoading] = useState(false);
  const [attachmentsLoading, setAttachmentsLoading] = useState(false);
  const [initialDataLoading, setInitialDataLoading] = useState(false);
  const [claimHeader, setClaimHeader] = useState<AdvanceClaim | null>(
    existingClaim || null
  );

  const [currencyCode, setCurrencyCode] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("");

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
  const [temporaryLines, setTemporaryLines] = useState<any[]>([]);
  const [attachmentCount, setAttachmentCount] = useState(0);

  const [expenseHeaderData, setExpenseHeaderData] = useState<{
    expenseType: Option | null;
    travelRequest?: Option | null;
    costCenter: Option | null;
    operationCenter?: Option | null;
    project?: Option | null;
  }>({
    expenseType: null,
    travelRequest: null,
    costCenter: null,
    operationCenter: null,
    project: null,
  });

  const [phone, setPhone] = useState(
    profile?.phoneNo?.replace("+254", "") || ""
  );
  const [idNumber, setIdNumber] = useState(
    profile?.identificationDocumentNo || ""
  );

  function decodeDocumentType(value: string): string {
    return value.replace(/_x0020_/g, " ");
  }

  const filteredBranches = useMemo(
    () => bankBranches.filter((b: Record<string, any>) => b.mainBank === bank),
    [bankBranches, bank]
  );

  // Check if ClaimLines and PaymentOptions should be visible
  const shouldShowClaimLines = expenseHeaderData.expenseType !== null;
  const shouldShowPaymentOptions = expenseHeaderData.expenseType !== null;

  const uploadPendingAttachments = async (claimNo: string) => {
    if (!uploadedFiles || uploadedFiles.length === 0) return;

    for (const file of uploadedFiles) {
      if (file.pendingUpload) {
        const payload = {
          no: claimNo,
          fileName: file.name,
          attachment: file.base64,
        };
        try {
          await createResource("cashManagementAttachment", { data: payload });
          file.pendingUpload = false;
        } catch (err) {
          console.error(`Failed to upload ${file.name}`, err);
        }
      }
    }
  };

  const fetchAttachments = async (claimNo: string) => {
    if (!claimNo) return;

    try {
      setAttachmentsLoading(true);
      const res = await getResource("cashManagementAttachment", {
        params: { filters: { no: claimNo } },
      });

      if (!res?.error) {
        setUploadedFiles(
          (res.value || []).map((f: any) => ({
            ...f,
            id: f.id,
            name: f.fileName,
            uploadedAt: f.createdAt || new Date().toISOString(),
            type: f.attachmentMimeType || "application/octet-stream",
            base64: f.attachment,
          }))
        );
        setAttachmentCount(res.value?.length || 0);
      }
    } catch {
      console.error("Failed to fetch attachments");
    } finally {
      setAttachmentsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);

    try {
      const currentStatus = (claimHeader?.status || "").toLowerCase();

      // ⛔ Cancel approval early and exit
      if (currentStatus === "pending approval") {
        console.log("⛔ Cancelling approval...");

        const cancel = await codeUnit("cancelCashClaimApprovals", {
          data: { headerNo: claimHeader?.no },
        });

        if (cancel?.error || cancel?.success === false) {
          throw new Error(cancel?.error?.message || "Cancel failed");
        }

        await refetchClaimData();
        refetch();

        console.log("❎ Cancel approval response:", cancel);

        await Swal.fire(
          "Cancelled",
          "Approval request has been withdrawn",
          "success"
        );

        return;
      }
      const baseData = {
        employeeNo: profile.no ?? "",
        employeeName: profile.fullName ?? "",
        shortcutDimension1Code: expenseHeaderData.operationCenter?.value || "",
        shortcutDimension2Code: expenseHeaderData.costCenter?.value || "",
        shortcutDimension3Code: profile.shortcutDimension3Code ?? "",
        shortcutDimension4Code: expenseHeaderData.project?.value || "",
        currencyCode: currencyCode === "KES" ? "" : currencyCode,
        paymentMethod,
        cashType: expenseHeaderData.expenseType?.value || "",
        description: expenseHeaderData.travelRequest?.value || "",
      };

      const selectedType = selectedMethod?.type;
      console.log("📌 Payment Type:", selectedType);

      if (selectedType === "Mpesa") {
        Object.assign(baseData, {
          phoneNo: `+254${phone}`,
          idPassportNumber: idNumber,
        });
        console.log("📱 M-PESA Details:", {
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
        console.log("🏦 Bank Details:", {
          accountNo,
          bank,
          branch,
          chequeName,
          swiftCode,
        });
      }

      if (selectedType === "Cash") {
        Object.assign(baseData, {
          collectionDate,
          cashHours: cashHour,
        });
        console.log("💵 Cash Details:", {
          collectionDate,
          cashHour,
        });
      }

      let res;
      let claimNo = claimHeader?.no;

      if (isEditingExistingClaim && claimHeader?.documentType) {
        console.log("✏️ Updating existing claim:", claimHeader.no);
        res = await patchResource("advanceClaims", {
          primaryKey: ["no", "documentType"],
          data: {
            no: claimHeader.no,
            documentType: decodeDocumentType(claimHeader.documentType),
            ...baseData,
          },
        });
      } else {
        console.log("🆕 Creating new claim...");
        res = await createResource("advanceClaims", { data: baseData });
      }

      if (!res || res?.error || !res?.no) {
        throw new Error(
          res?.error?.message || "Failed to submit claim header."
        );
      }

      claimNo = res.no;
      setClaimHeader((prev) => ({ ...prev, ...res }));
      console.log("📄 Header submission response:", res);

      // 📎 Upload attachments
      await uploadPendingAttachments(claimNo);

      // 🧾 Submit claim lines
      if (temporaryLines.length > 0) {
        console.log(`📋 Submitting ${temporaryLines.length} claim lines...`);
        for (const line of temporaryLines) {
          const lineRes = await createResource("advanceClaimsLines", {
            data: {
              ...line,
              documentNo: claimNo,
            },
          });
          console.log("🧾 Line created:", lineRes);
        }
        setTemporaryLines([]);
      }

      // 🚀 Send for approval
      console.log("🚀 Sending claim for approval...");
      await new Promise((resolve) => setTimeout(resolve, 500));
      const approve = await codeUnit("cashClaimApprovals", {
        data: { headerNo: claimNo },
      });

      if (approve?.error || approve?.success === false) {
        throw new Error(approve?.error?.message || "Approval failed");
      }

      console.log("✅ Approval response:", approve);

      // 🔄 Refresh data after successful submission
      await refetchClaimData();
      refetch();

      await Swal.fire("Submitted", "Claim sent for approval", "success");

      // Close modal after successful submission
      onSuccess?.();
    } catch (err: any) {
      console.error("❌ Submission Error:", err);
      Swal.fire("Error", err.message, "error");
    } finally {
      setSubmitting(false);
      console.log("✅ Submission process complete.");
    }
  };

  useEffect(() => {
    fetchEmployeeBanks();
  }, [currencyCode, profile?.no]);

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

  const refetchClaimData = async () => {
    const claimNo = claimHeader?.no || existingClaim?.no;
    if (!claimNo) return;

    try {
      setLinesLoading(true);

      const [claimRes, linesRes] = await Promise.all([
        getResource("advanceClaims", {
          params: { $filter: `no eq '${claimNo}'` },
        }),
        getResource("advanceClaimsLines", {
          params: { $filter: `documentNo eq '${claimNo}'` },
        }),
      ]);

      if (claimRes?.value?.[0]) {
        setClaimHeader(claimRes.value[0]); // ✅ this will include fresh status, documentType, etc.
      }

      setClaimLines(linesRes?.value || []);
      await fetchAttachments(claimNo); // ✅ fetch and display fresh attachments
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setLinesLoading(false);
    }
  };

  // Load initial data for existing claims
  useEffect(() => {
    const loadInitialData = async () => {
      if (!existingClaim?.no) return;

      try {
        setInitialDataLoading(true);
        setLinesLoading(true);
        setAttachmentsLoading(true);

        // Load lines and attachments in parallel
        const [linesRes] = await Promise.all([
          getResource("advanceClaimsLines", {
            params: {
              $filter: `documentNo eq '${existingClaim.no}'`,
            },
          }),
          fetchAttachments(existingClaim.no),
        ]);

        if (linesRes.error) {
          throw new Error(linesRes.error.message);
        }

        setClaimLines(linesRes.value || []);
      } catch (err: any) {
        Swal.fire("Error", err.message, "error");
      } finally {
        setInitialDataLoading(false);
        setLinesLoading(false);
      }
    };

    loadInitialData();
  }, [existingClaim?.no]);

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

  const currentStatus = (
    claimHeader?.status ||
    existingClaim?.status ||
    ""
  ).toLowerCase();
  const isEditable = !currentStatus || currentStatus === "open";
  const isEditingExistingClaim =
    existingClaim && existingClaim.status?.toLowerCase() === "open";

  // Show initial loading for existing claims
  if (initialDataLoading && existingClaim) {
    return (
      <div
        className="d-flex justify-content-center align-items-center"
        style={{ minHeight: "400px" }}
      >
        <div className="text-center">
          <Loader2 size={32} className="mb-3 text-primary animate-spin" />
          <p className="text-muted">Loading claim data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="row">
      <div className="col-md-8">
        <div className="pt-4 bg-white">
          <div className="card shadow-sm">
            <div className="card-body">
              <div>
                <div className="row">
                  <div style={{ marginTop: "-3rem" }}>
                    <ClaimAttachmentsAccordion
                      claimNo={claimHeader?.no || existingClaim?.no || ""}
                      status={claimHeader?.status || ""}
                      canEdit={isEditable}
                      uploadedFiles={uploadedFiles}
                      setUploadedFiles={setUploadedFiles}
                      onAttachmentCountChange={(count) =>
                        setAttachmentCount(count)
                      }
                      loading={attachmentsLoading}
                    />

                    <>
                      <ExpenseHeaderAccordion
                        isEditable={isEditable}
                        onChange={setExpenseHeaderData}
                        loading={initialDataLoading}
                        existingClaim={claimHeader || existingClaim}
                      />

                      {/* Only show ClaimLines if expenseType is selected */}
                      {shouldShowClaimLines && (
                        <ClaimLinesAccordion
                          claimNo={claimHeader?.no || existingClaim?.no || ""}
                          existingLines={
                            claimHeader?.no || existingClaim?.no
                              ? claimLines
                              : temporaryLines
                          }
                          loading={linesLoading}
                          refetchClaimData={refetchClaimData}
                          status={claimHeader?.status || existingClaim?.status}
                          saveTemporaryLine={(line) =>
                            setTemporaryLines((prev) => [...prev, line])
                          }
                          attachmentCount={attachmentCount}
                          expenseType={expenseHeaderData.expenseType}
                        />
                      )}

                      {/* Only show PaymentOptions if expenseType is selected */}
                      {shouldShowPaymentOptions && (
                        <PaymentOptionsAccordion
                          currencyCode={currencyCode}
                          setCurrencyCode={setCurrencyCode}
                          paymentMethod={paymentMethod}
                          setPaymentMethod={setPaymentMethod}
                          currencies={currencies}
                          paymentMethods={paymentMethods}
                          selectedMethod={selectedMethod}
                          isEditable={isEditable}
                          phone={phone}
                          setPhone={setPhone}
                          idNumber={idNumber}
                          setIdNumber={setIdNumber}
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
                          banks={banks}
                          filteredBranches={filteredBranches}
                          collectionDate={collectionDate}
                          setCollectionDate={setCollectionDate}
                          cashHour={cashHour}
                          setCashHour={setCashHour}
                          cashHourOptions={cashHourOptions}
                          loading={initialDataLoading}
                        />
                      )}

                      <ClaimFormActions
                        isEditable={isEditable}
                        submitting={submitting}
                        handleSubmit={handleSubmit}
                        isApprovalPending={currentStatus === "pending approval"}
                      />
                    </>
                  </div>
                </div>
              </div>
            </div>
          </div>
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
