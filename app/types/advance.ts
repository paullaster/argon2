// export type AdvanceType =
//   | "Salary"
//   | "Operational"
//   | "Settlement"
//   | "Travel"
//   | "Advance";

export interface Advance {
  disbursed?: any;
  currencyCode: string;
  no?: string;
  applicationDate?: string;
  employeeName?: string;
  advanceType?: AdvanceType;
  applicationAmount?: number;
  status?: "Open" | "Pending Approval" | "Released" | "Pending Liquidation" | "Settled" | "Accounted" | "Rejected" | "Issued" | "Liquidation_x0020_Rejected" | "Liquidation Rejected" | "Surrendered" | "Partially Settled";
  documentStatus?: string;
  preferredDisbursementDate?: string;
  repaymentAmount?: number;
  repaymentInstallments?: number;
  [key: string]: any;
}

export interface SalaryAdvanceData extends Advance {
  paymentMethod?: string;
  currencyCode: string;
  accountNo?: string;
  bankCode?: string;
  employeeBranchCode?: string;
  mobilePhoneNo?: string;
  identificationDocumentNo?: string;
  chequeName?: string;
  swiftCode?: string;
  payrollPeriod?: string;
}

export interface ExpenseItem {
  expenseCode: string;
  unitCost: number;
  description?: string;
  operationCenter?: string;
  costCenter: string;
  project: string;
  Quantity: number;
  missionType: string;
  perdiemType: string;
  missionCountry: string;
  [key: string]: any;
}

export interface FormData {
  imprestType: string,
  Purpose: string;
  amountToPayHeader: number;
  currencyCode: string;
  paymentMethod: string;
  cashCollectionDate: string;
  cashHours: string;
  idPassportNumber: string;
  accountNo: string;
  bankCode: string;
  bankBranchCode: string;
  swiftCode: string;
  phoneNo: string;
  collectingAccountName: string;
  operationCenter?: string;
  costCenter: string;
  project: string;
  no?: string;
  [key: string]: any;
}

export type AdvanceTypeKey = "Salary" | "Other" | null;

export interface AdvanceType {
  title: string;
  key: AdvanceTypeKey;
  route?: string;
  [key: string]: any;
}

export interface AdvanceCount {
  open: number;
  pending: number;
  released: number;
  total: number;
}

export const PER_DIEM_TYPES = [
  "Full Board",
  "Half Board",
  "Bed & Breakfast",
  "Bed Only",
] as const;


export interface TemporaryLine {
  lineNo: string;
  expenseCode: string;
  expenseCurrencyAmount?: number;
  expenseDate: string;
  expenseCurrencyCode: string;
  missionType?: string;
  missionCountry?: string;
  Quantity?: number;
  perdiemType?: string;
  isTemporary: boolean;
  documentNo: string;
}