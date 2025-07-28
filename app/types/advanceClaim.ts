export interface AdvanceClaim {
  no: string;
  documentType: string;
  postingDate: string;
  pettyCashType: string;
  documentDate: string;
  accountNo: string;
  description: string;
  referenceNo: string;
  payeeName: string;
  currencyCode: string;
  shortcutDimension1Code: string;
  shortcutDimension2Code: string;
  shortcutDimension3Code: string;
  shortcutDimension4Code: string;
  status: string;
  totalAmount: number;
  employeeNo: string;
  employeeName: string;
  applicationDate?: string;
  paymentMethod?: string;
  posted: boolean;

  // Bank details
  bankCode?: string;
  bankName?: string;
  collectingAccountNo?: string;
  bankBranchCode?: string;
  bankBranchName?: string;
  collectingAccountName?: string;
  swiftCode?: string;

  // Mpesa details
  phoneNo?: string;
  idPassportNumber?: string;

  // Cash details
  cashCollectionDate?: string;
  cashHours?: string;
}
