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
  const [attachmentsLoaded, setAttachmentsLoaded] = useState(false);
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
    employeeBanks,
    fetchSetups,
  } = useMySetups();

  const [accountNo, setAccountNo] = useState("");
  const [bank, setBank] = useState("");
  const [branch, setBranch] = useState("");
  const [chequeName, setChequeName] = useState("");
  const [swiftCode, setSwiftCode] = useState("");
  const [collectionDate, setCollectionDate] = useState("");
  const [cashHour, setCashHour] = useState("");
  const [isBankPrefilled, setIsBankPrefilled] = useState(false);
  const [isEmployeeBanksLoading, setIsEmployeeBanksLoading] = useState(false);

  const selectedMethod = paymentMethods.find((pm) => pm.code === paymentMethod);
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

  // Filter currencies to exclude EURO PAY (same as salary advance form)
  const displayedCurrencies = useMemo(() => {
    return [
      { code: "KES", description: "Kenyan Shilling" },
      ...currencies.filter(
        (c: Record<string, any>) => c.code !== "KES" && c.code !== "EURO PAY"
      ),
    ];
  }, [currencies]);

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

  // Optimized attachment fetching - only get metadata first
  const fetchAttachmentMetadata = async (claimNo: string) => {
    if (!claimNo) return { count: 0, files: [] };

    try {
      const res = await getResource("cashManagementAttachment", {
        params: {
          filters: { no: claimNo },
          $select:
            "id,fileName,createdAt,attachmentMimeType,tableID,no,documentType,lineNo",
        },
      });

      if (!res?.error) {
        const files = (res.value || []).map((f: any) => ({
          ...f,
          id: f.id,
          name: f.fileName,
          uploadedAt: f.createdAt || new Date().toISOString(),
          type: f.attachmentMimeType || "application/octet-stream",
          base64: null,
          metadataOnly: true,
        }));

        return { count: files.length, files };
      }
    } catch (error) {
      console.error("Failed to fetch attachment metadata:", error);
    }

    return { count: 0, files: [] };
  };

  // Full attachment fetching (with base64) - called lazily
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
            metadataOnly: false,
          }))
        );
        setAttachmentCount(res.value?.length || 0);
        setAttachmentsLoaded(true);
      }
    } catch (error) {
      console.error("Failed to fetch attachments:", error);
    } finally {
      setAttachmentsLoading(false);
    }
  };

  // Lazy load attachments when the accordion is first opened
  const handleAttachmentsAccordionOpen = () => {
    const claimNo = claimHeader?.no || existingClaim?.no;
    if (claimNo && !attachmentsLoaded && !attachmentsLoading) {
      fetchAttachments(claimNo);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);

    try {
      const currentStatus = (claimHeader?.status || "").toLowerCase();

      // Cancel approval if already sent
      if (currentStatus === "pending approval") {
        const cancel = await codeUnit("cancelCashClaimApprovals", {
          data: { headerNo: claimHeader?.no },
        });

        if (cancel?.error || cancel?.success === false) {
          throw new Error(cancel?.error?.message || "Cancel failed");
        }

        await refetchClaimData();
        refetch();
        await Swal.fire(
          "Cancelled",
          "Approval request has been withdrawn",
          "success"
        );
        return;
      }

      // Prevent submitting if no lines exist
      const hasLines =
        (claimHeader?.no && claimLines.length > 0) ||
        (!claimHeader?.no && temporaryLines.length > 0);

      if (!hasLines) {
        Swal.fire(
          "Missing Data",
          "Add at least one expense category before submitting.",
          "warning"
        );
        setSubmitting(false);
        return;
      }

      // Construct header payload
      const baseData: any = {
        employeeNo: profile.no ?? "",
        employeeName: profile.fullName ?? "",
        shortcutDimension1Code: expenseHeaderData.operationCenter?.value || "",
        shortcutDimension2Code: expenseHeaderData.costCenter?.value || "",
        shortcutDimension3Code: profile.shortcutDimension3Code ?? "",
        shortcutDimension4Code: expenseHeaderData.project?.value || "",
        currencyCode: currencyCode === "KES" ? "" : currencyCode,
        paymentMethod,
        cashType: expenseHeaderData.expenseType?.value || "",
        relatedDocNo: expenseHeaderData.travelRequest?.value || "",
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

      // Submit or update claim header
      let res;
      let claimNo = claimHeader?.no;

      if (isEditingExistingClaim && claimHeader?.documentType) {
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
      }

      if (!res || res?.error || !res?.no) {
        throw new Error(
          res?.error?.message || "Failed to submit claim header."
        );
      }

      claimNo = res.no;
      setClaimHeader((prev) => ({ ...prev, ...res }));

      // Upload attachments
      await uploadPendingAttachments(claimNo);

      // Save temporary lines if any
      if (temporaryLines.length > 0) {
        console.log("🔄 Saving temporary lines...", temporaryLines);
        for (const line of temporaryLines) {
          try {
            const lineData = {
              documentNo: claimNo,
              expenseCode: line.expenseCode,
              amount: line.amount,
              expenseDate: line.expenseDate,
            };

            const lineRes = await createResource("advanceClaimsLines", {
              data: lineData,
            });

            if (lineRes?.error) {
              console.error("❌ Failed to save line:", lineRes.error);
              throw new Error(
                lineRes.error.message || "Failed to save expense line"
              );
            }

            console.log("✅ Saved line:", lineRes);
          } catch (lineError: any) {
            console.error("❌ Error saving line:", lineError);
            throw new Error(
              `Failed to save expense line: ${lineError.message}`
            );
          }
        }

        setTemporaryLines([]);
        console.log("✅ All temporary lines saved successfully");
      }

      // Submit for approval
      await new Promise((resolve) => setTimeout(resolve, 500));

      const approve = await codeUnit("cashClaimApprovals", {
        data: { headerNo: claimNo },
      });

      if (approve?.error || approve?.success === false) {
        throw new Error(approve?.error?.message || "Approval failed");
      }

      await refetchClaimData();
      refetch();

      await Swal.fire("Submitted", "Claim sent for approval", "success");
      onSuccess?.();
    } catch (err: any) {
      console.error("❌ Submission Error:", err);
      Swal.fire("Error", err.message, "error");
    } finally {
      setSubmitting(false);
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
        setClaimHeader(claimRes.value[0]);
      }

      setClaimLines(linesRes?.value || []);

      // Only fetch full attachments if they were already loaded
      if (attachmentsLoaded) {
        await fetchAttachments(claimNo);
      } else {
        // Just update the metadata/count
        const { count, files } = await fetchAttachmentMetadata(claimNo);
        setAttachmentCount(count);
        if (files.length > 0) {
          setUploadedFiles(files);
        }
      }
    } catch (err: any) {
      Swal.fire("Error", err.message, "error");
    } finally {
      setLinesLoading(false);
    }
  };

  // Initialize form data from existing claim
  useEffect(() => {
    if (existingClaim) {
      setCurrencyCode(existingClaim.currencyCode || "KES");
      setPaymentMethod(existingClaim.paymentMethod || "");

      // Set bank details from existing claim
      setBank(existingClaim.bankCode || "");
      setAccountNo(existingClaim.collectingAccountNo || "");
      setBranch(existingClaim.bankBranchCode || "");
      setChequeName(existingClaim.collectingAccountName || "");
      setSwiftCode(existingClaim.swiftCode || "");

      // Set other payment details
      if (existingClaim.phoneNo) {
        const cleanPhone = existingClaim.phoneNo.startsWith("+254")
          ? existingClaim.phoneNo.slice(4)
          : existingClaim.phoneNo;
        setPhone(cleanPhone);
      }

      if (existingClaim.idPassportNumber) {
        setIdNumber(existingClaim.idPassportNumber);
      }

      if (existingClaim.collectionDate) {
        setCollectionDate(existingClaim.collectionDate);
      }

      if (existingClaim.cashHours) {
        setCashHour(existingClaim.cashHours);
      }

      // Mark bank as prefilled if we have bank data from existing claim
      if (existingClaim.bankCode) {
        setIsBankPrefilled(true);
      }
    } else if (currencyCode === null && paymentMethod === null) {
      setCurrencyCode("KES");
      const defaultPayment = paymentMethods.find((pm) => pm.type === "Mpesa");
      setPaymentMethod(defaultPayment?.code || "");
    }
  }, [existingClaim, paymentMethods]);

  // Optimized initial data loading
  useEffect(() => {
    const loadInitialData = async () => {
      if (!existingClaim?.no) return;

      try {
        setInitialDataLoading(true);
        setLinesLoading(true);

        const [linesRes, attachmentMetadata] = await Promise.all([
          getResource("advanceClaimsLines", {
            params: {
              $filter: `documentNo eq '${existingClaim.no}'`,
            },
          }),
          fetchAttachmentMetadata(existingClaim.no),
        ]);

        if (linesRes.error) {
          throw new Error(linesRes.error.message);
        }

        setClaimLines(linesRes.value || []);

        setAttachmentCount(attachmentMetadata.count);
        if (attachmentMetadata.files.length > 0) {
          setUploadedFiles(attachmentMetadata.files);
        }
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
    ]);
  }, [fetchSetups, profile?.no]);

  // Clear bank details when currency changes for new forms (same as salary advance)
  useEffect(() => {
    if (existingClaim?.no) return; // Don't clear for existing claims

    setAccountNo("");
    setBank("");
    setBranch("");
    setChequeName("");
    setSwiftCode("");
  }, [currencyCode, existingClaim]);

  // Reset bank prefill flag when currency or payment method changes
  useEffect(() => {
    if (!existingClaim) {
      setIsBankPrefilled(false);
    }
  }, [currencyCode, paymentMethod, existingClaim]);

  // Fetch employee banks based on currency (same logic as salary advance)
  useEffect(() => {
    if (!profile?.no || !currencyCode) return;

    const fetchFilteredEmployeeBanks = async () => {
      try {
        setIsEmployeeBanksLoading(true);

        if (currencyCode === "EUR") {
          // Fetch both EUR and EURO PAY banks for EUR currency
          const eurPromise = fetchSetups([
            {
              employeeBanks: {
                filters: {
                  employee: profile.no,
                  currency: "EUR",
                },
              },
            },
          ]);

          const euroPayPromise = fetchSetups([
            {
              employeeBanks: {
                filters: {
                  employee: profile.no,
                  currency: "EURO PAY",
                },
              },
            },
          ]);

          await Promise.all([eurPromise, euroPayPromise]);
        } else {
          const currencyFilter = currencyCode === "KES" ? "" : currencyCode;
          await fetchSetups([
            {
              employeeBanks: {
                filters: {
                  employee: profile.no,
                  currency: currencyFilter,
                },
              },
            },
          ]);
        }
      } catch (err) {
        console.error("❌ Failed to refetch employee banks:", err);
      } finally {
        setIsEmployeeBanksLoading(false);
      }
    };

    fetchFilteredEmployeeBanks();
  }, [currencyCode, profile?.no, fetchSetups]);

  // Filter for payment methods based on currency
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
  }, [currencyCode, paymentMethods, paymentMethod]);

  // Force KES for MPESA
  useEffect(() => {
    if (paymentMethod === "MPESA" && currencyCode !== "KES") {
      setCurrencyCode("KES");
    }
  }, [paymentMethod, currencyCode]);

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

  // Bank prefill logic (same as salary advance)
  useEffect(() => {
    const isBankType = selectedMethod?.type?.toLowerCase().includes("bank");
    if (!isBankType) {
      console.log("ℹ️ Skipping prefill because selected method is not bank.");
      return;
    }
    if (existingClaim?.no && (bank || accountNo)) {
      console.log("ℹ️ Skipping prefill because we have saved bank data.");
      return;
    }

    // Client-side filtering for EUR currencies (same as salary advance)
    let filteredEmployeeBanks = employeeBanks;

    if (currencyCode === "EUR") {
      filteredEmployeeBanks = employeeBanks.filter(
        (b: Record<string, any>) =>
          b.currency === "EUR" ||
          b.currency === "EURO PAY" ||
          (b.currency || "").toUpperCase().includes("EUR")
      );
    } else if (currencyCode === "KES") {
      filteredEmployeeBanks = employeeBanks.filter(
        (b: Record<string, any>) => !b.currency || b.currency === ""
      );
    } else {
      filteredEmployeeBanks = employeeBanks.filter(
        (b: Record<string, any>) => b.currency === currencyCode
      );
    }

    const matchingBank = filteredEmployeeBanks[0]; // Get first matching bank

    if (matchingBank && !isBankPrefilled) {
      setAccountNo(matchingBank.accountNo || "");
      setBank(matchingBank.bankCode || "");
      setBranch(matchingBank.bankBranch || "");
      setChequeName(matchingBank.name || "");
      setSwiftCode(matchingBank.swiftCode || "");
      setIsBankPrefilled(true);
    }
  }, [
    employeeBanks,
    currencyCode,
    paymentMethod,
    selectedMethod,
    isBankPrefilled,
    isEmployeeBanksLoading,
    existingClaim,
    bank,
    accountNo,
  ]);

  // Handle manual bank change - clear dependent fields
  const handleManualBankChange = () => {
    setIsBankPrefilled(true);
    setBranch("");
    setAccountNo("");
  };

  const currentStatus = (
    claimHeader?.status ||
    existingClaim?.status ||
    ""
  ).toLowerCase();
  const isEditable = !currentStatus || currentStatus === "open";
  const isEditingExistingClaim =
    existingClaim && existingClaim.status?.toLowerCase() === "open";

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
                      status={
                        claimHeader?.status || existingClaim?.status || ""
                      }
                      canEdit={isEditable}
                      uploadedFiles={uploadedFiles}
                      setUploadedFiles={setUploadedFiles}
                      onAttachmentCountChange={(count) =>
                        setAttachmentCount(count)
                      }
                      loading={attachmentsLoading}
                      onAccordionOpen={handleAttachmentsAccordionOpen}
                    />
                    <>
                      <ExpenseHeaderAccordion
                        isEditable={isEditable}
                        onChange={setExpenseHeaderData}
                        loading={initialDataLoading}
                        existingClaim={claimHeader || existingClaim}
                      />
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
                      {shouldShowPaymentOptions && (
                        <PaymentOptionsAccordion
                          currencyCode={currencyCode}
                          setCurrencyCode={setCurrencyCode}
                          paymentMethod={paymentMethod}
                          setPaymentMethod={setPaymentMethod}
                          currencies={displayedCurrencies}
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
                          onManualBankChange={handleManualBankChange}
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
