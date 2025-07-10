import React from "react";
import { Plus, Trash2 } from "lucide-react";
import { Requisition, RequisitionLine } from "@/app/types/requisition";
import FormSelect from "@/app/components/inputs/FormSelect";
import { formatCurrency } from "@/app/utils/helpers";
import FormNumberInput from "@/app/components/inputs/FormNumberInput";

interface BillingItemsSectionProps {
  requisitionLines: RequisitionLine[];
  formData: Requisition;
  billingItems: any[];
  unitsOfMeasure: any[];
  totalAmount: number;
  isReadOnly: boolean;
  handleRequisitionLineChange: (
    index: number,
    field: keyof RequisitionLine,
    value: any
  ) => void;
  getRequisitionLineAmount: (unitCost: number, quantity: number) => string;
  addRequisitionLine: () => void;
  removeRequisitionLine: (index: number, line: RequisitionLine) => void;
}

const BillingItemsSection: React.FC<BillingItemsSectionProps> = ({
                                                                   requisitionLines,
                                                                   formData,
                                                                   billingItems,
                                                                   unitsOfMeasure,
                                                                   totalAmount,
                                                                   isReadOnly,
                                                                   handleRequisitionLineChange,
                                                                   getRequisitionLineAmount,
                                                                   addRequisitionLine,
                                                                   removeRequisitionLine,
                                                                 }) => (
  <div className="mb-3">
    <div
      className="p-2 mb-3 bg-light d-flex justify-content-between align-items-center"
      style={{background: "#f43434"}}
    >
      <h5 className="mb-0 text-dark">Billing Items</h5>
      {!isReadOnly && (
        <button
          type="button"
          className="btn btn-success d-flex align-items-center gap-1"
          onClick={addRequisitionLine}
        >
          <Plus size={16}/>
          Add Billing Item
        </button>
      )}
    </div>

    <div className="table-responsive">
      <table className="table table-bordered mb-0 align-middle">
        <thead className="table-light">
        <tr>
          <th className="w-25">Item</th>
          <th className="w-25">Units</th>
          <th>Quantity</th>
          <th>Unit Cost</th>
          <th>Amount</th>
          {!isReadOnly && (
            <th>Actions</th>
          )}
        </tr>
        </thead>
        <tbody>
        {requisitionLines.map((line, idx) => (
          <tr key={idx}>
            <td>
              <FormSelect
                value={line.billingItemCode}
                onChange={(value) => {
                  const selectedItem = billingItems.find(item => item.code === value);
                  handleRequisitionLineChange(idx, "billingItemCode", value);
                  if (selectedItem) {
                    handleRequisitionLineChange(idx, "unitCost", selectedItem.unitCost);
                    handleRequisitionLineChange(idx, "unitOfMeasure", selectedItem.unitOfMeasure);
                  }
                }}
                options={billingItems.map((item) => ({
                  code: item.code,
                  description: item.description,
                }))}
                required
                disabled={isReadOnly}
                styles="mb-0"
                isSearchable={true}
              />
            </td>
            <td>
              <FormSelect
                value={line.unitOfMeasure}
                onChange={(value) =>
                  handleRequisitionLineChange(
                    idx,
                    "unitOfMeasure",
                    value
                  )
                }
                options={unitsOfMeasure.map((item) => ({
                  code: item.code,
                  description: item.displayName,
                }))}
                required
                disabled={isReadOnly}
                styles="mb-0"
                isSearchable={true}
              />
            </td>
            <td>
              <FormNumberInput
                value={line.quantity}
                onChange={(value) => handleRequisitionLineChange(idx, "quantity", value)}
                required
                disabled={isReadOnly}
                styles="mb-0"
              />
            </td>
            <td>
              <FormNumberInput
                value={line.unitCost}
                onChange={(value) =>
                  handleRequisitionLineChange(
                    idx,
                    "unitCost",
                    value
                  )
                }
                required
                disabled={isReadOnly}
                styles="mb-0"
              />
            </td>
            <td>
              {getRequisitionLineAmount(line.unitCost, line.quantity)}
            </td>
            {!isReadOnly && (
              <td>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-danger"
                  onClick={() => removeRequisitionLine(idx, line)}
                >
                  <Trash2 size={16}/>
                </button>
              </td>
            )}
          </tr>
        ))}
        </tbody>
        <tfoot className="bg-light">
        <tr>
          <td>Total Amount</td>
          <td colSpan={5} className="text-end">
            {formatCurrency(totalAmount, formData.currencyCode)}
          </td>
        </tr>
        </tfoot>
      </table>
    </div>
  </div>
);

export default BillingItemsSection;