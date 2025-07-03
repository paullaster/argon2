"use client";

import React, { useMemo } from "react";
import { ArrowLeft, Check } from "lucide-react";
import { BillingItem } from "@/app/types/requisition";
import { formatCurrency, formatNumber } from "@/app/utils/helpers";
import { usePageLoader } from "@/app/context/PageLoaderContext";
import { createResource } from "@/app/lib/api/http";
import Swal from "sweetalert2";
import { useSession } from "next-auth/react";
import { format } from "date-fns";
import { toast } from "react-toastify";

interface PreApprovedItemsFormProps {
  items: BillingItem[],
  onSubmit: () => void,
  onClose: () => void,
}

const PreApprovedItemsForm: React.FC<PreApprovedItemsFormProps> = ({items, onSubmit, onClose}) => {
  const { loading, actions } = usePageLoader();
  const { dispatcher } = actions;
  const {data: session} = useSession();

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

      const requisitionPayload = {
        documentType: "User Requisition",
        requestedBy: session?.user?.profile?.no,
        requestedFor: session?.user?.profile?.no,
        globalDimension1Code: session?.user?.profile?.shortcutDimension1Code,
        globalDimension2Code: session?.user?.profile?.shortcutDimension2Code,
        globalDimension3Code: session?.user?.profile?.shortcutDimension3Code,
        globalDimension4Code: session?.user?.profile?.shortcutDimension4Code,
        title: "Quick items: " + items.map(item => item.description).join(', '),
        description: "Request for " + items.map(item => item.description).join(', '),
        dueDate: format(new Date(), 'yyyy-MM-dd'),
        urgent: true,
        urgencyReasons: "Quick items",
      };

      const res = await createResource("requisitions", { data: requisitionPayload });

      if (res.error) {
        throw new Error(res.error.message);
      }

      // Then post the items as requisition lines
      await saveBillingItems(items, res);

      if (res.error) {
        throw new Error(res.error.message);
      }

      onSubmit();
      toast.success('Requisition submitted successfully');
    } catch (error: any) {
      Swal.fire("Error saving request", error.message, "error");
    } finally {
      dispatcher({
        type: "PATCH_LOADING_STATE",
        payload: { loading: false, message: "" },
      });
    }
  };

  const saveBillingItems = async (
    items: BillingItem[],
    requisition: Record<string, any>
  ) => {
    const operations = await Promise.all(
      items.map(async (item) => {
        const payload = {
          documentType: "User Requisition",
          documentNo: requisition.no,
          billingItemCode: item.code,
          quantity: item.quantity,
          unitCost: item.unitCost,
          unitOfMeasure: item.unitOfMeasure,
          locationCode: requisition.locationCode,
          globalDimension1Code: requisition.globalDimension1Code,
          globalDimension2Code: requisition.globalDimension2Code,
          globalDimension3Code: requisition.globalDimension3Code,
          globalDimension4Code: requisition.globalDimension4Code,
        };

        return await createResource("requisitionLines", {data: payload});
      })
    );

    operations.forEach((op) => {
      if (op.error) throw new Error(op.error.message);
    });
  };

  return (
    <div className="container-fluid d-flex flex-column">
      <form onSubmit={handleSubmit} className="row flex-grow-1">
        <div className="col-md-9">
          <ItemsTable items={items}/>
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
        <TableRow key={item.code} item={item}/>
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

export default PreApprovedItemsForm;
