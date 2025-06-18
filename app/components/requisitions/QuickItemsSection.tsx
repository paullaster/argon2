import QuickItemsList from "@/app/components/requisitions/QuickItemsList";
import AddedQuickItemsList from "@/app/components/requisitions/AddedQuickItemsList";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PlusCircle } from "lucide-react";
import PreApprovedItemsForm from "@/app/components/requisitions/forms/PreApprovedItemsForm";
import CustomModal from "@/app/components/modals/CustomModal";
import { BillingItem } from "@/app/types/requisition";

const BILLING_ITEMS = [
  {
    code: "ITEM1",
    description: "Item 1",
    unitCost: 500,
  },
  {
    code: "ITEM2",
    description: "Item 2",
    unitCost: 750,
  },
  {
    code: "ITEM3",
    description: "Item 3",
    unitCost: 1200,
  },
  {
    code: "ITEM4",
    description: "Item 4",
    unitCost: 2500,
  },
  {
    code: "ITEM5",
    description: "Item 5",
    unitCost: 1000,
  },
  {
    code: "ITEM6",
    description: "Item 6",
    unitCost: 100,
  },
  {
    code: "ITEM7",
    description: "Item 7",
    unitCost: 1500,
  }
];

const QuickItemsSection = () => {
  const [selectedItems, setSelectedItems] = useState<BillingItem[]>([]);
  const [billingItems, setBillingItems] = useState<BillingItem[]>([]);
  const [showModal, setShowModal] = useState(false);

  const initializeBillingItems = () => {
    setBillingItems(BILLING_ITEMS.map(item => ({...item, quantity: 0})));
  };

  // Initialize billing items on component mount
  useEffect(() => {
    initializeBillingItems();
  }, []);

  const handleUpdateSelectedItems = useCallback((updatedItem: BillingItem) => {
    setSelectedItems(prevItems => {
      if (updatedItem.quantity <= 0) {
        return prevItems.filter(item => item.code !== updatedItem.code);
      }

      const existingItemIndex = prevItems.findIndex(item => item.code === updatedItem.code);

      return existingItemIndex >= 0
        ? prevItems.map((item, idx) =>
          idx === existingItemIndex ? updatedItem : item
        )
        : [...prevItems, updatedItem];
    });
  }, []);

  const handleClearSelectedItems = () => {
    setSelectedItems([]);
    // Reset quantities in billing items
    setBillingItems(prevItems => prevItems.map(item => ({...item, quantity: 0})));
  };

  const modalHandlers = useMemo(() => ({
    open: () => setShowModal(true),
    close: () => setShowModal(false)
  }), []);

  return (
    <>
      <div className="col-12 col-md-4">
        <QuickItemsList
          items={billingItems}
          selectedItems={selectedItems}
          onUpdateSelectedItem={handleUpdateSelectedItems}
          onClearSelectedItems={handleClearSelectedItems}
          onShowModal={modalHandlers.open}
        />
      </div>

      <div className="col-12 col-md-4">
        <AddedQuickItemsList items={selectedItems}/>
      </div>

      <CustomModal
        show={showModal}
        onClose={modalHandlers.close}
        title="Submit Your Added Items"
        size="xl"
        titleIcon={<PlusCircle size={18} className="text-white"/>}
      >
        <div className="row">
          <div className="col-md-12">
            <PreApprovedItemsForm
              items={selectedItems}
              onClose={modalHandlers.close}
            />
          </div>
        </div>
      </CustomModal>
    </>
  );
};

export default QuickItemsSection;