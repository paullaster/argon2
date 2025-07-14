import React, { useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { BillingItem, Requisition, RequisitionLine, UnitOfMeasure } from "@/app/types/requisition";
import FormSelect from "@/app/components/inputs/FormSelect";
import { formatCurrency } from "@/app/utils/helpers";
import FormNumberInput from "@/app/components/inputs/FormNumberInput";
import { useMySetups } from "@/app/context/SetupContext";
import { useBillingItemLogic } from "@/app/components/requisitions/hooks/useBillingItemLogic";
import { initializeBillingItem, resetBillingItem } from "@/app/components/requisitions/utils/billingItemUtils";

interface BillingItemsSectionProps {
  requisitionLines: RequisitionLine[];
  formData: Requisition;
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
                                                                   totalAmount,
                                                                   isReadOnly,
                                                                   handleRequisitionLineChange,
                                                                   getRequisitionLineAmount,
                                                                   addRequisitionLine,
                                                                   removeRequisitionLine,
                                                                 }) => {
  const {
    billingItems,
    billingItemCategories,
    unitsOfMeasure,
    itemUnitOfMeasures,
    fetchSetups,
  } = useMySetups();

  useEffect(() => {
    const loadSetups = async () => {
      try {
        await fetchSetups([
          "unitsOfMeasure",
          "itemUnitOfMeasures",
          "billingItems",
          "billingItemCategories",
        ]);
      } catch (error: any) {
        console.error("Dimensions fetching error:", error);
      }
    };

    loadSetups();
  }, [fetchSetups]);
  return (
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

      <div className="d-none d-lg-block">
        <table className="table table-bordered mb-0 align-middle">
          <thead className="table-light">
          <tr>
            <th style={{width: "20%"}}>Category</th>
            <th style={{width: "20%"}}>Item</th>
            <th style={{width: "20%"}}>Units</th>
            <th style={{width: "10%"}}>Quantity</th>
            <th style={{width: "10%"}}>Unit Cost</th>
            <th style={{width: "10%"}}>Amount</th>
            {!isReadOnly && (
              <th>Actions</th>
            )}
          </tr>
          </thead>
          <tbody>
          {requisitionLines.map((line, idx) => (
            <BillingItemRow
              key={idx}
              line={line}
              idx={idx}
              isReadOnly={isReadOnly}
              billingItemCategories={billingItemCategories}
              billingItems={billingItems}
              unitsOfMeasure={unitsOfMeasure}
              itemUnitOfMeasures={itemUnitOfMeasures}
              handleRequisitionLineChange={handleRequisitionLineChange}
              getRequisitionLineAmount={getRequisitionLineAmount}
              removeRequisitionLine={removeRequisitionLine}
            />
          ))}
          </tbody>
          <tfoot className="bg-light">
          <tr>
            <td>Total Amount</td>
            <td colSpan={6} className="text-end">
              {formatCurrency(totalAmount, formData.currencyCode)}
            </td>
          </tr>
          </tfoot>
        </table>
      </div>

      <div className="d-block d-lg-none">
        {requisitionLines.map((line, idx) => (
          <BillingItemCard
            key={idx}
            line={line}
            idx={idx}
            isReadOnly={isReadOnly}
            billingItemCategories={billingItemCategories}
            billingItems={billingItems}
            unitsOfMeasure={unitsOfMeasure}
            itemUnitOfMeasures={itemUnitOfMeasures}
            handleRequisitionLineChange={handleRequisitionLineChange}
            getRequisitionLineAmount={getRequisitionLineAmount}
            removeRequisitionLine={removeRequisitionLine}
          />
        ))}

        <div className="card mt-3">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <strong>Total Amount:</strong>
              <span>{formatCurrency(totalAmount, formData.currencyCode)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface BillingItemRowProps {
  line: RequisitionLine;
  idx: number;
  isReadOnly: boolean;
  billingItemCategories: any[];
  billingItems: BillingItem[];
  unitsOfMeasure: UnitOfMeasure[];
  itemUnitOfMeasures: UnitOfMeasure[];
  handleRequisitionLineChange: (
    index: number,
    field: keyof RequisitionLine,
    value: any
  ) => void;
  getRequisitionLineAmount: (unitCost: number, quantity: number) => string;
  removeRequisitionLine: (index: number, line: RequisitionLine) => void;
}

const BillingItemRow: React.FC<BillingItemRowProps> = ({
                                                         line,
                                                         idx,
                                                         isReadOnly,
                                                         billingItemCategories,
                                                         billingItems,
                                                         unitsOfMeasure,
                                                         itemUnitOfMeasures,
                                                         handleRequisitionLineChange,
                                                         getRequisitionLineAmount,
                                                         removeRequisitionLine,
                                                       }) => {
  const { filteredBillingItems, filteredUnitsOfMeasure } = useBillingItemLogic(
    line,
    billingItems,
    unitsOfMeasure,
    itemUnitOfMeasures
  );
  return (
    <tr key={idx}>
      <td>
        <FormSelect
          value={line.commodityCategory}
          onChange={(value) => {
            handleRequisitionLineChange(idx, "commodityCategory", value);
            resetBillingItem(idx, handleRequisitionLineChange);
          }}
          options={billingItemCategories.map((category) => ({
            code: category.code,
            description: category.description,
          }))}
          required
          disabled={isReadOnly}
          styles="mb-0"
          isSearchable={true}
        />
      </td>
      <td>
        <FormSelect
          value={line.billingItemCode}
          onChange={(value) => {
            handleRequisitionLineChange(idx, "billingItemCode", value);
            initializeBillingItem(idx, value, filteredBillingItems, handleRequisitionLineChange);
          }}
          options={filteredBillingItems.map((item) => ({
            code: item.billingItem,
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
            handleRequisitionLineChange(idx, "unitOfMeasure", value)
          }
          options={filteredUnitsOfMeasure.map((item) => ({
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
          onChange={(value) =>
            handleRequisitionLineChange(idx, "quantity", value)
          }
          required
          disabled={isReadOnly}
          styles="mb-0"
        />
      </td>
      <td>
        <FormNumberInput
          value={line.unitCost}
          onChange={(value) =>
            handleRequisitionLineChange(idx, "unitCost", value)
          }
          required
          disabled={isReadOnly}
          styles="mb-0"
        />
      </td>
      <td>{getRequisitionLineAmount(line.unitCost, line.quantity)}</td>
      {!isReadOnly && (
        <td>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => removeRequisitionLine(idx, line)}
          >
            <Trash2 size={16} />
          </button>
        </td>
      )}
    </tr>
  );
};

interface BillingItemCardProps {
  line: RequisitionLine;
  idx: number;
  isReadOnly: boolean;
  billingItemCategories: any[];
  billingItems: BillingItem[];
  unitsOfMeasure: UnitOfMeasure[];
  itemUnitOfMeasures: UnitOfMeasure[];
  handleRequisitionLineChange: (
    index: number,
    field: keyof RequisitionLine,
    value: any
  ) => void;
  getRequisitionLineAmount: (unitCost: number, quantity: number) => string;
  removeRequisitionLine: (index: number, line: RequisitionLine) => void;
}

const BillingItemCard: React.FC<BillingItemCardProps> = ({
                                                         line,
                                                         idx,
                                                         isReadOnly,
                                                         billingItemCategories,
                                                         billingItems,
                                                         unitsOfMeasure,
                                                         itemUnitOfMeasures,
                                                         handleRequisitionLineChange,
                                                         getRequisitionLineAmount,
                                                         removeRequisitionLine,
                                                       }) => {
  const { filteredBillingItems, filteredUnitsOfMeasure } = useBillingItemLogic(
    line,
    billingItems,
    unitsOfMeasure,
    itemUnitOfMeasures
  );
  return (
    <div className="card mb-3 border border-gray">
      <div className="card-body">
        <div className="row g-3">
          <div className="col-lg-6 col-sm-12">
            <FormSelect
              label="Category"
              value={line.commodityCategory}
              onChange={(value) => {
                handleRequisitionLineChange(idx, "commodityCategory", value);
                resetBillingItem(idx, handleRequisitionLineChange);
              }}
              options={billingItemCategories.map((category) => ({
                code: category.code,
                description: category.description,
              }))}
              required
              disabled={isReadOnly}
              styles="mb-0"
              isSearchable={true}
            />
          </div>

          <div className="col-lg-6 col-sm-12">
            <FormSelect
              label="Billing Item"
              value={line.billingItemCode}
              onChange={(value) => {
                handleRequisitionLineChange(idx, "billingItemCode", value);
                initializeBillingItem(idx, value, filteredBillingItems, handleRequisitionLineChange);
              }}
              options={filteredBillingItems.map((item) => ({
                code: item.billingItem,
                description: item.description,
              }))}
              required
              disabled={isReadOnly}
              styles="mb-0"
              isSearchable={true}
            />
          </div>
          <div className="col-lg-6 col-sm-12">
            <FormSelect
              label="Unit of Measure"
              value={line.unitOfMeasure}
              onChange={(value) =>
                handleRequisitionLineChange(idx, "unitOfMeasure", value)
              }
              options={filteredUnitsOfMeasure.map((item) => ({
                code: item.code,
                description: item.displayName,
              }))}
              required
              disabled={isReadOnly}
              styles="mb-0"
              isSearchable={true}
            />
          </div>
          <div className="col-lg-6 col-sm-12">
            <FormNumberInput
              label="Quantity"
              value={line.quantity}
              onChange={(value) =>
                handleRequisitionLineChange(idx, "quantity", value)
              }
              required
              disabled={isReadOnly}
              styles="mb-0"
            />
          </div>
          <div className="col-lg-6 col-sm-12">
            <FormNumberInput
              label="Unit Cost"
              value={line.unitCost}
              onChange={(value) =>
                handleRequisitionLineChange(idx, "unitCost", value)
              }
              required
              disabled={isReadOnly}
              styles="mb-0"
            />
          </div>
          <div className="col-lg-6 col-sm-12">
            <div className="d-flex flex-column">
              <div className="mb-1">Amount</div>
              <div className="p-2 bg-light rounded">{getRequisitionLineAmount(line.unitCost, line.quantity)}</div>
            </div>
          </div>
          {!isReadOnly && (
            <div className="col-12 text-end">
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() => removeRequisitionLine(idx, line)}
              >
                <Trash2 size={16} className="me-1" />
                Remove Item
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BillingItemsSection;