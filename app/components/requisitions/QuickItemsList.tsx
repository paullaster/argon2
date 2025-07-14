import { InboxIcon, Trash2 } from "lucide-react";
import { formatCurrency, formatNumber, pluralize } from "@/app/utils/helpers";
import React, { useCallback, useMemo, useState } from "react";
import { BillingItem } from "@/app/types/requisition";
import Skeleton from "react-loading-skeleton";
import FormNumberInput from "@/app/components/inputs/FormNumberInput";

interface QuickItemsListProps {
  items: BillingItem[];
  selectedItems: BillingItem[];
  loading: boolean;
  onUpdateSelectedItem: (item: BillingItem) => void;
  onClearSelectedItems: () => void;
  onShowModal: () => void;
}

const QuickItemsList: React.FC<QuickItemsListProps> = (
  {
    items,
    selectedItems = [],
    loading = false,
    onUpdateSelectedItem,
    onClearSelectedItems,
    onShowModal
  }
) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    if (!searchTerm) return items;

    const lowerSearchTerm = searchTerm.toLowerCase();

    return items.filter(
      item => item.description.toLowerCase().includes(lowerSearchTerm)
    );
  }, [items, searchTerm]);

  const itemQuantities = useMemo(() => {
    const quantities = new Map<string, number>();
    selectedItems.forEach(item => quantities.set(`${item.category}-${item.billingItem}`, item.quantity));
    return quantities;
  }, [selectedItems]);

  const handleQuantityChange = useCallback((item: BillingItem, newQuantity: number) => {
    onUpdateSelectedItem({ ...item, quantity: newQuantity });
  }, [onUpdateSelectedItem]);

  const handleAddItem = useCallback((item: BillingItem) => {
    const quantity = itemQuantities.get(`${item.category}-${item.billingItem}`) || 0;
    onUpdateSelectedItem({...item, quantity: quantity + 1});
  }, [itemQuantities, onUpdateSelectedItem]);

  const handleRemoveItem = useCallback((item: BillingItem) => {
    const quantity = itemQuantities.get(`${item.category}-${item.billingItem}`) || 0;
    onUpdateSelectedItem({...item, quantity: Math.max(0, quantity - 1)});
  }, [itemQuantities, onUpdateSelectedItem]);

  const totalQuantity = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.quantity, 0),
    [selectedItems]
  );

  return (
    <div className="card">
      <div className="card-header pb-0 border-bottom border-1">
        <div className="d-flex justify-content-between">
          <div>
            <h4 className="mb-0 fw-semibold">Store Requisition</h4>
            <p>Select items you want to submit.</p>
          </div>
          <div>
            <span className="badge bg-primary p-1 ms-2">{pluralize(selectedItems.length, 'item', 'items')}</span>
          </div>
        </div>
      </div>
      <div className="card-body position-relative">
        <div className="input-group mb-3">
          <input
            type="text"
            className="form-control"
            placeholder="Search item..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value.toLowerCase())}
          />
          {/*<button className="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false"><FilterIcon size={16}/></button>*/}
          {/*<ul className="dropdown-menu dropdown-menu-end">*/}
          {/*  <li><a className="dropdown-item" href="#">All</a></li>*/}
          {/*  <li><a className="dropdown-item" href="#">Stationery</a></li>*/}
          {/*  <li><a className="dropdown-item" href="#">IT</a></li>*/}
          {/*  <li><a className="dropdown-item" href="#">Office</a></li>*/}
          {/*</ul>*/}
        </div>

        <div className="" style={{maxHeight: '235px', overflowY: 'auto', paddingBottom: '6rem'}}>
          {loading ? (
            <SkeletonLoader count={5}/>
          ) : (
            filteredItems.length === 0 ? (
                <EmptyState/>
              ) : (
              filteredItems.map((item) => (
                <QuickItemRow
                  key={`${item.category}-${item.billingItem}`}
                  item={item}
                  quantity={itemQuantities.get(`${item.category}-${item.billingItem}`) || 0}
                  onQuantityChange={handleQuantityChange}
                  onAdd={handleAddItem}
                  onRemove={handleRemoveItem}
                />
              ))
            )
          )}
        </div>

        <QuickItemsFooter
          totalQuantity={totalQuantity}
          onClear={onClearSelectedItems}
          onShowModal={onShowModal}
        />
      </div>
    </div>
  );
};

const QuickItemRow = React.memo(({item, quantity, onQuantityChange, onAdd, onRemove}: {
  item: BillingItem;
  quantity: number;
  onQuantityChange: (item: BillingItem, quantity: number) => void;
  onAdd: (item: BillingItem) => void;
  onRemove: (item: BillingItem) => void;
}) => (
  <div className="d-flex justify-content-between border-bottom py-1">
    <div>
      <h5 className="mb-0 fw-semibold fs-14 me-1">{item.description}</h5>
      <p className="mb-0 fw-light fs-12">{formatCurrency(item.unitCost, 'KES', 0)}</p>
    </div>

    <div className="d-flex align-items-center">
      <button
        onClick={() => onRemove(item)}
        className="btn btn-sm btn-outline-danger px-2 py-1"
        disabled={quantity <= 0}
      >
        <i className="fa fa-minus" />
      </button>

      <FormNumberInput
        value={quantity}
        onChange={value => onQuantityChange(item, value)}
        styles="mx-2 mb-0"
        inputClasses="text-center py-1"
        inputStyles={{width: '56px'}}
      />

      <button
        onClick={() => onAdd(item)}
        className="btn btn-sm btn-outline-primary px-2 py-1"
      >
        <i className="fa fa-plus" />
      </button>
    </div>
  </div>
));

QuickItemRow.displayName = 'QuickItemRow';

const EmptyState = () => (
  <div className="d-flex flex-column align-items-center justify-content-center pb-2">
    <InboxIcon size={50} className="mb-2 text-gray-400" />
    <h5 className="fw-semibold mb-1">No items to select</h5>
    <p>Once added, they will appear here.</p>
  </div>
);

const QuickItemsFooter = React.memo(({totalQuantity, onClear, onShowModal}: {
  totalQuantity: number;
  onClear: () => void;
  onShowModal: () => void;
}) => (
  <div className="card-footer bottom-0 position-absolute w-100 start-0 pt-2">
    <div className="d-flex justify-content-between align-items-center mb-2">
      <p className="mb-0 fs-14 fw-semibold">Total Quantity:</p>
      <div className="badge bg-primary fs-14 rounded-circle">
        {formatNumber(totalQuantity)}
      </div>
    </div>
    <div className="d-flex align-items-center">
      <button
        onClick={onClear}
        className="btn btn-outline-secondary me-3 w-25"
        disabled={totalQuantity === 0}
      >
        <Trash2 size={20}/>
      </button>
      <button
        onClick={onShowModal}
        className="btn bg-danger text-white btn-md w-75"
        disabled={totalQuantity === 0}
      >
        <i className="fa fa-plus me-1"/>
        Quick Add
      </button>
    </div>
  </div>
));

QuickItemsFooter.displayName = 'QuickItemsFooter';

const SkeletonLoader = React.memo(({count = 1}: {count: number;}) => (
  [...Array(count)].map((_, index) => (
    <div key={index} className="d-flex justify-content-between border-bottom py-2">
      <div>
        <h5 className="mb-0 fw-semibold"><Skeleton width={120} height={14} /></h5>
        <p className="mb-0 fw-light"><Skeleton width={50} height={10} /></p>
      </div>

      <div className="d-flex align-items-center">
        <Skeleton width={60} height={14} />
      </div>
    </div>
  ))
));

SkeletonLoader.displayName = 'SkeletonLoader';

export default QuickItemsList;