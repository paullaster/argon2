"use client";

import React, {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./SalaryAdvanceForm.css";
import { useMySetups } from "../../../context/SetupContext";
import ActionButtons from "./components/ActionButtons";
import MpesaDetails from "./components/MpesaDetails";
import BankDetails from "./components/BankDetails";
import SalaryAdvanceHeader from "./components/SalaryAdvanceHeader";
import SalaryAdvanceFields from "./components/SalaryAdvanceFields";
import { Advance, SalaryAdvanceData } from "../../../types/advance";
import Swal from "sweetalert2";
import { useSession } from "next-auth/react";
import VerticalProgressCard from "./VerticalProgressCard";
import CashDetails from "./components/CashDetails";

const SkeletonLoader = ({
  height = "38px",
  width = "100%",
}: {
  height?: string;
  width?: string;
}) => <div className="skeleton-loader" style={{ height, width }} />;

const FormRowSkeleton = () => (
  <div className="row mb-3">
    <div className="col-md-6">
      <div className="skeleton-label" />
      <SkeletonLoader />
    </div>
    <div className="col-md-6">
      <div className="skeleton-label" />
      <SkeletonLoader />
    </div>
  </div>
);

const LoadingOverlay = () => (
  <div className="loading-overlay">
    <div className="loading-content">
      <div className="spinner-border text-primary" role="status">
        <span className="visually-hidden">Loading...</span>
      </div>
      <p className="mt-2">Preparing your salary advance form...</p>
    </div>
  </div>
);

interface SalaryAdvanceFormProps {
  advance?: SalaryAdvanceData | null;
  isViewMode?: boolean;
  onSuccess?: (updatedStatus?: string, shouldClose?: boolean) => void;
  setSelectedRowHandler?: (advance: Advance) => void;
}

export default function SalaryAdvanceForm({
  advance = null,
  isViewMode = false,
  onSuccess,
  setSelectedRowHandler,
}: SalaryAdvanceFormProps) {
  const advanceNo = advance?.no;
  const advanceBankCode = advance?.bankCode;
  const advanceApplicationAmount = advance?.applicationAmount;
  const advancePaymentMethod = advance?.paymentMethod;
  const advanceCurrencyCode = advance?.currencyCode;
  const advanceAccountNo = advance?.accountNo;
  const advanceChequeName = advance?.chequeName;
  const advanceSwiftCode = advance?.swiftCode;
  const advanceMobilePhoneNo = advance?.mobilePhoneNo;
  const advanceIdNo = advance?.identificationDocumentNo;
  const advanceEmployeeBranchCode = advance?.employeeBranchCode;
  const advanceApplicationDate = advance?.applicationDate;

  const [advanceAmount, setAdvanceAmount] = useState("");
  const [advanceLimit, setAdvanceLimit] = useState<number | null | undefined>(
    null
  );
  const [currency, setCurrency] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [accountNo, setAccountNo] = useState("");
  const [bank, setBank] = useState("");
  const [branch, setBranch] = useState("");
  const [chequeName, setChequeName] = useState("");
  const [swiftCode, setSwiftCode] = useState("");
  const [phone, setPhone] = useState("");
  const [idNumber, setIdNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isLimitLoading, setIsLimitLoading] = useState(false);
  const [savedAdvanceNo, setSavedAdvanceNo] = useState<string | undefined>(
    advanceNo
  );
  const [cutoffPassed, setCutoffPassed] = useState(false);
  const [collectionDate, setCollectionDate] = useState("");
  const [cashHour, setCashHour] = useState("");
  const [isBankPrefilled, setIsBankPrefilled] = useState(false);
  const [isEmployeeBanksLoading, setIsEmployeeBanksLoading] = useState(false);

  // Refs for tracking initialization
  const didInitializeFromAdvance = useRef(false);
  const didSetDefaults = useRef(false);
  const lastAdvanceNo = useRef<string | undefined>(undefined);

  const { data: session } = useSession();
  const employeeNo = session?.user?.profile?.no;
  const advanceStatus = advance?.status || "Open";
  const effectiveViewMode = isViewMode || cutoffPassed;

  const {
    currencies,
    paymentMethods,
    banks,
    bankBranches,
    payrollPeriods,
    employeeBanks,
    cashHours: cashHourOptions,
    fetchSetups,
  } = useMySetups();

  const filteredBranches = useMemo(
    () => bankBranches.filter((b: Record<string, any>) => b.mainBank === bank),
    [bankBranches, bank]
  );

  const selectedPaymentMethod = useMemo(() => {
    if (!paymentMethods.length) return null;
    return paymentMethods.find((pm) => pm.code === paymentMethod) || null;
  }, [paymentMethods, paymentMethod]);

  const displayedCurrencies = useMemo(() => {
    return [
      { code: "KES", description: "Kenyan Shilling" },
      ...currencies.filter((c: Record<string, any>) => c.code !== "KES"),
    ];
  }, [currencies]);

  // Debug logging for advance data
  useEffect(() => {
    if (advance) {
      console.log("🔍 Advance object received:", {
        no: advance.no,
        currencyCode: advance.currencyCode,
        currencyCodeType: typeof advance.currencyCode,
        paymentMethod: advance.paymentMethod,
        fullAdvance: advance,
      });
    }
  }, [advance]);

  // Debug logging for currency changes
  useEffect(() => {
    console.log("💰 Currency state changed:", {
      currency,
      advanceCurrencyCode,
      advance: !!advance,
      didInitializeFromAdvance: didInitializeFromAdvance.current,
    });
  }, [currency, advanceCurrencyCode, advance]);

  // Load initial setups
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        await fetchSetups([
          "currencies",
          { paymentMethods: { filters: { isAdvance: true } } },
          { payrollPeriods: { filters: { current: true } } },
          "cashHours",
        ]);
        fetchSetups([
          "banks",
          "bankBranches",
          {
            employeeBanks: {
              filters: {
                employee: employeeNo,
                ...(advanceBankCode ? { bankCode: advanceBankCode } : {}),
              },
            },
          },
        ]).then(() => {});
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, [fetchSetups, employeeNo, advanceBankCode]);

  // Initialize form data from advance (PRIORITY EFFECT)
  useEffect(() => {
    // Reset initialization flag when advance changes
    if (lastAdvanceNo.current !== advanceNo) {
      didInitializeFromAdvance.current = false;
      lastAdvanceNo.current = advanceNo;
    }

    const shouldInitializeFromAdvance =
      advance &&
      currencies.length > 0 &&
      paymentMethods.length > 0 &&
      !didInitializeFromAdvance.current;

    if (shouldInitializeFromAdvance) {
      console.log("🔄 Initializing form from advance data:", advance);

      // Set advance amount
      setAdvanceAmount(advanceApplicationAmount?.toString() || "");

      // Set currency - CRITICAL FIX: Handle empty string as KES
      const displayCurrency =
        !advanceCurrencyCode || advanceCurrencyCode === ""
          ? "KES"
          : advanceCurrencyCode;

      console.log("🔄 Setting currency from advance:", {
        advanceCurrencyCode,
        displayCurrency,
      });
      setCurrency(displayCurrency);

      // Set payment method
      if (advancePaymentMethod && advancePaymentMethod.trim() !== "") {
        setPaymentMethod(advancePaymentMethod);
      }

      // Set bank details
      setBank(advanceBankCode || "");
      setAccountNo(advanceAccountNo || "");
      setChequeName(advanceChequeName || "");
      setSwiftCode(advanceSwiftCode || "");

      // Set branch with delay to ensure bankBranches are loaded
      if (advanceEmployeeBranchCode && bankBranches.length > 0) {
        const validBranch = bankBranches.find(
          (b: Record<string, any>) => b.branchNo === advanceEmployeeBranchCode
        );
        if (validBranch) {
          setBranch(validBranch.branchNo);
        }
      }

      // Set phone number
      if (advanceMobilePhoneNo) {
        const cleanPhone = advanceMobilePhoneNo.startsWith("+254")
          ? advanceMobilePhoneNo.slice(4)
          : advanceMobilePhoneNo;
        setPhone(cleanPhone);
      }

      // Set ID number
      if (advanceIdNo) {
        setIdNumber(advanceIdNo);
      }

      if (advanceBankCode) {
        setIsBankPrefilled(true);
      }

      didInitializeFromAdvance.current = true;
      console.log("✅ Form initialized from advance data");
    }
  }, [
    advance,
    currencies.length,
    paymentMethods.length,
    bankBranches.length,
    advanceNo,
    advanceApplicationAmount,
    advancePaymentMethod,
    advanceCurrencyCode,
    advanceAccountNo,
    advanceBankCode,
    advanceChequeName,
    advanceSwiftCode,
    advanceMobilePhoneNo,
    advanceIdNo,
    advanceEmployeeBranchCode,
    bankBranches,
  ]);

  // Set defaults for new forms ONLY (lower priority)
  useEffect(() => {
    const shouldSetDefaults =
      !advance &&
      !didSetDefaults.current &&
      currencies.length > 0 &&
      paymentMethods.length > 0 &&
      !didInitializeFromAdvance.current; // Don't set defaults if we're editing

    if (shouldSetDefaults) {
      console.log("🔄 Setting default values for new form");
      setCurrency("KES");

      const mpesaMethod = paymentMethods.find((pm: any) => pm.type === "Mpesa");
      if (mpesaMethod?.code) {
        setPaymentMethod(mpesaMethod.code);
      }

      didSetDefaults.current = true;
    }
  }, [advance, currencies.length, paymentMethods.length]);

  // Handle branch setting with delay for existing advances
  useEffect(() => {
    if (
      advance &&
      advanceEmployeeBranchCode &&
      bankBranches.length > 0 &&
      !branch
    ) {
      const validBranch = bankBranches.find(
        (b: Record<string, any>) => b.branchNo === advanceEmployeeBranchCode
      );
      if (validBranch) {
        console.log("🔄 Setting branch from advance:", validBranch.branchNo);
        setBranch(validBranch.branchNo);
      }
    }
  }, [advance, advanceEmployeeBranchCode, bankBranches.length, branch]);

  // Check payroll cutoff
  useEffect(() => {
    if (payrollPeriods.length > 0) {
      const period: Record<string, any> = payrollPeriods[0];
      const cutoff = period.advanceCutOffDate;

      if (cutoff && cutoff !== "0001-01-01") {
        const now = new Date();
        const cutoffDate = new Date(cutoff);
        if (now > cutoffDate) {
          if (
            advance?.status !== "Pending Approval" &&
            advance?.status !== "Released"
          ) {
            setCutoffPassed(true);
            toast.error("Salary advance deadline has passed.");
          }
        }
      } else {
        console.warn("⚠️ No valid cutoff date found.");
      }
    }
  }, [payrollPeriods, advance]);

  // Clear bank details when currency changes for new forms
  useEffect(() => {
    if (advanceNo) return; // Don't clear for existing advances
    if (didInitializeFromAdvance.current) return; // Don't clear during initialization

    setAccountNo("");
    setBank("");
    setBranch("");
    setChequeName("");
    setSwiftCode("");
  }, [currency, advanceNo]);

  // Reset bank prefill flag when currency or payment method changes
  useEffect(() => {
    if (!didInitializeFromAdvance.current) {
      setIsBankPrefilled(false);
    }
  }, [currency, paymentMethod]);

  // Bank prefill logic
  useEffect(() => {
    const isBankType = selectedPaymentMethod?.type
      ?.toLowerCase()
      .includes("bank");
    if (!isBankType) {
      console.log("ℹ️ Skipping prefill because selected method is not bank.");
      return;
    }
    if (advanceNo && (bank || accountNo)) {
      console.log("ℹ️ Skipping prefill because we have saved bank data.");
      return;
    }

    // Client-side filtering for EUR currencies
    let filteredEmployeeBanks = employeeBanks;

    if (currency === "EUR") {
      filteredEmployeeBanks = employeeBanks.filter(
        (b: Record<string, any>) =>
          b.currency === "EUR" ||
          b.currency === "EURO PAY" ||
          (b.currency || "").toUpperCase().includes("EUR")
      );
    } else if (currency === "KES") {
      filteredEmployeeBanks = employeeBanks.filter(
        (b: Record<string, any>) => !b.currency || b.currency === ""
      );
    } else {
      filteredEmployeeBanks = employeeBanks.filter(
        (b: Record<string, any>) => b.currency === currency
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
    currency,
    paymentMethod,
    selectedPaymentMethod,
    isBankPrefilled,
    isEmployeeBanksLoading,
    advanceNo,
    bank,
    accountNo,
  ]);

  // Fetch employee banks based on currency
  useEffect(() => {
    if (!employeeNo || !currency) return;

    const fetchFilteredEmployeeBanks = async () => {
      try {
        setIsEmployeeBanksLoading(true);

        if (currency === "EUR") {
          const eurPromise = fetchSetups([
            {
              employeeBanks: {
                filters: {
                  employee: employeeNo,
                  currency: "EUR",
                },
              },
            },
          ]);

          const euroPayPromise = fetchSetups([
            {
              employeeBanks: {
                filters: {
                  employee: employeeNo,
                  currency: "EURO PAY",
                },
              },
            },
          ]);

          await Promise.all([eurPromise, euroPayPromise]);
        } else {
          const currencyFilter = currency === "KES" ? "" : currency;
          await fetchSetups([
            {
              employeeBanks: {
                filters: {
                  employee: employeeNo,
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
  }, [currency, employeeNo, fetchSetups]);

  // Debug employee banks
  useEffect(() => {
    if (!isEmployeeBanksLoading && currency) {
      console.log(`📦 Employee banks for ${currency}:`, employeeBanks);
    }
  }, [employeeBanks, isEmployeeBanksLoading, currency]);

  // Fetch advance limit
  useEffect(() => {
    if (!advanceAmount) {
      setAdvanceLimit(null);
      return;
    }

    const id = setTimeout(() => {
      setIsLimitLoading(true);

      fetch("/api/codeunit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          empNo: employeeNo,
          currencyCode: currency === "KES" ? "" : currency,
        }),
      })
        .then((r) => r.json())
        .then((payload) => {
          const val = payload.limit?.value;
          setAdvanceLimit(typeof val === "number" ? val : null);
        })
        .catch((err) => {
          console.error("❌ Failed to fetch advance limit:", err);
          toast.error("Failed to load advance limit");
        })
        .finally(() => setIsLimitLoading(false));
    }, 500);

    return () => clearTimeout(id);
  }, [advanceAmount, employeeNo, currency]);

  // Force KES for MPESA
  useEffect(() => {
    if (paymentMethod === "MPESA" && currency !== "KES") {
      setCurrency("KES");
    }
  }, [paymentMethod, currency]);

  // Set phone and ID from session for new forms
  useEffect(() => {
    if (advance) return; // Only for new forms

    if (!phone && session?.user?.profile?.phoneNo) {
      const cleanEmpPhone = session.user.profile.phoneNo.startsWith("+254")
        ? session.user.profile.phoneNo.slice(4)
        : session.user.profile.phoneNo;
      setPhone(cleanEmpPhone);
    }

    if (!idNumber && session?.user?.profile?.identificationDocumentNo) {
      setIdNumber(session.user.profile.identificationDocumentNo);
    }
  }, [advance, session, phone, idNumber]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      console.log("📤 Submitting with currency:", {
        displayCurrency: currency,
        apiCurrency: currency === "KES" ? "" : currency,
        advanceCurrencyCode,
      });

      if (cutoffPassed) {
        Swal.fire("Error", "The advance cutoff date has passed.", "error");
        return;
      }

      if (
        typeof advanceLimit === "number" &&
        parseFloat(advanceAmount) > advanceLimit
      ) {
        Swal.fire(
          "Error",
          "Requested advance amount exceeds your allowed limit.",
          "error"
        );
        return;
      }

      if (isViewMode) {
        Swal.fire("Info", "View mode - no changes will be saved.", "info");
        return;
      }

      if (currency !== "KES" && paymentMethod === "MPESA") {
        Swal.fire("Error", "MPESA is only valid for KES currency", "error");
        return;
      }

      setIsSubmitting(true);

      try {
        if (!advanceAmount || isNaN(Number(advanceAmount))) {
          Swal.fire("Error", "Please enter a valid advance amount.", "error");
          return;
        }

        if (!(payrollPeriods?.[0] as Record<string, any>)?.startingDate) {
          Swal.fire("Error", "No valid payroll period available.", "error");
          return;
        }

        const payload: any = {
          employeeCode: employeeNo,
          applicationAmount: Number(advanceAmount),
          currencyCode: currency === "KES" ? "" : currency,
          applicationDate:
            advanceApplicationDate || new Date().toISOString().split("T")[0],
          paymentMethod,
          payrollPeriod: (payrollPeriods[0] as Record<string, any>)
            .startingDate,
        };

        console.log("📦 Final payload currency:", payload.currencyCode);

        if (paymentMethod === "MPESA") {
          payload.mobilePhoneNo = `+254${phone}`;
          payload.identificationDocumentNo = idNumber;
        } else if (paymentMethod === "CASH") {
          payload.collectionDate = collectionDate;
          payload.cashHours = cashHour;
        } else {
          payload.accountNo = accountNo;
          payload.bankCode = bank;
          payload.employeeBranchCode = branch;
          payload.employeeBranchName =
            bankBranches.find((b: Record<string, any>) => b.branchNo === branch)
              ?.name || "";
          payload.employeeBankName =
            banks.find((b: Record<string, any>) => b.no === bank)?.name || "";
          payload.chequeName = chequeName;

          if (paymentMethod === "RTGS") {
            payload.swiftCode = swiftCode;
          }
        }

        const isEdit = !!advanceNo;
        const endpoint = isEdit
          ? "/api/bc/advances/salary/edit"
          : "/api/bc/advances/salary/create";
        const method = isEdit ? "PATCH" : "POST";

        if (isEdit) {
          payload.no = advanceNo;
        }
        const res = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const response = await res.json();

        if (!res.ok || response.error || response.success === false) {
          const rawMsg =
            response?.rawResponse?.error?.message ||
            response?.error?.message ||
            response?.error?.details?.[0]?.message;
          Swal.fire("Error", rawMsg || "Unknown API error", "error");
          return;
        }

        if (!isEdit) {
          setSelectedRowHandler?.(response.data);
        }

        const newAdvanceNo =
          response?.data?.no ||
          response?.no ||
          response?.value?.no ||
          advanceNo;

        if (!newAdvanceNo) {
          throw new Error("No advance number returned from server");
        }

        setSavedAdvanceNo(newAdvanceNo);
        try {
          const approvalRes = await fetch(
            "/api/bc/advances/salary/sendApproval",
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ advanceNo: newAdvanceNo }),
            }
          );

          const approvalJson = await approvalRes.json();

          if (
            !approvalRes.ok ||
            approvalJson.error ||
            approvalJson.success === false
          ) {
            const approvalError =
              approvalJson?.rawResponse?.error?.message ||
              approvalJson?.error?.message ||
              approvalJson?.error?.details?.[0]?.message ||
              "Approval failed.";
            Swal.fire("Warning", approvalError, "warning");
            onSuccess?.(advanceStatus, false);
          } else {
            Swal.fire(
              "Success",
              "Advance submitted for approval successfully.",
              "success"
            );
            onSuccess?.("Pending Approval", true);
          }
        } catch (approvalError: any) {
          Swal.fire(
            "Warning",
            approvalError.message || "Saved but failed to submit for approval.",
            "warning"
          );
          onSuccess?.(advanceStatus, true);
        }
      } catch (error: any) {
        let message = "An unexpected error occurred.";
        try {
          const parsed =
            typeof error.message === "string"
              ? JSON.parse(error.message)
              : null;
          message =
            parsed?.error?.message ||
            error.message ||
            "An unexpected error occurred.";
        } catch {
          message = error.message || message;
        }

        Swal.fire("Error", message, "error");
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      advanceAmount,
      advanceNo,
      advanceLimit,
      accountNo,
      bank,
      banks,
      branch,
      bankBranches,
      chequeName,
      cutoffPassed,
      currency,
      employeeNo,
      idNumber,
      isViewMode,
      onSuccess,
      paymentMethod,
      phone,
      payrollPeriods,
      swiftCode,
      collectionDate,
      cashHour,
      advanceApplicationDate,
      setSelectedRowHandler,
      advanceStatus,
      advanceCurrencyCode,
    ]
  );

  const handleManualBankChange = () => {
    setIsBankPrefilled(true);
    setBranch("");
    setAccountNo("");
  };

  return (
    <>
      <div className="row">
        <div className="col-12 col-lg-8 col-xl-8 col-xxl-8">
          <ToastContainer position="top-right" autoClose={5000} />
          <form className="p-2 pt-3" onSubmit={handleSubmit}>
            {cutoffPassed && (
              <div className="alert alert-warning mt-3">
                <strong>Notice:</strong> Advance requests for this payroll
                period are no longer allowed. The cutoff date has passed.
              </div>
            )}

            {isLoading ? (
              <>
                <LoadingOverlay />
                <div className="skeleton-form">
                  <FormRowSkeleton />
                  <FormRowSkeleton />
                  <FormRowSkeleton />
                  <FormRowSkeleton />
                </div>
              </>
            ) : (
              <>
                <SalaryAdvanceHeader
                  advanceNo={advanceNo}
                  status={advance?.status}
                />
                <SalaryAdvanceFields
                  advanceAmount={advanceAmount}
                  setAdvanceAmount={setAdvanceAmount}
                  paymentMethod={paymentMethod}
                  setPaymentMethod={setPaymentMethod}
                  currency={currency}
                  setCurrency={setCurrency}
                  currencies={displayedCurrencies}
                  paymentMethods={paymentMethods}
                  advanceLimit={advanceLimit}
                  isLimitLoading={isLimitLoading}
                  isViewMode={effectiveViewMode}
                  status={advance?.status || ""}
                />

                {selectedPaymentMethod?.type === "Mpesa" ? (
                  <MpesaDetails
                    phone={phone}
                    setPhone={setPhone}
                    idNumber={idNumber}
                    setIdNumber={setIdNumber}
                    isViewMode={effectiveViewMode}
                    required={currency === "KES" && paymentMethod === "MPESA"}
                    status={advance?.status || ""}
                  />
                ) : selectedPaymentMethod?.type?.includes("Bank") ? (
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
                    isViewMode={effectiveViewMode}
                    status={advance?.status || ""}
                    onManualBankChange={handleManualBankChange}
                  />
                ) : selectedPaymentMethod?.type === "Cash" ? (
                  <CashDetails
                    collectionDate={collectionDate}
                    setCollectionDate={setCollectionDate}
                    cashHour={cashHour}
                    setCashHour={setCashHour}
                    cashHourOptions={cashHourOptions}
                    isViewMode={effectiveViewMode}
                  />
                ) : null}
              </>
            )}
            <ActionButtons
              isSubmitting={isSubmitting}
              isLoading={isLoading}
              isViewMode={effectiveViewMode}
              cutoffPassed={cutoffPassed}
              limitExceeded={
                typeof advanceLimit === "number" &&
                parseFloat(advanceAmount) > advanceLimit
              }
              status={advance?.status || ""}
              advanceNo={savedAdvanceNo}
              onSuccess={onSuccess}
              employeeNo={employeeNo}
            />
          </form>
        </div>
        <div className="col-12 col-lg-4 col-xl-4 col-xxl-4">
          <VerticalProgressCard advance={advance ? advance : null} />
        </div>
      </div>
    </>
  );
}
