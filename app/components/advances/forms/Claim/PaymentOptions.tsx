import { Loader2, AlertCircle, Info } from "lucide-react";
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
                                         accountNo,
                                         setAccountNo,
                                         bank,
                                         setBank,
                                         bankName,
                                         setBankName,
                                         branch,
                                         setBranch,
                                         branchName,
                                         setBranchName,
                                         chequeName,
                                         setChequeName,
                                         swiftCode,
                                         setSwiftCode,
                                         banks,
                                         filteredBranches,
                                         // Cash props
                                         cashCollectionDate,
                                         setCollectionDate,
                                         cashHour,
                                         setCashHour,
                                         cashHourOptions,
                                         status,
                                         loading,
                                         onManualBankChange,
                                         // API completion states
                                         currenciesApiCompleted = false,
                                         paymentMethodsApiCompleted = false,
                                         banksApiCompleted = false,
                                         employeeBanksApiCompleted = false,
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
  bankName: string;
  setBankName: (value: string) => void;
  branch: string;
  setBranch: (value: string) => void;
  branchName: string;
  setBranchName: (value: string) => void;
  chequeName: string;
  setChequeName: (value: string) => void;
  swiftCode: string;
  setSwiftCode: (value: string) => void;
  banks: any[];
  filteredBranches: any[];
  cashCollectionDate: string;
  setCollectionDate: (value: string) => void;
  cashHour: string;
  setCashHour: (value: string) => void;
  cashHourOptions: any[];
  status?: string;
  loading?: boolean;
  onManualBankChange?: () => void;
  currenciesApiCompleted?: boolean;
  paymentMethodsApiCompleted?: boolean;
  banksApiCompleted?: boolean;
  employeeBanksApiCompleted?: boolean;
}) {
  const isStillLoading =
    loading || !currenciesApiCompleted || !paymentMethodsApiCompleted;

  if (isStillLoading) {
    return (
      <div className="text-center py-3">
        <Loader2 size={20} className="text-primary animate-spin mb-2"/>
        <p className="text-muted small mb-0">Loading payment options...</p>
      </div>
    );
  }

  const EmptyStateAlert = ({
                             title,
                             message,
                             type = "info",
                           }: {
    title: string;
    message: string;
    type?: "info" | "warning";
  }) => (
    <div
      className={`alert alert-${
        type === "warning" ? "warning" : "info"
      } py-2 px-3 mb-2`}
    >
      <div className="d-flex align-items-center">
        {type === "warning" ? (
          <AlertCircle size={16} className="me-2 text-warning"/>
        ) : (
          <Info size={16} className="me-2 text-info"/>
        )}
        <div>
          <small className="fw-medium">{title}</small>
          <br/>
          <small className="text-muted">{message}</small>
        </div>
      </div>
    </div>
  );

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
              .filter((c: any) => c.code !== "KES")
              .map((c: any) => (
                <option key={c.code} value={c.code}>
                  {c.description}
                </option>
              ))}
          </select>

          {currenciesApiCompleted && currencies.length === 0 && (
            <EmptyStateAlert
              title="Limited Currency Options"
              message="Only Kenyan Shilling (KES) is currently available."
            />
          )}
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
                const isUSD = currencyCode === "USD";
                const isEUR = currencyCode === "EUR";
                const isEmpty = currencyCode === "";
                if (pm.type === "Mpesa" && !isKES) return false;
                if (pm.type === "Cash" && !isKES && !isEUR && !isUSD && !isEmpty)
                  return false;
                // if (isUSD && (pm.type === "Mpesa" || pm.type === "Cash"))
                //   return false;

                return true;
              })
              .map((pm: any) => (
                <option key={pm.code} value={pm.code}>
                  {pm.description}
                </option>
              ))}
          </select>

          {/* Show warning if no payment methods available */}
          {paymentMethodsApiCompleted && paymentMethods.length === 0 && (
            <div className="my-3">
              <EmptyStateAlert
                title="No Payment Methods"
                message="No payment methods are currently configured. Please contact system administrator."
                type="warning"
              />
            </div>
          )}
        </div>
      </div>

      {/* Show payment method details even if some secondary data is still loading */}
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
        <div>
          <BankDetails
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
            paymentMethod={paymentMethod}
            banks={banks}
            filteredBranches={filteredBranches}
            isViewMode={!isEditable}
            status={status}
            onManualBankChange={onManualBankChange}
            addOther={true}
          />
          {!banksApiCompleted && (
            <div className="text-center py-2">
              <Loader2 size={16} className="text-primary animate-spin me-2"/>
              <small className="text-muted">Loading bank options...</small>
            </div>
          )}
          {banksApiCompleted && banks.length === 0 && (
            <EmptyStateAlert
              title="No Banks Available"
              message="No banks are currently configured in the system. You may need to enter bank details manually."
              type="warning"
            />
          )}

          {/* Show employee bank loading state */}
          {selectedMethod?.type?.includes("Bank") &&
            !employeeBanksApiCompleted && (
              <div className="text-center py-2">
                <Loader2 size={16} className="text-primary animate-spin me-2"/>
                <small className="text-muted">
                  Loading your saved bank details...
                </small>
              </div>
            )}
        </div>
      )}

      {selectedMethod?.type === "Cash" && (
        <div>
          <CashDetails
            cashCollectionDate={cashCollectionDate}
            setCollectionDate={setCollectionDate}
            cashHour={cashHour}
            setCashHour={setCashHour}
            cashHourOptions={cashHourOptions}
            isViewMode={!isEditable}
            status={status}
          />
          {cashHourOptions.length === 0 && (
            <EmptyStateAlert
              title="No Collection Hours"
              message="No cash collection hours are configured. Please contact administration."
              type="warning"
            />
          )}
        </div>
      )}
    </div>
  );
}
