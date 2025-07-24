import { RequisitionLine } from "@/app/types/requisition";

export const resetBillingItem = (
  index: number,
  handleChange: (index: number, field: keyof RequisitionLine, value: any) => void
) => {
  handleChange(index, 'billingItemCode', '');
  handleChange(index, 'unitOfMeasure', '');
};

export const initializeBillingItem = (
  index: number,
  billingItemCode: string,
  filteredBillingItems: any[],
  handleChange: (index: number, field: keyof RequisitionLine, value: any) => void
) => {
  const billingItem = filteredBillingItems.find(
    (item) => item.billingItem === billingItemCode
  );

  if (billingItem) {
    handleChange(index, "unitCost", billingItem.unitCost);
    handleChange(index, "unitOfMeasure", billingItem.unitOfMeasure);
  }
};