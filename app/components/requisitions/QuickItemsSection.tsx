import QuickItemsList from "@/app/components/requisitions/QuickItemsList";
import AddedQuickItemsList from "@/app/components/requisitions/AddedQuickItemsList";
import { useCallback, useEffect, useMemo, useState } from "react";
import { PlusCircle } from "lucide-react";
import PreApprovedItemsForm from "@/app/components/requisitions/forms/PreApprovedItemsForm";
import CustomModal from "@/app/components/modals/CustomModal";
import { BillingItem } from "@/app/types/requisition";
import { getResource } from "@/app/lib/api/http";

const QuickItemsSection = ({onSuccess}: { onSuccess: () => void }) => {
  const [selectedItems, setSelectedItems] = useState<BillingItem[]>([]);
  const [billingItemOptions, setBillingItemOptions] = useState<BillingItem[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);

  // Initialize billing items on component mount
  useEffect(() => {
    const loadSetups = async () => {
      try {
        setLoading(true);

        const res = await getResource("billingItems", {
          params: {
            filters: {
              oneClickItem: true,
            }
          }
        });

        if (res.error) {
          throw new Error(res.error.message);
        }

        setBillingItemOptions(res.value.map((item: Record<string, any>) => ({...item, quantity: 0})));
      } catch (error: any) {
        console.log('Error fetching setups', error);
      } finally {
        setLoading(false);
      }
    }

    loadSetups();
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
    setBillingItemOptions(prevItems => prevItems.map(item => ({...item, quantity: 0})));
  };

  const modalHandlers = useMemo(() => ({
    open: () => setShowModal(true),
    close: () => setShowModal(false)
  }), []);

  const handleSubmitted = () => {
    modalHandlers.close();
    handleClearSelectedItems();
    onSuccess();
  };

  return (
    <>
      <div className="col-12 col-md-4">
        <QuickItemsList
          items={billingItemOptions}
          selectedItems={selectedItems}
          loading={loading}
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
              onSubmit={handleSubmitted}
              onClose={modalHandlers.close}
            />
          </div>
        </div>
      </CustomModal>
    </>
  );
};

export default QuickItemsSection;