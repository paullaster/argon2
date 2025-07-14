import { useMemo } from "react";
import { BillingItem, RequisitionLine, UnitOfMeasure } from "@/app/types/requisition";

export const useBillingItemLogic = (
  line: RequisitionLine,
  billingItems: BillingItem[],
  unitsOfMeasure: UnitOfMeasure[],
  itemUnitOfMeasures: UnitOfMeasure[]
) => {
  const filteredBillingItems = useMemo(() => {
    if (!line.commodityCategory) return [];
    return billingItems.filter((item) => item.category === line.commodityCategory);
  }, [billingItems, line.commodityCategory]);

  const filteredUnitsOfMeasure = useMemo(() => {
    const billingItem = billingItems.find(
      (item) => item.billingItem === line.billingItemCode
    );

    if (!billingItem) return [];
    if (billingItem.type !== 'Item') return unitsOfMeasure;
    return itemUnitOfMeasures.filter((unit) => unit.itemNo === billingItem.no);
  }, [billingItems, itemUnitOfMeasures, line.billingItemCode, unitsOfMeasure]);

  return {
    filteredBillingItems,
    filteredUnitsOfMeasure
  };
};