import Image from "next/image";
import React, { useMemo } from "react";
import { BillingItem } from "@/app/types/requisition";
import { formatCurrency } from "@/app/utils/helpers";

interface AddedQuickItemsListProps {
  items: BillingItem[];
}

const AddedQuickItemsList: React.FC<AddedQuickItemsListProps> = ({items}) => {
  const getItemPrice = (item: BillingItem) => item.unitCost * item.quantity;

  const totalPrice = useMemo(() => {
    return items.reduce((sum, item) => sum + getItemPrice(item), 0);
  }, [items]);
  return (
    <div className="card h-100">
      { items.length === 0 ? (
        <div className="d-flex flex-column align-items-center justify-content-center h-100">
          <Image
            src="/assets/images/no_data.svg"
            alt="No items added"
            width={200}
            height={120}
            className="img-fluid mb-4"
          />

          <h5 className="fw-semibold mb-1">No pre-approved items added.</h5>
          <p>All your added items will appear here.</p>
        </div>
      ) : (
        <div className="py-4 px-2">
          <h4 className="">Your added items</h4>

          <hr/>

          <div className="d-flex justify-content-between" style={{maxHeight: '388px', overflowY: 'scroll'}}>
            <table className="table table-striped">
              <thead>
              <tr>
                <th scope="col">Item Added</th>
                <th scope="col" className="text-center">Quantity</th>
                <th scope="col" className="text-end">Total Price</th>
              </tr>
              </thead>
              <tbody>
              {items.map((item, index) => (
                <tr key={`${index}-${item.code}`}>
                  <td>
                    <h5 className="mb-0 fw-semibold">{item.description}</h5>
                    <p className="mb-0 fw-light">@{formatCurrency(item.unitCost, 'KES', 0)}</p>
                  </td>
                  <td>
                    <p className="fw-semibold text-center">{item.quantity}</p>
                  </td>
                  <td>
                    <p className="fw-semibold text-end">{formatCurrency(getItemPrice(item))}</p>
                  </td>
                </tr>
              ))}
              </tbody>
            </table>
          </div>

          <div className="border-top pt-2 px-2">
            <div className="row">
              <div className="col-8">
                <p className="fw-semibold mb-0">Total Amount</p>
              </div>
              <div className="col-4 text-end">
                <p className="mb-0">{formatCurrency(totalPrice)}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AddedQuickItemsList;