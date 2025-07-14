import Image from "next/image";
import React, { useMemo } from "react";
import { BillingItem } from "@/app/types/requisition";
import { formatCurrency } from "@/app/utils/helpers";

interface AddedQuickItemsListProps {
  items: BillingItem[];
}

const AddedQuickItemsList: React.FC<AddedQuickItemsListProps> = ({items}) => {
  const totalPrice = useMemo(
    () => items.reduce((sum, item) => sum + (item.unitCost * item.quantity), 0),
    [items]
  );

  if (items.length === 0) {
    return <EmptyState/>;
  }

  return (
    <div className="card" style={{height: "95%"}}>
      <div className="py-4 px-2">
        <h4>Your added items</h4>
        <hr/>

        <ItemsTable items={items}/>

        <TotalPrice total={totalPrice}/>
      </div>
    </div>
  );
};

const EmptyState = () => (
  <div className="d-flex flex-column align-items-center justify-content-center" style={{height: "95%"}}>
    <Image
      src="/assets/images/no_data.svg"
      alt="No items added"
      width={200}
      height={120}
      className="img-fluid mb-4"
    />
    <h5 className="fw-semibold mb-1">No items added.</h5>
    <p>All your added items will appear here.</p>
  </div>
);

const ItemsTable = React.memo(({items}: { items: BillingItem[] }) => (
  <div className="overflow-auto" style={{maxHeight: '388px'}}>
    <table className="table table-striped">
      <thead>
      <tr>
        <th>Item Added</th>
        <th className="text-center">Quantity</th>
        <th className="text-end">Total Price</th>
      </tr>
      </thead>
      <tbody>
      {items.map((item) => (
        <TableRow key={`${item.category}-${item.billingItem}`} item={item}/>
      ))}
      </tbody>
    </table>
  </div>
));

ItemsTable.displayName = 'ItemsTable';

const TableRow = React.memo(({item}: { item: BillingItem }) => {
  const total = item.unitCost * item.quantity;
  return (
    <tr>
      <td>
        <h5 className="mb-0 fw-semibold fs-14">{item.description}</h5>
        <p className="mb-0 fw-light fs-12">@{formatCurrency(item.unitCost, 'KES', 0)}</p>
      </td>
      <td>
        <p className="fw-semibold text-center fs-14">{item.quantity}</p>
      </td>
      <td>
        <p className="fw-semibold text-end fs-14">{formatCurrency(total)}</p>
      </td>
    </tr>
  );
});

TableRow.displayName = 'TableRow';

const TotalPrice = ({total}: { total: number }) => (
  <div className="border-top pt-2 px-2">
    <div className="row">
      <div className="col-8">
        <p className="fw-semibold mb-0 fs-14">Total Amount</p>
      </div>
      <div className="col-4 text-end">
        <p className="mb-0 fs-14">{formatCurrency(total)}</p>
      </div>
    </div>
  </div>
);

export default AddedQuickItemsList;