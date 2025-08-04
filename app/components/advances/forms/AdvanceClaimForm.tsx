import {useCallback, useEffect, useMemo, useState} from "react";
import { useSession } from "next-auth/react";
import { codeUnit, createResource, getResource, patchResource, } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { AdvanceClaim } from "@/app/types/advanceClaim";
import "./Claim/AdvanceClaimForm.css";
import ApprovalProgressCard from "./ApprovalProgressCard";
import ClaimFormActions from "./Claim/ClaimFormActions";
import ExpenseHeaderAccordion from "./Claim/ExpenseHeaderAccordion";
import ClaimLinesAccordion from "./Claim/ClaimLinesAccordion";
import ClaimAttachmentsAccordion from "./Claim/ClaimAttachmentsAccordion";
import PaymentOptionsAccordion from "./Claim/PaymentOptionsAccordion";
import { Loader2 } from "lucide-react";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import {TemporaryLine} from "@/app/types/advance";

export interface Option {
  label: string;
  value: string;
}

export default function AdvanceClaimForm({
  refetch,
  existingClaim,
  onSuccess,
  onClose,
}: {
  refetch: () => void;
  existingClaim?: AdvanceClaim | null;
  onSuccess?: () => void;
  onClose?: () => void;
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
  const [forceUpdateKey, setForceUpdateKey] = useState(0);

  const [currencyCode, setCurrencyCode] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("");

  const [paymentDataLoading, setPaymentDataLoading] = useState(false);
  const [currenciesApiCompleted, setCurrenciesApiCompleted] = useState(false);
  const [paymentMethodsApiCompleted, setPaymentMethodsApiCompleted] =
    useState(false);
  const [banksApiCompleted, setBanksApiCompleted] = useState(false);

  // Local state for banks, branches, and cash hours instead of using context
  const [localBanks, setLocalBanks] = useState<any[]>([]);
  const [localBankBranches, setLocalBankBranches] = useState<any[]>([]);
  const [localCashHours, setLocalCashHours] = useState<any[]>([]);

  const [accountNo, setAccountNo] = useState("");
  const [bank, setBank] = useState("");
  const [bankName, setBankName] = useState("");
  const [branch, setBranch] = useState("");
  const [branchName, setBranchName] = useState("");
  const [chequeName, setChequeName] = useState("");
  const [swiftCode, setSwiftCode] = useState("");
  const [cashCollectionDate, setCollectionDate] = useState("");
  const [cashHour, setCashHour] = useState("");
  const [isBankPrefilled, setIsBankPrefilled] = useState(false);
  const [isEmployeeBanksLoading, setIsEmployeeBanksLoading] = useState(false);
  const [localCurrencies, setLocalCurrencies] = useState<any[]>([]);
  const [localPaymentMethods, setLocalPaymentMethods] = useState<any[]>([]);

  const selectedMethod = localPaymentMethods.find(
    (pm) => pm.code === paymentMethod
  );
  const [uploadedFiles, setUploadedFiles] = useState<any[]>([]);
  const [temporaryLines, setTemporaryLines] = useState<TemporaryLine[]>([]);
  const [attachmentCount, setAttachmentCount] = useState(0);

  const [expenseHeaderData, setExpenseHeaderData] = useState<{
    expenseType: Option | null;
    travelRequest?: Option | null;
    costCenter: Option | null;
    operationCenter?: Option | null;
    project?: Option | null;
    purpose?: string | null;
    description?: string | null;
    visitorNo?: string | null;
    mission?: string | null;
    visitorRole?: string | null;
    isVisitor?: boolean | false;
    visitorName	?: string | null;
    projectCode	?: string | null;
    visitorEmail?: string | null;
  }>({
    expenseType: null,
    travelRequest: null,
    costCenter: null,
    operationCenter: null,
    project: null,
    purpose: null,
    description: null,
    visitorNo: null,
    mission: null,
    visitorRole: null,
    isVisitor: false,
    visitorName: null,
    projectCode: null,
    visitorEmail: null,
  });

  const [phone, setPhone] = useState(
    profile?.phoneNo?.replace("+254", "") || ""
  );

  const [idNumber, setIdNumber] = useState(
    profile?.identificationDocumentNo || ""
  );

  const {
    actions: {dispatcher},
  } = usePageLoader();

  function decodeDocumentType(value: string): string {
    return value.replace(/_x0020_/g, " ");
  }

  const filteredBranches = useMemo(
    () =>
      localBankBranches.filter((b: Record<string, any>) => b.mainBank === bank),
    [localBankBranches, bank]
  );

  const displayedCurrencies = useMemo(() => {
    const baseKES = { code: "KES", description: "Kenyan Shilling" };

    if (!currenciesApiCompleted) {
      return [baseKES];
    }
    const otherCurrencies = localCurrencies.filter(
      (c: Record<string, any>) => c.code !== "KES"
    );
    return [baseKES, ...otherCurrencies];
  }, [localCurrencies, currenciesApiCompleted]);

  const shouldShowClaimLines = expenseHeaderData.expenseType !== null;
  const shouldShowPaymentOptions = expenseHeaderData.expenseType !== null;

  const criticalApisCompleted =
    currenciesApiCompleted && paymentMethodsApiCompleted;

  const displayedLines = useMemo(() => {
    const hasClaimNo = claimHeader?.no || existingClaim?.no;
    return hasClaimNo ? claimLines : temporaryLines;
  }, [claimHeader?.no, existingClaim?.no, claimLines, temporaryLines]);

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

    let claimNo = claimHeader?.no;
    let headerWasCreated = false;

    try {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {
          loading: true,
          message: "Submitting expense",
        },
      });

      const currentStatus = (claimHeader?.status || "").toLowerCase();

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

      const hasLines =
        (claimHeader?.no && (claimLines.length > 0 || temporaryLines.length > 0)  ) ||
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

      const totalAttachments =
        attachmentCount + uploadedFiles.filter((f) => f.pendingUpload).length;
      if (totalAttachments === 0) {
        Swal.fire(
          "Missing Attachments",
          "Please attach at least one document before submitting your claim.",
          "warning"
        );
        setSubmitting(false);
        return;
      }

      const baseData: any = {
        employeeNo: profile.no ?? "",
        shortcutDimension1Code: expenseHeaderData.operationCenter?.value || "",
        shortcutDimension2Code: expenseHeaderData.costCenter?.value || "",
        shortcutDimension3Code: profile.shortcutDimension3Code ?? "",
        shortcutDimension4Code: expenseHeaderData.project?.value || "",
        currencyCode: currencyCode === "KES" ? "" : currencyCode,
        paymentMethod,
        cashType: expenseHeaderData.expenseType?.value || "",
        purpose: expenseHeaderData.purpose || "",
        description: expenseHeaderData.description || "",
        visitorNo: expenseHeaderData.visitorNo || "",
        mission: expenseHeaderData.mission || "",
        visitorRole: expenseHeaderData.visitorRole || "",
        isVisitor: expenseHeaderData.isVisitor || null,
        visitorName	: expenseHeaderData.visitorName || "",
        projectCode	: expenseHeaderData.projectCode || "",
        visitorEmail: expenseHeaderData.visitorEmail || "",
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
          bankBranchCode: branch === "OTHER" ? "" : branch,
          bankName: bankName,
          bankBranchName: branchName,
          collectingAccountName: chequeName,
          swiftCode,
        });
      }

      if (selectedType === "Cash") {
        Object.assign(baseData, {
          cashCollectionDate: cashCollectionDate,
          cashHours: cashHour,
        });
      }

      let res;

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
      headerWasCreated = true;
      setClaimHeader((prev) => ({ ...prev, ...res }));

      await uploadPendingAttachments(claimNo);

      // if (temporaryLines.length > 0) {
      //   let allLinesSaved = true;
      //   const savedLines = [];
      //
      //   for (const line of temporaryLines) {
      //     try {
      //       const lineData = {
      //         documentNo: claimNo,
      //         expenseCode: line.expenseCode,
      //         expenseCurrencyAmount: line.expenseCurrencyAmount,
      //         expenseDate: line.expenseDate,
      //         missionType: line.missionType,
      //         missionCountry: line.missionCountry,
      //         Quantity: line.Quantity,
      //         expenseCurrencyCode: line.expenseCurrencyCode === "KES" ? "" : line.expenseCurrencyCode,
      //       };
      //
      //       const lineRes = await createResource("advanceClaimsLines", {
      //         data: lineData,
      //       });
      //
      //       if (lineRes?.error) {
      //         allLinesSaved = false;
      //         throw new Error(
      //           lineRes.error.message || "Failed to save expense line"
      //         );
      //       }
      //       savedLines.push(lineRes);
      //     } catch (lineError: any) {
      //       allLinesSaved = false;
      //       throw new Error(
      //         `Failed to save expense line: ${lineError.message}`
      //       );
      //     }
      //   }
      //
      //   if (allLinesSaved) {
      //     setTemporaryLines([]);
      //   }
      // }

      // In the handleSubmit function where you process temporary lines:
      if (temporaryLines.length > 0) {
        let allLinesSaved = true;
        const savedLines = [];

        for (const line of temporaryLines) {
          try {
            const lineData: any = {
              documentNo: claimNo,
              expenseCode: line.expenseCode,
              expenseDate: line.expenseDate,
              expenseCurrencyCode: line.expenseCurrencyCode === "KES" ? "" : line.expenseCurrencyCode,
            };

            // Only add amount if no mission data exists and it's not Full Board perdiem
            if (!line.missionType && !line.missionCountry && line.perdiemType !== "Full Board") {
              lineData.expenseCurrencyAmount = line.expenseCurrencyAmount;
            }

            // Add mission data if it exists
            if (line.missionType) {
              lineData.missionType = line.missionType;
            }
            if (line.missionCountry) {
              lineData.missionCountry = line.missionCountry;
            }

            // Add quantity if it exists
            if (line.Quantity) {
              lineData.Quantity = line.Quantity;
            }

            // Add perdiemType if it exists
            if (line.perdiemType) {
              lineData.perdiemType = line.perdiemType;
            }

            const lineRes = await createResource("advanceClaimsLines", {
              data: lineData,
            });

            if (lineRes?.error) {
              allLinesSaved = false;
              throw new Error(
                  lineRes.error.message || "Failed to save expense line"
              );
            }
            savedLines.push(lineRes);
          } catch (lineError: any) {
            allLinesSaved = false;
            throw new Error(
                `Failed to save expense line: ${lineError.message}`
            );
          }
        }

        if (allLinesSaved) {
          setTemporaryLines([]);
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 500));

      const approve = await codeUnit("cashClaimApprovals", {
        data: { headerNo: claimNo },
      });

      if (approve?.error || approve?.success === false) {
        onClose?.();
        throw new Error(approve?.error?.message || "Approval failed");
      }

      await refetchClaimData();
      refetch();

      await Swal.fire("Submitted", "Claim sent for approval", "success");
      onSuccess?.();
    } catch (err: any) {
      if (claimNo) {
        try {
          setLinesLoading(true);
          await refetchDataWithClaimNo(claimNo);
          setLinesLoading(false);

          if (headerWasCreated) {
            refetch();
            onClose?.();
          }
        } catch (refetchError) {
          console.error("❌ Failed to refetch data after error:", refetchError);
          setLinesLoading(false);
        }
      }

      Swal.fire("Error", err.message, "error");
    } finally {
      setSubmitting(false);
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: {loading: false, message: ""},
      });
      onClose?.();
    }
  };

  const refetchClaimData = async () => {
    const claimNo = claimHeader?.no || existingClaim?.no;
    if (!claimNo) return;
    return refetchDataWithClaimNo(claimNo);
  };

  const refetchDataWithClaimNo = async (claimNo: string) => {
    try {
      const [claimRes, linesRes] = await Promise.all([
        getResource("advanceClaims", {
          params: { $filter: `no eq '${claimNo}'` },
        }),
        getResource("advanceClaimsLines", {
          params: { $filter: `documentNo eq '${claimNo}'` },
        }),
      ]);

      if (claimRes?.value?.[0]) {
        const updatedHeader = claimRes.value[0];
        setClaimHeader(updatedHeader);
      }

      const freshLines = linesRes?.value || [];
      setClaimLines([...freshLines]);
      setForceUpdateKey((prev) => prev + 1);

      if (attachmentsLoaded) {
        await fetchAttachments(claimNo);
      } else {
        const { count, files } = await fetchAttachmentMetadata(claimNo);
        setAttachmentCount(count);
        if (files.length > 0) {
          setUploadedFiles(files);
        }
      }
    } catch (err: any) {
      console.error("❌ Failed to refetch claim data:", err);
      Swal.fire("Error", `Failed to refresh data: ${err.message}`, "error");
    }
  };

  // Initialize from existing claim
  useEffect(() => {
    if (existingClaim) {
      setCurrencyCode(existingClaim.currencyCode || "KES");
      setPaymentMethod(existingClaim.paymentMethod || "");

      setBank(existingClaim.bankCode || "");
      setBankName(existingClaim.bankName || "");
      setAccountNo(existingClaim.collectingAccountNo || "");
      setBranch(existingClaim.bankBranchCode || "");
      setBranchName(existingClaim.bankBranchName || "");
      setChequeName(existingClaim.collectingAccountName || "");
      setSwiftCode(existingClaim.swiftCode || "");

      if (existingClaim.phoneNo) {
        const cleanPhone = existingClaim.phoneNo.startsWith("+254")
          ? existingClaim.phoneNo.slice(4)
          : existingClaim.phoneNo;
        setPhone(cleanPhone);
      }

      if (existingClaim.idPassportNumber) {
        setIdNumber(existingClaim.idPassportNumber);
      }

      if (existingClaim.cashCollectionDate) {
        setCollectionDate(existingClaim.cashCollectionDate);
      }

      if (existingClaim.cashHours) {
        setCashHour(existingClaim.cashHours);
      }

      if (existingClaim.bankCode) {
        setIsBankPrefilled(true);
      }
    } else if (!currencyCode) {
      setCurrencyCode("KES");
    }
  }, [existingClaim, currencyCode]);

  // Set default payment method
  useEffect(() => {
    if (!paymentMethod && localPaymentMethods.length > 0 && !existingClaim) {
      const defaultPayment = localPaymentMethods.find(
        (pm) => pm.type === "Mpesa"
      );
      setPaymentMethod(
        defaultPayment?.code || localPaymentMethods[0]?.code || ""
      );
    }
  }, [localPaymentMethods, paymentMethod, existingClaim]);

  // Load initial claim data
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

  const [localEmployeeBanks, setLocalEmployeeBanks] = useState<any[]>([]);

  // Load critical setups using getResource directly
  useEffect(() => {
    const loadCriticalSetups = async () => {
      if (!profile?.no) return;

      try {
        setPaymentDataLoading(true);

        // Fetch currencies and filter manually
        try {
          const currenciesRes = await getResource("currencies", {
            params: {},
          });

          if (currenciesRes.value) {
            // Filter OUT currencies where isPayrollCurrency is true
            const filteredCurrencies = currenciesRes.value.filter(
              (currency: any) => currency.isPayrollCurrency !== true
            );
            setLocalCurrencies(filteredCurrencies);
          }
          setCurrenciesApiCompleted(true);
        } catch (error) {
          console.error("Error fetching currencies:", error);
          setCurrenciesApiCompleted(true);
        }

        // Fetch payment methods and filter manually
        try {
          const paymentMethodsRes = await getResource("paymentMethods", {
            params: {},
          });

          if (paymentMethodsRes.value) {
            // Filter for methods where isAdvance OR isImprest is true
            const filteredMethods = paymentMethodsRes.value.filter(
              (pm: any) => pm.isAdvance === true || pm.isImprest === true
            );
            setLocalPaymentMethods(filteredMethods);
          }
          setPaymentMethodsApiCompleted(true);
        } catch {
          setPaymentMethodsApiCompleted(true);
        }

        // Fetch banks using getResource
        try {
          const banksRes = await getResource("banks", {
            params: {},
          });

          if (banksRes.value) {
            setLocalBanks(banksRes.value);
          }
          setBanksApiCompleted(true);
        } catch (error) {
          console.error("Error fetching banks:", error);
          setBanksApiCompleted(true);
        }

        // Fetch bank branches using getResource
        try {
          const branchesRes = await getResource("bankBranches", {
            params: {},
          });

          if (branchesRes.value) {
            setLocalBankBranches(branchesRes.value);
          }
        } catch (error) {
          console.error("Error fetching bank branches:", error);
        }

        // Fetch cash hours using getResource
        try {
          const cashHoursRes = await getResource("cashHours", {
            params: {},
          });

          if (cashHoursRes.value) {
            setLocalCashHours(cashHoursRes.value);
          }
        } catch (error) {
          console.error("Error fetching cash hours:", error);
        }
      } catch {
        setCurrenciesApiCompleted(true);
        setPaymentMethodsApiCompleted(true);
        setBanksApiCompleted(true);
      } finally {
        setPaymentDataLoading(false);
      }
    };

    loadCriticalSetups();
  }, [profile?.no]);

  // Reset bank fields when currency changes (for new claims only)
  useEffect(() => {
    if (!existingClaim?.no && currencyCode) {
      setAccountNo("");
      setBank("");
      setBranch("");
      setChequeName("");
      setSwiftCode("");
      setIsBankPrefilled(false);
    }
  }, [currencyCode, existingClaim?.no]);

  // Reset bank prefill flag when currency or payment method changes (for new claims)
  useEffect(() => {
    if (!existingClaim?.no) {
      setIsBankPrefilled(false);
    }
  }, [currencyCode, paymentMethod, existingClaim?.no]);

  // Fetch employee banks using getResource directly (when currency OR payment method changes to bank)
  useEffect(() => {
    if (!profile?.no || !currencyCode) {
      return;
    }

    const currentSelectedMethod = localPaymentMethods.find(
      (pm) => pm.code === paymentMethod
    );
    const isBankType = currentSelectedMethod?.type
      ?.toLowerCase()
      .includes("bank");

    if (!isBankType && paymentMethod) {
      return;
    }

    const fetchEmployeeBanks = async () => {
      try {
        setIsEmployeeBanksLoading(true);

        if (currencyCode === "EUR") {
          const eurRes = await getResource("employeeBanks", {
            params: {
              filters: {
                employee: profile.no,
                currency: "EUR",
              },
            },
          });

          const euroPayRes = await getResource("employeeBanks", {
            params: {
              filters: {
                employee: profile.no,
                currency: "EURO PAY",
              },
            },
          });

          const combinedBanks = [
            ...(eurRes.value || []),
            ...(euroPayRes.value || []),
          ];

          setLocalEmployeeBanks(combinedBanks);
        } else {
          const currencyFilter = currencyCode === "KES" ? "" : currencyCode;

          const res = await getResource("employeeBanks", {
            params: {
              filters: {
                employee: profile.no,
                currency: currencyFilter,
              },
            },
          });

          setLocalEmployeeBanks(res.value || []);

          if (res.error) {
            console.error("Employee banks fetch error:", res.error);
          }
        }
      } catch (error) {
        console.error("Failed to fetch employee banks:", error);
      } finally {
        setIsEmployeeBanksLoading(false);
      }
    };

    fetchEmployeeBanks();
  }, [currencyCode, profile?.no, paymentMethod, localPaymentMethods]);

  // Debug employee banks when they change
  useEffect(() => {
    if (!isEmployeeBanksLoading && currencyCode) {
      // Debug logs removed - employee banks loaded successfully
    }
  }, [localEmployeeBanks, isEmployeeBanksLoading, currencyCode]);

  // Bank prefill logic (runs after employee banks are fetched)
  useEffect(() => {
    const currentSelectedMethod = localPaymentMethods.find(
      (pm) => pm.code === paymentMethod
    );
    const isBankType = currentSelectedMethod?.type
      ?.toLowerCase()
      .includes("bank");

    if (!isBankType) {
      return;
    }

    if (existingClaim?.no && (bank || accountNo)) {
      return;
    }

    if (isEmployeeBanksLoading || localEmployeeBanks.length === 0) {
      return;
    }

    let filteredEmployeeBanks: any[];

    if (currencyCode === "EUR") {
      filteredEmployeeBanks = localEmployeeBanks.filter(
        (b: Record<string, any>) =>
          b.currency === "EUR" ||
          b.currency === "EURO PAY" ||
          (b.currency || "").toUpperCase().includes("EUR")
      );
    } else if (currencyCode === "KES") {
      filteredEmployeeBanks = localEmployeeBanks.filter(
        (b: Record<string, any>) => !b.currency || b.currency === ""
      );
    } else {
      filteredEmployeeBanks = localEmployeeBanks.filter(
        (b: Record<string, any>) => b.currency === currencyCode
      );
    }

    const matchingBank = filteredEmployeeBanks[0];

    if (matchingBank && !isBankPrefilled) {
      setAccountNo(matchingBank.accountNo || "");
      setBank(matchingBank.bankCode || "");
      setBranch(matchingBank.bankBranch || "");
      setChequeName(matchingBank.name || "");
      setSwiftCode(matchingBank.swiftCode || "");
      setIsBankPrefilled(true);
    }
  }, [
    localEmployeeBanks,
    currencyCode,
    paymentMethod,
    localPaymentMethods,
    isBankPrefilled,
    isEmployeeBanksLoading,
    existingClaim?.no,
    bank,
    accountNo,
  ]);

  // Payment method validation effects
  useEffect(() => {
    if (!paymentMethodsApiCompleted) return;

    const isKES = currencyCode === "KES";
    const isUSD = currencyCode === "USD";
    const isEUR = currencyCode === "EUR";
    const isEmpty = currencyCode === "";

    const validMethods = localPaymentMethods.filter((pm) => {
      if (pm.type === "Mpesa" && !isKES) return false;
      if (pm.type === "Cash" && !isKES && !isEUR && !isUSD && !isEmpty) return false;
      // if (isUSD && (pm.type === "Mpesa" || pm.type === "Cash")) return false;

      return true;
    });

    const isCurrentMethodValid = validMethods.some(
      (pm) => pm.code === paymentMethod
    );

    if (!isCurrentMethodValid && validMethods.length > 0) {
      if (isUSD) {
        const bankMethod = validMethods.find((pm) => pm.type?.includes("Bank"));
        setPaymentMethod(bankMethod?.code || validMethods[0]?.code || "");
      } else {
        setPaymentMethod(validMethods[0]?.code || "");
      }
    }
  }, [
    currencyCode,
    localPaymentMethods,
    paymentMethod,
    paymentMethodsApiCompleted,
  ]);


  useEffect(() => {
    if (paymentMethod === "MPESA" && currencyCode !== "KES") {
      setCurrencyCode("KES");
    }
  }, [paymentMethod, currencyCode]);

  useEffect(() => {
    const selected = localPaymentMethods.find(
      (pm) => pm.code === paymentMethod
    );
    const isKES = currencyCode === "KES";

    if (!isKES && selected?.type === "Mpesa") {
      const fallback = localPaymentMethods.find((pm) => pm.type !== "Mpesa");
      if (fallback) {
        setPaymentMethod(fallback.code);
      }
    }
  }, [currencyCode, paymentMethod, localPaymentMethods]);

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
  const isEditable = !currentStatus || ["open", "rejected"].includes(currentStatus);
  const isEditingExistingClaim =
    existingClaim && ["open", "rejected"].includes(existingClaim.status?.toLowerCase());

  const saveTemporaryLine = useCallback((line: any) => {
    setTemporaryLines((prev) => {
      // Preserve the amount value when switching between line types
      const newLine = {
        ...line,
        // Only keep amount if no mission data exists and not Full Board perdiem
        ...((line.missionType || line.missionCountry || line.perdiemType === "Full Board") ? {
          expenseCurrencyAmount: undefined
        } : {})
      };

      // Filter out any existing line with the same temp ID or expense code
      const filtered = prev.filter(l =>
          !(l.lineNo === line.lineNo ||
              (l.isTemporary && l.expenseCode === line.expenseCode))
      );
      return [...filtered, newLine];
    });
  }, []);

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
              <form onSubmit={handleSubmit} className="row">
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
                        key={`claim-lines-${forceUpdateKey}`}
                        claimNo={claimHeader?.no || existingClaim?.no || ""}
                        existingLines={displayedLines}
                        loading={linesLoading}
                        refetchClaimData={refetchClaimData}
                        status={claimHeader?.status || existingClaim?.status}
                        saveTemporaryLine={(line) => saveTemporaryLine(line)}
                        attachmentCount={attachmentCount}
                        expenseType={expenseHeaderData.expenseType}
                        currencyCode={currencyCode}
                        totalAmount={existingClaim?.totalAmount || 0}
                        temporaryLines={temporaryLines}
                        setTemporaryLines={setTemporaryLines}
                      />
                    )}
                    {shouldShowPaymentOptions && (
                      <PaymentOptionsAccordion
                        currencyCode={currencyCode}
                        setCurrencyCode={setCurrencyCode}
                        paymentMethod={paymentMethod}
                        setPaymentMethod={setPaymentMethod}
                        currencies={displayedCurrencies}
                        paymentMethods={localPaymentMethods}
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
                        bankName={bankName}
                        setBankName={setBankName}
                        branch={branch}
                        setBranch={setBranch}
                        branchName={branchName}
                        setBranchName={setBranchName}
                        chequeName={chequeName}
                        setChequeName={setChequeName}
                        swiftCode={swiftCode}
                        setSwiftCode={setSwiftCode}
                        banks={localBanks}
                        filteredBranches={filteredBranches}
                        cashCollectionDate={cashCollectionDate}
                        setCollectionDate={setCollectionDate}
                        cashHour={cashHour}
                        setCashHour={setCashHour}
                        cashHourOptions={localCashHours}
                        loading={paymentDataLoading || !criticalApisCompleted}
                        onManualBankChange={handleManualBankChange}
                        currenciesApiCompleted={currenciesApiCompleted}
                        paymentMethodsApiCompleted={
                          paymentMethodsApiCompleted
                        }
                        banksApiCompleted={banksApiCompleted}
                        employeeBanksApiCompleted={!isEmployeeBanksLoading}
                        status={
                          claimHeader?.status || existingClaim?.status || ""
                        }
                      />
                    )}

                    <ClaimFormActions
                      isEditable={isEditable}
                      submitting={submitting}
                      isApprovalPending={currentStatus === "pending approval"}
                    />
                  </>
                </div>
              </form>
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
