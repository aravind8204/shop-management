import { FileText, Plus, Calendar } from "lucide-react";
import StatsCard from "../components/StatsCard";
import { useInventory } from "../context/InventoryContext";
import BillModal from "../components/BillModal";
import { useState } from "react";

const BillPage = ({
  onCreateBill
}) => {

  // Bills from DB / Context
  const { bills = [], addBill } = useInventory();

    /* -----------------------------
       BILL MODAL STATE
    ----------------------------- */

    const [showBillModal, setShowBillModal] = useState(false);
    const [viewingBill, setViewingBill] = useState(null);
    
  
    /* -----------------------------
       BILL FORM STATE
    ----------------------------- */
    const [billForm, setBillForm] = useState({
        date: new Date().toLocaleDateString().split(',')[0],
        items: []
      });
  
    /* -----------------------------
       OPEN / CLOSE BILL MODAL
    ----------------------------- */
    const openBillModal = () => {
      setBillForm({ date: new Date().toLocaleDateString().split(',')[0], items: [] });
      setShowBillModal(true);
    };
  
    const closeBillModal = () => {
      setBillForm({ date: new Date().toLocaleDateString().split(',')[0], items: [] });
      setShowBillModal(false);
    };

  /* -----------------------------
     BILL CALCULATIONS
  ----------------------------- */

  // Calculate total selling price
  const calculateBillTotal = () =>
    billForm.items.reduce(
      (sum, item) => sum + (item.quantity * item.price || 0),
      0
    );

  // Calculate total cost price
  const calculateBillCost = () =>
    billForm.items.reduce(
      (sum, item) => sum + (item.quantity * item.cost || 0),
      0
    );

  /* -----------------------------
     SAVE BILL
  ----------------------------- */
  const saveBill = () => {
    // Prevent empty bill save
    if (!billForm.items || billForm.items.length === 0) return;

    const total = calculateBillTotal();
    const totalcost = calculateBillCost();
    const totalprofit = total - totalcost;

    // Minimal item payload for DB
    const particulars = billForm.items.map(item => ({
      item: item.itemId,
      quantity: item.quantity
    }));

    const newBill = {
      date: billForm.date || new Date(),
      items: particulars,
      total,
      totalcost,
      totalprofit
    };

    addBill(newBill);
    closeBillModal();
  };

  /* -----------------------------
     STATS
  ----------------------------- */

  const totalRevenue = bills.reduce(
    (sum, bill) => sum + (bill.total || 0),
    0
  );

  const totalProfit = bills.reduce(
    (sum, bill) => sum + (bill.profit || 0),
    0
  );

  return (
    <div>

      {/* BILL CREATION MODAL */}
      <BillModal 
        show={showBillModal}
        billForm={billForm}
        setBillForm={setBillForm}
        onClose={closeBillModal}
        onSubmit={saveBill}
        calculateTotal={calculateBillTotal}
        calculateCost={calculateBillCost}
      />

      {/* PAGE HEADER */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
          <FileText className="text-blue-600" size={36} />
          Bills & Invoices
        </h2>
        <p className="text-gray-600 mt-2">
          Create and manage customer bills
        </p>
      </div>

      {/* STATS CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatsCard label="Total Bills" value={bills.length} />
        <StatsCard
          label="Total Revenue"
          value={`₹${totalRevenue.toLocaleString()}`}
          color="text-green-600"
        />
        <StatsCard
          label="Total Profit"
          value={`₹${totalProfit.toLocaleString()}`}
          color="text-blue-600"
        />
      </div>

      {/* CREATE BILL BUTTON */}
      <div className="mb-6 flex justify-end">
        <button
          onClick={openBillModal}
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
          <Plus size={20} />
          Create New Bill
        </button>
      </div>

      {/* BILL LIST */}
      <div className="space-y-4">
        {bills.map(bill => (
          <div
            key={bill._id || bill.id}
            className="bg-white rounded-lg shadow p-6"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                {/* Bill Number */}
                <h3 className="text-lg font-bold text-gray-900">
                  {bill.billno || "Bill #N/A"}
                </h3>

                {/* Bill Date */}
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                  <Calendar size={14} />
                  {bill.date
                    ? new Date(bill.date).toLocaleDateString()
                    : "Date not available"}
                </p>
              </div>

              {/* Amounts */}
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-900">
                  ₹{(bill.total || 0).toLocaleString()}
                </div>
                <div className="text-sm text-green-600 font-medium">
                  Profit: ₹{(bill.profit || 0).toFixed(2)}
                </div>
              </div>
            </div>

            {/* ITEMS TOGGLE */}
            <div className="border-t pt-4">
              <button
                onClick={() =>
                  setViewingBill(viewingBill === bill._id ? null : bill._id)
                }
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                {viewingBill === bill._id ? "Hide" : "Show"} Items
              </button>

              {/* ITEM TABLE */}
              {viewingBill === bill._id && (
                <div className="mt-4">
                  {bill.items && bill.items.length > 0 ? (
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-2 text-left text-xs text-gray-500">Item</th>
                          <th className="px-4 py-2 text-left text-xs text-gray-500">Quantity</th>
                          <th className="px-4 py-2 text-left text-xs text-gray-500">Price</th>
                          <th className="px-4 py-2 text-left text-xs text-gray-500">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {bill.items.map((item, idx) => (
                          <tr key={idx}>
                            <td className="px-4 py-2 text-sm">
                              {item?.item?.name || "Item not found"}
                            </td>
                            <td className="px-4 py-2 text-sm">
                              {item.quantity || 0}
                            </td>
                            <td className="px-4 py-2 text-sm">
                              ₹{item?.item?.price || 0}
                            </td>
                            <td className="px-4 py-2 text-sm font-medium">
                              ₹{((item.quantity || 0) * (item?.item?.price || 0)).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="text-sm text-gray-400 text-center py-4">
                      No items found for this bill
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* EMPTY STATE */}
        {bills.length === 0 && (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <FileText size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-600">
              No bills created yet
            </p>
            <button
              onClick={onCreateBill}
              className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
            >
              Create your first bill
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default BillPage;
