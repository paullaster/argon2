"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { BillingItem, INITIAL_REQUEST, REQUEST_FOR_OPTIONS, Requisition } from "@/app/types/requisition";
import {
  employeeName,
  formatCurrency,
  formatNumber,
  pickKeys,
  removeNullAndUndefinedFromObject
} from "@/app/utils/helpers";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import { codeUnit, createResource, getResource } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import { toast } from "react-toastify";
import { useMySetups } from "@/app/context/SetupContext";
import FormInput from "@/app/components/inputs/FormInput";
import FormSelect from "@/app/components/inputs/FormSelect";
import DimensionsInput from "@/app/components/inputs/DimensionsInput";

interface PreApprovedItemsFormProps {
  items: BillingItem[],
  onSubmit: () => void,
  onClose: () => void,
}

const QuickItemsForm: React.FC<PreApprovedItemsFormProps> = ({items, onSubmit, onClose}) => {
  const { loading, actions } = usePageLoader();
  const { dispatcher } = actions;
  const {data: session} = useSession();
  const [formData, setFormData] = useState<Requisition>({
    ...INITIAL_REQUEST,
    requisitionLines: []
  });
  const [requestFor, setRequestFor] = useState("myself");
  const isReadOnly = false;
  const minDate = format(new Date(), 'yyyy-MM-dd');

  const {
    employees,
    fetchSetups,
  } = useMySetups();

  const initializeFormData = useCallback(() => {
    const requisition = {
      documentType: "Store Requisition",
      requestedBy: session?.user?.profile?.no,
      requestedFor: session?.user?.profile?.no,
      globalDimension1Code: session?.user?.profile?.shortcutDimension1Code,
      globalDimension2Code: session?.user?.profile?.shortcutDimension2Code,
      globalDimension3Code: session?.user?.profile?.shortcutDimension3Code,
      globalDimension4Code: session?.user?.profile?.shortcutDimension4Code,
      title: "Request for " + items.map(item => item.description).join(', '),
      description: "Request for " + items.map(item => item.description).join(', '),
      dueDate: format(new Date(), 'yyyy-MM-dd'),
      urgent: true,
      urgencyReasons: "Quick items",
      oneClickRequisition: true,
    };

    setFormData(prevState => ({...prevState, ...requisition}));
  }, [items, session?.user?.profile]);

  useEffect(() => {
    const initialize = async () => {
      try {
        await fetchSetups(["employees"]);
        initializeFormData();
      } catch (error: any) {
        console.error("Initialization error:", error);
      }
    };

    initialize();
  }, [fetchSetups, initializeFormData]);

  const totalQuantity = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + (item.unitCost * item.quantity), 0),
    [items]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: true, message: "Saving request" },
      });

      const strippedPayload = removeNullAndUndefinedFromObject(formData);
      const payload = pickKeys(strippedPayload, Object.keys(INITIAL_REQUEST));
      const finalPayload = {
        ...payload,
        requisitionLines: prepareRequisitionLines(items, payload)
      }

      if (finalPayload.requisitionLines.some(line => line.unitCost === 0)) {
        throw new Error('An item cannot be submitted with zero unit cost.');
      }

      const res = await createResource("requisitions", { data: finalPayload });

      if (res.error) {
        throw new Error(res.error.message);
      }

      const lines = await loadRequisitionLines(res.no);

      setFormData((prev) => ({...prev, ...res, requisitionLines: lines}));

      const approvalRes = await codeUnit("sendRequisitionForApproval", {
        data: {headerNo: res.no},
      });

      if (approvalRes.error) throw new Error(approvalRes.error.message);

      onSubmit();
      toast.success(`Requisition ${res.no} submitted successfully`);
    } catch (error: any) {
      Swal.fire("Error submitting request", error.message, "error");
    } finally {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: false, message: "" },
      });
    }
  };

  const prepareRequisitionLines = (
    items: BillingItem[],
    requisition: Record<string, any>
  ) => {
    return items.map((item) => ({
      documentType: requisition.documentType,
      billingItemCode: item.billingItem,
      commodityCategory: item.category,
      quantity: item.quantity,
      unitCost: item.unitCost,
      unitOfMeasure: item.unitOfMeasure,
      globalDimension1Code: requisition.globalDimension1Code,
      globalDimension2Code: requisition.globalDimension2Code,
      globalDimension3Code: requisition.globalDimension3Code,
      globalDimension4Code: requisition.globalDimension4Code,
    }));
  };

  const handleFormChange = (field: keyof Requisition, value: any) => {
    setFormData((prev) => ({...prev, [field]: value}));
  };

  const loadRequisitionLines = useCallback(async (requisitionNo: string) => {
    const res = await getResource("requisitionLines", {
      params: {
        filters: {documentNo: requisitionNo},
      },
    });

    if (res.error) throw new Error(res.error.message);

    return res.value;
  }, []);

  return (
    <div className="container-fluid d-flex flex-column">
      <form onSubmit={handleSubmit} className="row flex-grow-1">
        <div className="col-md-9">
          <div className="row">
            <div className="col-md-12">
              <div className="row">
                <div className="col-md-12 mb-2">
                  <FormInput
                    label="Description"
                    value={formData.description}
                    onChange={(value) => handleFormChange("description", value)}
                    placeholder="Enter brief description"
                    required
                    disabled={isReadOnly}
                  />
                </div>

                <div className="col-md-4 mb-2">
                  <FormSelect
                    label="Who are you requesting for?"
                    value={requestFor}
                    onChange={setRequestFor}
                    options={REQUEST_FOR_OPTIONS}
                    required
                    disabled={isReadOnly}
                  />
                </div>

                {requestFor === "another" && (
                  <div className="col-md-4 mb-2">
                    <FormSelect
                      label="Request For"
                      value={formData.requestedFor}
                      onChange={(value) => handleFormChange("requestedFor", value)}
                      options={employees.map((item) => ({
                        code: item.number,
                        description: employeeName(item),
                      }))}
                      required
                      disabled={isReadOnly}
                      isSearchable={true}
                    />
                  </div>
                )}

                <div className="col-md-4 mb-2">
                  <FormInput
                    type="date"
                    label="Due Date"
                    value={formData.dueDate}
                    min={minDate}
                    onChange={(value) => handleFormChange("dueDate", value)}
                    required
                    disabled={isReadOnly}
                  />
                </div>
              </div>
            </div>
            <div className="col-md-12">
              <div className="mb-3">
                <label className="form-label">Specify Dimensions</label>
                <div className="row flex-grow-1 mb-2">
                  <DimensionsInput
                    globalDimension1Code={formData.globalDimension1Code}
                    globalDimension2Code={formData.globalDimension2Code}
                    globalDimension3Code={formData.globalDimension3Code}
                    globalDimension4Code={formData.globalDimension4Code}
                    budgetCode={formData.budgetCode}
                    projectCode={formData.projectCode}
                    isReadOnly={isReadOnly}
                    fieldClasses="col-md-6 mb-2"
                    onFormChange={handleFormChange}
                  />
                </div>
              </div>
            </div>

            <div className="col-md-12">
              <ItemsTable items={items}/>
            </div>
          </div>
        </div>

        <div className="col-md-3">
          <ItemsSummary
            quantity={totalQuantity}
            price={totalPrice}
            itemsCount={items.length}
          />
        </div>

        <div className="col-12">
          <div className="d-flex justify-content-between mt-4">
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={onClose}>
                <ArrowLeft size={16} className="me-1"/>
                Go Back
              </button>

              <button
                type="submit"
                className="btn btn-success d-flex align-items-center gap-1"
                disabled={items.length === 0 || loading}
              >
                <Check size={16}/>
                Submit
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

const ItemsTable = React.memo(({items}: { items: BillingItem[] }) => (
  <table className="table table-striped">
    <thead>
    <tr>
      <th scope="col">Item</th>
      <th scope="col" className="text-center">Quantity</th>
      <th scope="col" className="text-end">Total Price</th>
    </tr>
    </thead>
    <tbody>
    {items.length === 0 ? (
      <tr>
        <td colSpan={3}>No items added</td>
      </tr>
    ) : (
      items.map(item => (
        <TableRow key={`${item.category}-${item.billingItem}`} item={item}/>
      ))
    )}
    </tbody>
  </table>
));

ItemsTable.displayName = 'ItemsTable';

const TableRow = React.memo(({item}: { item: BillingItem }) => {
  const total = item.unitCost * item.quantity;

  return (
    <tr>
      <td>
        <h5 className="mb-0 fw-semibold">{item.description}</h5>
        <p className="mb-0 fw-light">@{formatCurrency(item.unitCost, 'KES', 0)}</p>
      </td>
      <td>
        <p className="fw-semibold text-center">{item.quantity}</p>
      </td>
      <td>
        <p className="fw-semibold text-end">{formatCurrency(total)}</p>
      </td>
    </tr>
  );
});

TableRow.displayName = 'TableRow';

const ItemsSummary = React.memo(({quantity, price, itemsCount}: {
  quantity: number,
  price: number,
  itemsCount: number
}) => {
  return (
    <div className="card">
      <div className="card-header bg-primary-subtle">
        <h4 className="card-title fw-semibold mb-0 text-dark">
          Summary
        </h4>
      </div>

      <div className="card-body bg-primary-subtle pt-0">
        <div className="d-flex justify-content-between mb-2">
          <span className="">Total Items:</span>
          <span className="fw-semibold">{formatNumber(itemsCount)}</span>
        </div>
        <div className="d-flex justify-content-between mb-2">
          <span className="">Total Quantity:</span>
          <span className="fw-semibold">{formatNumber(quantity)}</span>
        </div>

        <div className="d-flex justify-content-between">
          <span className="">Total Price:</span>
          <span className="fw-semibold">{formatCurrency(price)}</span>
        </div>
      </div>
    </div>
  );
})

ItemsSummary.displayName = 'ItemsSummary';

export default QuickItemsForm;
