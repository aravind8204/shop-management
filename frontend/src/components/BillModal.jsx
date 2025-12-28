import { X, Plus, Trash2 } from "lucide-react";
import { useInventory } from "../context/InventoryContext";
import { useState } from "react";

const BillModal = ({
  show,                 // Controls modal visibility
  billForm,             // Bill form state (date + items)
  setBillForm,          // Setter for bill form
  onClose,              // Close modal handler
  onSubmit,             // Save bill handler
  calculateTotal,       // Function to calculate bill total
  calculateCost,        // Function to calculate bill cost
}) => {

  // Inventory items from context (available stock)
  const { items } = useInventory();

  // Local state for selected item and quantity
  const [selectedItem, setSelectedItem] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  /* -----------------------------------
     ADD ITEM TO BILL
  ----------------------------------- */
  const addItemToBill = () => {

    // Prevent adding without selecting an item
    if (!selectedItem) return;

    // Find selected item from inventory
    const item = items.find(i => i._id === selectedItem);
    const qty = Number(selectedQuantity);

    // Validate quantity against available stock
    if (item && qty > 0 && qty <= item.quantity) {

      // Check if item already exists in bill
      const existingItemIndex =
        billForm.items.findIndex(i => i.itemId === item._id);

      // If exists → update quantity
      if (existingItemIndex >= 0) {
        const updatedItems = [...billForm.items];
        updatedItems[existingItemIndex].quantity += qty;
        setBillForm({ ...billForm, items: updatedItems });
      }
      // Else → add new item to bill
      else {
        setBillForm({
          ...billForm,
          items: [
            ...billForm.items,
            {
              itemId: item._id,
              name: item.name,
              quantity: qty,
              price: item.price,
              cost: item.cost
            }
          ]
        });
      }

      // Reset item selection inputs
      setSelectedItem('');
      setSelectedQuantity(1);
    }
  };

  /* -----------------------------------
     REMOVE ITEM FROM BILL
  ----------------------------------- */
  const removeItemFromBill = (itemId) => {
    setBillForm({
      ...billForm,
      items: billForm.items.filter(i => i.itemId !== itemId)
    });
  };

  // Do not render modal if not visible
  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

      {/* MODAL CONTAINER */}
      <div className="bg-white rounded-lg max-w-3xl w-full p-6">

        {/* MODAL HEADER */}
        <div className="flex justify-between mb-4">
          <h2 className="text-xl font-bold">Create New Bill</h2>
          <button onClick={onClose}>
            <X />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="space-y-6">

          {/* BILL DATE (READ-ONLY) */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Date
              </label>
              <input
                type="text"
                disabled
                value={billForm.date}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
              />
            </div>
          </div>

          {/* ADD ITEMS SECTION */}
          <div className="border-t pt-4">
            <h3 className="font-medium text-gray-900 mb-3">Add Items</h3>

            {/* ITEM SELECTION */}
            <div className="flex gap-3 mb-4">
              <select
                value={selectedItem}
                onChange={(e) => setSelectedItem(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg"
              >
                <option value="">Select an item</option>

                {/* Show only items with stock */}
                {items.filter(i => i.quantity > 0).map(item => (
                  <option key={item._id} value={item._id}>
                    {item.name} - ₹{item.price} (Available: {item.quantity})
                  </option>
                ))}
              </select>

              {/* QUANTITY INPUT */}
              <input
                type="number"
                min="1"
                value={selectedQuantity}
                onChange={(e) => setSelectedQuantity(e.target.value)}
                className="w-24 px-3 py-2 border border-gray-300 rounded-lg"
                placeholder="Qty"
              />

              {/* ADD BUTTON */}
              <button
                onClick={addItemToBill}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"
              >
                <Plus size={20} />
                Add
              </button>
            </div>

            {/* BILL ITEMS TABLE */}
            {billForm.items.length > 0 && (
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs text-gray-500">Item</th>
                      <th className="px-4 py-2 text-left text-xs text-gray-500">Quantity</th>
                      <th className="px-4 py-2 text-left text-xs text-gray-500">Price</th>
                      <th className="px-4 py-2 text-left text-xs text-gray-500">Total</th>
                      <th className="px-4 py-2 text-left text-xs text-gray-500">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y">
                    {billForm.items.map(item => (
                      <tr key={item.itemId}>
                        <td className="px-4 py-3">{item.name}</td>
                        <td className="px-4 py-3">{item.quantity}</td>
                        <td className="px-4 py-3">₹{item.price}</td>
                        <td className="px-4 py-3 font-medium">
                          ₹{(item.quantity * item.price).toFixed(2)}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => removeItemFromBill(item.itemId)}
                            className="text-red-600"
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* BILL SUMMARY */}
          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between text-gray-700">
              <span>Cost:</span>
              <span>₹{calculateCost().toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span>Profit:</span>
              <span>₹{(calculateTotal() - calculateCost()).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold border-t pt-2">
              <span>Total:</span>
              <span className="text-green-600">
                ₹{calculateTotal().toFixed(2)}
              </span>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2 border rounded-lg"
            >
              Cancel
            </button>
            <button
              onClick={onSubmit}
              disabled={billForm.items.length === 0}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg disabled:bg-gray-300"
            >
              Create Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillModal;
