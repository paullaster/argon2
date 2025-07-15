export interface Requisition {
  id?: string;
  no?: string;
  documentType: string;
  requestedBy: string;
  requestedFor: string;
  dueDate: string;
  title: string;
  description: string;
  locationCode?: string;
  currencyCode: string;
  status?: string;
  urgent: boolean;
  urgencyReasons?: string;
  globalDimension1Code?: string;
  globalDimension2Code?: string;
  globalDimension3Code?: string;
  globalDimension4Code?: string;
  budgetCode?: string;
  projectCode?: string;
  oneClickRequisition: boolean;
  leadTime?: number;
  [key: string]: any;
}

export interface RequisitionLine {
  id?: string;
  lineNo?: number,
  documentType: string;
  documentNo: string;
  billingItemCode: string;
  commodityCategory: string;
  description?: string;
  quantity: number;
  unitCost: number;
  unitOfMeasure: string;
  locationCode?: string;
  globalDimension1Code?: string;
  globalDimension2Code?: string;
  globalDimension3Code?: string;
  globalDimension4Code?: string;
  [key: string]: any;
}

export interface Statistics {
  totalRequisitions: number;
  totalOpenRequisitions: number;
  totalPendingApprovalRequisitions: number;
  totalReleasedRequisitions: number;
  totalUserRequisitions: number;
  totalPurchaseRequisitions: number;
  totalStoreRequisitions: number;
}

export interface BillingItem {
  category: string;
  billingItem: string;
  description: string;
  unitCost: number;
  oneClickItem: boolean;
  unitOfMeasure: string;
  type: string;
  quantity?: number;
  [key: string]: any;
}

export interface UnitOfMeasure {
  code: string;
  displayName: string;
  [key: string]: any;
}

export interface Attachment {
  fileName: string;
  base64?: string;
  tableID?: number;
  no?: string;
  documentType?: string;
  lineNo?: number;
  id?: number;
  [key: string]: any;
}

export type FormAction = "save" | "submit";

export const INITIAL_REQUEST: Requisition = {
  id: "",
  no: "",
  documentType: "Purchase Requisition",
  requestedBy: "",
  requestedFor: "",
  dueDate: "",
  title: "",
  description: "",
  locationCode: "",
  currencyCode: "",
  urgent: false,
  urgencyReasons: "",
  globalDimension1Code: "",
  globalDimension2Code: "",
  globalDimension3Code: "",
  globalDimension4Code: "",
  oneClickRequisition: false,
  budgetCode: "",
  projectCode: "",
}

export const INITIAL_REQUEST_LINE: RequisitionLine = {
  id: "",
  lineNo: undefined,
  documentType: "Purchase Requisition",
  documentNo: "",
  billingItemCode: "",
  commodityCategory: "",
  quantity: 1,
  unitCost: 0,
  unitOfMeasure: "",
  locationCode: "",
  globalDimension1Code: "",
  globalDimension2Code: "",
  globalDimension3Code: "",
  globalDimension4Code: "",
}

export const REQUEST_FOR_OPTIONS = [
  { code: "myself", description: "Myself" },
  { code: "another", description: "Another employee" },
]

export interface FilterState {
  search: string;
  documentType: string;
  orderDate: string | null;
}