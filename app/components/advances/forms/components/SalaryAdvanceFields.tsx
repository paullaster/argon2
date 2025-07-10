"use client";

import React, { useMemo } from "react";

interface Props {
  advanceAmount: string;
  setAdvanceAmount: (v: string) => void;
  paymentMethod: string;
  setPaymentMethod: (v: string) => void;
  currency: string;
  setCurrency: (v: string) => void;
  currencies: any[];
  paymentMethods: any[];
  advanceLimit: number | null | undefined;
  isLimitLoading: boolean;
  isViewMode: boolean;
  status?: string;
}

export default function SalaryAdvanceFields({
  advanceAmount,
  setAdvanceAmount,
  paymentMethod,
  setPaymentMethod,
  currency,
  setCurrency,
  currencies,
  paymentMethods,
  advanceLimit,
  isLimitLoading,
  isViewMode,
  status = "",
}: Props) {
  const isKES = currency === "KES";
  const currencyChosen = currency !== "";

  const isDisabled =
    isViewMode || status === "Pending Approval" || status === "Released";

  const readOnlyStyle =
    !["Open", ""].includes(status) || isDisabled
      ? { backgroundColor: "#f1f1f1", color: "#6b7280", cursor: "not-allowed" }
      : {};

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedCurrency = e.target.value;
    setCurrency(selectedCurrency);

    if (!paymentMethods.length) {
      console.log("⏳ paymentMethods not loaded yet – skipping update");
      return;
    }

    const allowCash =
      selectedCurrency === "KES" ||
      selectedCurrency === "EUR" ||
      selectedCurrency === "";

    const validPaymentMethods = paymentMethods.filter((pm) => {
      if (pm.type === "Mpesa" && selectedCurrency !== "KES") return false;
      if (pm.type === "Cash" && !allowCash) return false;
      return true;
    });

    const currentStillValid = validPaymentMethods.some(
      (pm) => pm.code === paymentMethod
    );

    if (!currentStillValid && validPaymentMethods.length > 0) {
      setPaymentMethod(validPaymentMethods[0].code);
    } else {
      console.log("✅ Retaining payment method:", paymentMethod);
    }
  };

  const filteredPaymentMethods = useMemo(() => {
    if (!currencyChosen) return [];

    const allowCash =
      currency === "KES" || currency === "EUR" || currency === "";

    return paymentMethods.filter((pm) => {
      if (pm.type === "Mpesa" && currency !== "KES") return false;
      if (pm.type === "Cash" && !allowCash) return false;
      return true;
    });
  }, [currency, currencyChosen, paymentMethods]);

  return (
    <div className="row">
      <div className="col-12 col-md-6 col-lg-4 mb-3">
        <label htmlFor="currency" className="form-label">
          Currency <span className="text-danger">*</span>
        </label>
        <select
          id="currency"
          className="form-select"
          value={currency}
          onChange={handleCurrencyChange}
          disabled={isDisabled}
          required
          style={readOnlyStyle}
        >
          <option value="">-- Select Currency --</option>
          {currencies
            .filter((currencies) => !currencies.isPayrollCurrency)
            .map((c) => (
              <option key={c.code} value={c.code}>
                {c.description}
              </option>
            ))}
        </select>

        {["EUR", "USD"].includes(currency) && (
          <div className="mt-1 small text-warning">
            ⚠ Note: {currency} conversion rate at deduction may vary from
            disbursement rate.
          </div>
        )}
      </div>

      <div className="col-12 col-md-6 col-lg-4 mb-3">
        <label htmlFor="AdvanceAmount" className="form-label">
          Advance Amount <span className="text-danger">*</span>
        </label>
        <input
          id="AdvanceAmount"
          type="number"
          className="form-control"
          placeholder="Enter Advance Amount"
          value={advanceAmount}
          onChange={(e) => setAdvanceAmount(e.target.value)}
          required
          disabled={isDisabled}
          style={readOnlyStyle}
        />
        {typeof advanceLimit === "number" && (
          <div className="mt-1 small">
            <strong className="text-info">Advance Limit:</strong>{" "}
            {isKES ? "KES" : currency || "N/A"} {advanceLimit.toLocaleString()}
            {parseFloat(advanceAmount) > advanceLimit && (
              <div className="text-danger mt-1">
                Amount exceeds allowed limit!
              </div>
            )}
          </div>
        )}
        {isLimitLoading && (
          <div className="mt-1 small text-muted d-flex align-items-center gap-2">
            <span
              className="spinner-border spinner-border-sm"
              style={{ width: "0.8rem", height: "0.8rem" }}
            />
            Calculating limit...
          </div>
        )}
      </div>

      <div className="col-12 col-md-6 col-lg-4 mb-3">
        <label htmlFor="payment-method" className="form-label">
          Payment Method <span className="text-danger">*</span>
        </label>
        <select
          id="payment-method"
          className="form-select"
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value)}
          disabled={isDisabled || !currencyChosen}
          required
          style={readOnlyStyle}
        >
          <option value="">-- Select Payment Method --</option>
          {filteredPaymentMethods.filter(payment => payment.isAdvance).map((pm) => (
            <option key={pm.code} value={pm.code}>
              {pm.description}
            </option>
          ))}
        </select>

        {paymentMethods
          .find((pm) => pm.code === paymentMethod)
          ?.type?.toLowerCase?.()
          .includes("bank") && (
          <div className="mt-1 small text-warning">
            ⚠ Note: Only one bank payment request will be processed per month.
          </div>
        )}
      </div>
    </div>
  );
}
