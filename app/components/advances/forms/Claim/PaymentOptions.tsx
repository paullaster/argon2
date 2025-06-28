import { Loader2 } from "lucide-react";
import MpesaDetails from "../components/MpesaDetails";
import BankDetails from "../components/BankDetails";
import CashDetails from "../components/CashDetails";

export default function PaymentOptions({
  currencyCode,
  setCurrencyCode,
  paymentMethod,
  setPaymentMethod,
  currencies,
  paymentMethods,
  selectedMethod,
  isEditable,
  phone,
  setPhone,
  idNumber,
  setIdNumber,
  // Bank props
  accountNo,
  setAccountNo,
  bank,
  setBank,
  branch,
  setBranch,
  chequeName,
  setChequeName,
  swiftCode,
  setSwiftCode,
  banks,
  filteredBranches,
  // Cash props
  collectionDate,
  setCollectionDate,
  cashHour,
  setCashHour,
  cashHourOptions,
  status,
  loading,
  onManualBankChange,
}: {
  currencyCode: string;
  setCurrencyCode: (value: string) => void;
  paymentMethod: string;
  setPaymentMethod: (value: string) => void;
  currencies: any[];
  paymentMethods: any[];
  selectedMethod: any;
  isEditable: boolean;
  phone: string;
  setPhone: (value: string) => void;
  idNumber: string;
  setIdNumber: (value: string) => void;
  accountNo: string;
  setAccountNo: (value: string) => void;
  bank: string;
  setBank: (value: string) => void;
  branch: string;
  setBranch: (value: string) => void;
  chequeName: string;
  setChequeName: (value: string) => void;
  swiftCode: string;
  setSwiftCode: (value: string) => void;
  banks: any[];
  filteredBranches: any[];
  collectionDate: string;
  setCollectionDate: (value: string) => void;
  cashHour: string;
  setCashHour: (value: string) => void;
  cashHourOptions: any[];
  status?: string;
  loading?: boolean;
  onManualBankChange?: () => void;
}) {
  // Check if critical data is still loading
  const isDataLoading = loading || !currencies.length || !paymentMethods.length;

  if (isDataLoading) {
    return (
      <div className="text-center py-3">
        <Loader2 size={20} className="text-primary animate-spin mb-2" />
        <p className="text-muted small mb-0">Loading payment options...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="row mb-3">
        <div className="col-md-6">
          <label className="form-label fw-medium">Currency Code *</label>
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
              .filter((c: any) => !c.isGlobalCurrency && c.code !== "KES")
              .map((c: any) => (
                <option key={c.code} value={c.code}>
                  {c.description}
                </option>
              ))}
          </select>
        </div>
        <div className="col-md-6">
          <label className="form-label fw-medium">Payment Method *</label>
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
                if (pm.type === "Cash" && !allowCash) return false;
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
          status={status}
          onManualBankChange={onManualBankChange}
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
          status={status}
        />
      )}
    </div>
  );
}
