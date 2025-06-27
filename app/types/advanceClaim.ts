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
}
