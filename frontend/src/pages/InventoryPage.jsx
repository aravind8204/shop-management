import {
  Package,
  Search,
  Plus,
  AlertTriangle,
  Edit2,
  Trash2,
} from "lucide-react";
import StatsCard from "../components/StatsCard";
import { useState } from "react";
import { useInventory } from "../context/InventoryContext";
import ItemModal from "../components/ItemModal";

/* =========================================================
   INVENTORY PAGE COMPONENT
========================================================= */
const InventoryPage = () => {

  /* ---------- INVENTORY ACTIONS & META ---------- */
  const {
    items,
    categories,
    addItem,
    updateItem,
    deleteInventory,
    lastUpdated
  } = useInventory();

  /* ---------- FORM STATE (ADD / EDIT ITEM) ---------- */
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    quantity: '',
    minstock: '',
    category: '',
    price: '',
    cost: ''
  });

  /* ---------- MODAL STATE ---------- */
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  
  /* ---------- FILTER & SEARCH STATE ---------- */
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  /* =========================================================
     ADD / UPDATE ITEM HANDLER
  ========================================================= */
  const handleSubmitItem = () => {
    const payload = {
      ...formData,
      quantity: Number(formData.quantity),
      minstock: Number(formData.minstock),
      price: Number(formData.price),
      cost: Number(formData.cost)
    };

    if (editingItem) {
      updateItem(editingItem._id, payload);
    } else {
      addItem(payload);
    }

    closeItemModal();
  };

  /* =========================================================
     MODAL CONTROLS
  ========================================================= */
  const openItemModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        sku: '',
        quantity: '',
        minstock: '',
        category: '',
        price: '',
        cost: ''
      });
    }
    setShowModal(true);
  };

  const closeItemModal = () => {
    setShowModal(false);
    setEditingItem(null);
  };

  /* =========================================================
     DELETE ITEM
  ========================================================= */
  const deleteItem = (id) => {
    deleteInventory({ id });
  };

  /* =========================================================
     DERIVED DATA
  ========================================================= */

  // Low stock items
  const lowStockItems = items.filter(
    item => item.quantity < item.minstock
  );

  // Inventory value (selling price based)
  const inventoryValue = items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );

  // Search + category filtered items
  const filteredItems = items.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      filterCategory === "All" || item.category === filterCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div>

      {/* ================= ADD / EDIT ITEM MODAL ================= */}
      <ItemModal
        show={showModal}
        editingItem={editingItem}
        formData={formData}
        setFormData={setFormData}
        onClose={closeItemModal}
        onSubmit={handleSubmitItem}
      />

      {/* ================= PAGE HEADER ================= */}
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <Package className="text-blue-600" size={36} />
            Inventory Management
          </h2>
          <p className="text-gray-600 mt-2">
            Manage your stock levels and product catalog
          </p>
        </div>

        {/* LAST UPDATED (BACKEND DATA FALLBACK) */}
        <div className="text-sm text-gray-500">
          Last updated:{" "}
          <span className="font-medium text-gray-700">
            {lastUpdated || "No updates yet"}
          </span>
        </div>
      </div>

      {/* ================= STATS CARDS ================= */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatsCard label="Total Items" value={items.length} />
        <StatsCard
          label="Total Stock"
          value={items.reduce((sum, i) => sum + i.quantity, 0)}
        />
        <StatsCard
          label="Low Stock Items"
          value={lowStockItems.length}
          color="text-red-600"
        />
        <StatsCard
          label="Inventory Value"
          value={`₹${inventoryValue.toLocaleString()}`}
          color="text-green-600"
        />
      </div>

      {/* ================= SEARCH & FILTER ================= */}
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex-1">
            <div className="relative">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={20}
              />
              <input
                type="text"
                placeholder="Search by name or SKU..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg"
              />
            </div>
          </div>

          <div className="flex gap-4">
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-4 py-2 border rounded-lg"
            >
              <option value="All">All Categories</option>
              {categories.length === 0 && (
                <option disabled>No categories available</option>
              )}
              {categories.map(cat => (
                <option key={cat._id} value={cat.name}>
                  {cat.name}
                </option>
              ))}
            </select>

            <button
              onClick={() => openItemModal()}
              className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2"
            >
              <Plus size={20} />
              Add Item
            </button>
          </div>
        </div>
      </div>

      {/* ================= INVENTORY TABLE ================= */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">

          {/* EMPTY STATES */}
          {items.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              No inventory items found. Start by adding your first item.
            </div>
          )}

          {items.length > 0 && filteredItems.length === 0 && (
            <div className="p-6 text-center text-gray-500">
              No items match your search or category filter.
            </div>
          )}

          {filteredItems.length > 0 && (
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Item</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">SKU</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Category</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Quantity</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Min Stock</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Cost</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Price</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Margin</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y">
                {filteredItems.map(item => {
                  const margin =
                    ((item.price - item.cost) / item.price * 100).toFixed(1);

                  return (
                    <tr key={item._id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium">{item.name}</td>
                      <td className="px-6 py-4 text-gray-600">{item.sku}</td>
                      <td className="px-6 py-4 text-gray-600">{item.category}</td>
                      <td className="px-6 py-4">{item.quantity}</td>
                      <td className="px-6 py-4">{item.minstock}</td>
                      <td className="px-6 py-4">₹{item.cost}</td>
                      <td className="px-6 py-4">₹{item.price}</td>
                      <td className="px-6 py-4 text-green-600">{margin}%</td>

                      <td className="px-6 py-4">
                        {item.quantity < item.minstock ? (
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs">
                            <AlertTriangle size={14} />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                            In Stock
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => openItemModal(item)}
                            className="text-blue-600"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button
                            onClick={() => deleteItem(item._id)}
                            className="text-red-600"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
};

export default InventoryPage;
