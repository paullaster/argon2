import { FilterIcon, Trash2 } from "lucide-react";
import { formatCurrency, formatNumber, pluralize } from "@/app/utils/helpers";
import React, { useEffect, useMemo, useState } from "react";
import { BillingItem } from "@/app/types/requisition";

interface QuickItemsListProps {
  items: BillingItem[];
  selectedItems: BillingItem[];
  onUpdateSelectedItem: (item: BillingItem) => void;
  onClearSelectedItems: () => void;
  onShowModal: () => void;
}

const QuickItemsList: React.FC<QuickItemsListProps> = ({items, selectedItems = [], onUpdateSelectedItem, onClearSelectedItems, onShowModal}) => {
  const [filteredItems, setFilteredItems] = useState<BillingItem[]>([]);

  useEffect(() => {
    setFilteredItems(items);
  }, [items]);

  const filterItems = (value: string) => {
    if (!value) {
      setFilteredItems(items);
      return;
    }
    const filtered = items.filter(item =>
      item.description.toLowerCase().includes(value.toLowerCase()) ||
      item.code.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredItems(filtered);
  }

  const addItem = (item: BillingItem) => {
    const existingItem = selectedItems.find(selected => selected.code === item.code);
    const updatedItem = {
      ...item,
      quantity: existingItem ? existingItem.quantity + 1 : 1
    };
    onUpdateSelectedItem(updatedItem);
  };

  const removeItem = (item: BillingItem) => {
    const existingItem = selectedItems.find(selected => selected.code === item.code);
    if (!existingItem) return;

    const updatedItem = {
      ...item,
      quantity: Math.max(0, existingItem.quantity - 1)
    };
    onUpdateSelectedItem(updatedItem);
  };

  const clearSelectedItems = () => {
    onClearSelectedItems();
  };

  const getItemQuantity = (item: BillingItem) => {
    const selectedItem = selectedItems.find(selected => selected.code === item.code);
    return selectedItem ? selectedItem.quantity : 0;
  };

  const totalQuantity = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  }, [selectedItems]);

  return (
    <div className="card h-100">
      <div className="card-header pb-0 border-bottom border-1">
        <div className="d-flex justify-content-between">
          <div>
            <h4 className="mb-0 fw-semibold">Quick Items</h4>
            <p>Pre-approved items you can quickly select.</p>
          </div>
          <div>
            <span className="badge bg-primary p-1 ms-2">{ pluralize(selectedItems.length, 'item', 'items') }</span>
          </div>
        </div>
      </div>
      <div className="card-body position-relative">
        <div className="input-group mb-3">
          <input
            type="text"
            className="form-control"
            aria-label="Text input with dropdown button"
            placeholder="Search item..."
            onChange={(e) => filterItems(e.target.value)}
          />
          {/*<button className="btn btn-outline-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false"><FilterIcon size={16}/></button>*/}
          {/*<ul className="dropdown-menu dropdown-menu-end">*/}
          {/*  <li><a className="dropdown-item" href="#">All</a></li>*/}
          {/*  <li><a className="dropdown-item" href="#">Stationery</a></li>*/}
          {/*  <li><a className="dropdown-item" href="#">IT</a></li>*/}
          {/*  <li><a className="dropdown-item" href="#">Office</a></li>*/}
          {/*</ul>*/}
        </div>

        <div className="" style={{maxHeight: '320px', overflowY: 'scroll'}}>
          {filteredItems.map((item, index) => (
            <div key={`${index}-${item.code}`} className="d-flex justify-content-between border-bottom py-2">
              <div>
                <h5 className="mb-0 fw-semibold">{ item.description }</h5>
                <p className="mb-0 fw-light">{ formatCurrency(item.unitCost, 'KES', 0) }</p>
              </div>

              <div className="d-flex align-items-center">
                <button onClick={() => removeItem(item)} className="btn btn-sm btn-outline-danger px-2 py-1">
                  <i className="fa fa-minus" />
                </button>

                <p className="mb-0 mx-2 fw-semibold">{ getItemQuantity(item) }</p>

                <button onClick={() => addItem(item)} className="btn btn-sm btn-outline-primary px-2 py-1">
                  <i className="fa fa-plus" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="card-footer bottom-0 position-absolute w-100 start-0">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <p className="mb-0 fs-16">Quantity:</p>
            <div className="badge bg-primary fs-14 rounded-circle">
              { formatNumber(totalQuantity) }
            </div>
          </div>

          <div className="d-flex align-items-center">
            <button onClick={clearSelectedItems} className="btn btn-outline-secondary me-3 w-25">
              <Trash2 size={20} />
            </button>

            <button onClick={onShowModal} className="btn bg-danger text-white btn-md w-75">
              <i className="fa fa-plus me-1"/>
              Quick Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuickItemsList;