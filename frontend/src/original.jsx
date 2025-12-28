import React, { useState } from 'react';
import { Package, Plus, Search, AlertTriangle, Edit2, Trash2, X, FileText, TrendingUp, Calendar, DollarSign, ShoppingCart, BarChart3 } from 'lucide-react';

export default function InventoryDashboard() {
  const [activePage, setActivePage] = useState('analysis');
  const [items, setItems] = useState([
    { id: 1, name: 'Laptop', sku: 'LAP001', quantity: 15, minStock: 10, category: 'Electronics', price: 999, cost: 750 },
    { id: 2, name: 'Office Chair', sku: 'CHR001', quantity: 5, minStock: 8, category: 'Furniture', price: 299, cost: 180 },
    { id: 3, name: 'Notebook', sku: 'NOT001', quantity: 150, minStock: 50, category: 'Stationery', price: 5, cost: 2 },
    { id: 4, name: 'Desk Lamp', sku: 'LMP001', quantity: 3, minStock: 10, category: 'Electronics', price: 45, cost: 25 },
    { id: 5, name: 'Whiteboard', sku: 'WBD001', quantity: 12, minStock: 5, category: 'Office Supplies', price: 89, cost: 55 },
  ]);

  const [bills, setBills] = useState([
    {
      id: 1,
      billNumber: 'INV-001',
      customerName: 'Acme Corp',
      date: '2024-12-20',
      items: [
        { itemId: 1, name: 'Laptop', quantity: 2, price: 999, cost: 750 },
        { itemId: 3, name: 'Notebook', quantity: 10, price: 5, cost: 2 }
      ],
      total: 2048,
      totalCost: 1520,
      profit: 528,
      status: 'Paid'
    },
    {
      id: 2,
      billNumber: 'INV-002',
      customerName: 'Tech Solutions',
      date: '2024-12-22',
      items: [
        { itemId: 2, name: 'Office Chair', quantity: 3, price: 299, cost: 180 }
      ],
      total: 897,
      totalCost: 540,
      profit: 357,
      status: 'Paid'
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [showBillModal, setShowBillModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [viewingBill, setViewingBill] = useState(null);
  
  const [formData, setFormData] = useState({
    name: '', sku: '', quantity: '', minStock: '', category: '', price: '', cost: ''
  });

  const [billForm, setBillForm] = useState({
    customerName: '',
    date: new Date().toISOString().split('T')[0],
    items: []
  });

  const [selectedItem, setSelectedItem] = useState('');
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const categories = ['All', ...new Set(items.map(item => item.category))];
  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'All' || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const lowStockItems = items.filter(item => item.quantity < item.minStock);
  const inventoryValue = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  const inventoryCost = items.reduce((sum, item) => sum + (item.quantity * item.cost), 0);
  const totalRevenue = bills.filter(b => b.status === 'Paid').reduce((sum, bill) => sum + bill.total, 0);
  const totalProfit = bills.filter(b => b.status === 'Paid').reduce((sum, bill) => sum + bill.profit, 0);
  const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;

  // Calculate top selling items
  const itemSales = {};
  bills.forEach(bill => {
    bill.items.forEach(item => {
      if (!itemSales[item.itemId]) {
        itemSales[item.itemId] = { name: item.name, quantity: 0, revenue: 0, profit: 0 };
      }
      itemSales[item.itemId].quantity += item.quantity;
      itemSales[item.itemId].revenue += item.quantity * item.price;
      itemSales[item.itemId].profit += item.quantity * (item.price - item.cost);
    });
  });
  const topSellingItems = Object.values(itemSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  const handleSubmit = () => {
    if (editingItem) {
      setItems(items.map(item => 
        item.id === editingItem.id 
          ? { 
              ...formData, 
              id: item.id, 
              quantity: Number(formData.quantity), 
              minStock: Number(formData.minStock), 
              price: Number(formData.price),
              cost: Number(formData.cost)
            }
          : item
      ));
    } else {
      const newItem = {
        ...formData,
        id: Date.now(),
        quantity: Number(formData.quantity),
        minStock: Number(formData.minStock),
        price: Number(formData.price),
        cost: Number(formData.cost)
      };
      setItems([...items, newItem]);
    }
    closeModal();
  };

  const openModal = (item = null) => {
    if (item) {
      setEditingItem(item);
      setFormData(item);
    } else {
      setEditingItem(null);
      setFormData({ name: '', sku: '', quantity: '', minStock: '', category: '', price: '', cost: '' });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({ name: '', sku: '', quantity: '', minStock: '', category: '', price: '', cost: '' });
  };

  const deleteItem = (id) => {
    setItems(items.filter(item => item.id !== id));
  };

  const addItemToBill = () => {
    if (!selectedItem) return;
    
    const item = items.find(i => i.id === Number(selectedItem));
    const qty = Number(selectedQuantity);
    
    if (item && qty > 0 && qty <= item.quantity) {
      const existingItemIndex = billForm.items.findIndex(i => i.itemId === item.id);
      
      if (existingItemIndex >= 0) {
        const updatedItems = [...billForm.items];
        updatedItems[existingItemIndex].quantity += qty;
        setBillForm({ ...billForm, items: updatedItems });
      } else {
        setBillForm({
          ...billForm,
          items: [...billForm.items, {
            itemId: item.id,
            name: item.name,
            quantity: qty,
            price: item.price,
            cost: item.cost
          }]
        });
      }
      setSelectedItem('');
      setSelectedQuantity(1);
    }
  };

  const removeItemFromBill = (itemId) => {
    setBillForm({
      ...billForm,
      items: billForm.items.filter(i => i.itemId !== itemId)
    });
  };

  const calculateBillTotal = () => {
    return billForm.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
  };

  const calculateBillCost = () => {
    return billForm.items.reduce((sum, item) => sum + (item.quantity * item.cost), 0);
  };

  const saveBill = () => {
    if (!billForm.customerName || billForm.items.length === 0) return;

    const total = calculateBillTotal();
    const totalCost = calculateBillCost();

    const newBill = {
      id: Date.now(),
      billNumber: `INV-${String(bills.length + 1).padStart(3, '0')}`,
      customerName: billForm.customerName,
      date: billForm.date,
      items: billForm.items,
      total: total,
      totalCost: totalCost,
      profit: total - totalCost,
      status: 'Pending'
    };

    const updatedItems = items.map(item => {
      const billItem = billForm.items.find(bi => bi.itemId === item.id);
      if (billItem) {
        return { ...item, quantity: item.quantity - billItem.quantity };
      }
      return item;
    });

    setItems(updatedItems);
    setBills([newBill, ...bills]);
    setBillForm({ customerName: '', date: new Date().toISOString().split('T')[0], items: [] });
    setShowBillModal(false);
  };

  const openBillModal = () => {
    setBillForm({ customerName: '', date: new Date().toISOString().split('T')[0], items: [] });
    setShowBillModal(true);
  };

  const updateBillStatus = (billId, newStatus) => {
    setBills(bills.map(bill => 
      bill.id === billId ? { ...bill, status: newStatus } : bill
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Sidebar */}
      <div className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package size={28} />
            InvenTrack
          </h1>
          <p className="text-gray-400 text-sm mt-1">Inventory & Billing</p>
        </div>

        <nav className="space-y-2">
          <button
            onClick={() => setActivePage('analysis')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activePage === 'analysis'
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            <TrendingUp size={20} />
            <span className="font-medium">Profit Analysis</span>
          </button>

          <button
            onClick={() => setActivePage('inventory')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activePage === 'inventory'
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            <Package size={20} />
            <span className="font-medium">Inventory</span>
          </button>

          <button
            onClick={() => setActivePage('bills')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              activePage === 'bills'
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800'
            }`}
          >
            <FileText size={20} />
            <span className="font-medium">Bills</span>
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <div className="ml-64 p-8">
        {/* Profit Analysis Page */}
        {activePage === 'analysis' && (
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <TrendingUp className="text-blue-600" size={36} />
                Profit Analysis
              </h2>
              <p className="text-gray-600 mt-2">Track your revenue, profit margins, and top performing items</p>
            </div>

            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-gray-600">Total Revenue</div>
                  <DollarSign className="text-green-600" size={20} />
                </div>
                <div className="text-3xl font-bold text-gray-900">${totalRevenue.toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-1">From {bills.length} bills</div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-gray-600">Total Profit</div>
                  <TrendingUp className="text-blue-600" size={20} />
                </div>
                <div className="text-3xl font-bold text-green-600">${totalProfit.toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-1">Net earnings</div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-gray-600">Profit Margin</div>
                  <BarChart3 className="text-purple-600" size={20} />
                </div>
                <div className="text-3xl font-bold text-purple-600">{profitMargin}%</div>
                <div className="text-xs text-gray-500 mt-1">Average margin</div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-sm text-gray-600">Inventory Value</div>
                  <Package className="text-orange-600" size={20} />
                </div>
                <div className="text-3xl font-bold text-gray-900">${inventoryValue.toLocaleString()}</div>
                <div className="text-xs text-gray-500 mt-1">Current stock value</div>
              </div>
            </div>

            {/* Top Selling Items */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ShoppingCart size={20} className="text-blue-600" />
                  Top Selling Items
                </h3>
                {topSellingItems.length > 0 ? (
                  <div className="space-y-4">
                    {topSellingItems.map((item, index) => (
                      <div key={index} className="flex items-center justify-between pb-3 border-b last:border-0">
                        <div>
                          <div className="font-medium text-gray-900">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.quantity} units sold</div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold text-gray-900">${item.revenue.toLocaleString()}</div>
                          <div className="text-sm text-green-600">+${item.profit.toFixed(0)} profit</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">No sales data available</p>
                )}
              </div>

              {/* Inventory Health */}
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <AlertTriangle size={20} className="text-orange-600" />
                  Inventory Health
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">In Stock Items</div>
                      <div className="text-sm text-gray-600">Items above minimum stock</div>
                    </div>
                    <div className="text-2xl font-bold text-green-600">
                      {items.filter(i => i.quantity >= i.minStock).length}
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-red-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">Low Stock Items</div>
                      <div className="text-sm text-gray-600">Items below minimum stock</div>
                    </div>
                    <div className="text-2xl font-bold text-red-600">
                      {lowStockItems.length}
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-900">Total SKUs</div>
                      <div className="text-sm text-gray-600">Unique product types</div>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">
                      {items.length}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Bills Summary */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Transactions</h3>
              <div className="space-y-3">
                {bills.slice(0, 5).map(bill => (
                  <div key={bill.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <FileText className="text-blue-600" size={20} />
                      </div>
                      <div>
                        <div className="font-medium text-gray-900">{bill.billNumber} - {bill.customerName}</div>
                        <div className="text-sm text-gray-500">{bill.date}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">${bill.total.toLocaleString()}</div>
                      <div className="text-sm text-green-600">+${bill.profit.toFixed(0)} profit</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Inventory Page */}
        {activePage === 'inventory' && (
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Package className="text-blue-600" size={36} />
                Inventory Management
              </h2>
              <p className="text-gray-600 mt-2">Manage your stock levels and product catalog</p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-sm text-gray-600 mb-1">Total Items</div>
                <div className="text-3xl font-bold text-gray-900">{items.length}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-sm text-gray-600 mb-1">Total Stock</div>
                <div className="text-3xl font-bold text-gray-900">{items.reduce((sum, item) => sum + item.quantity, 0)}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-sm text-gray-600 mb-1">Low Stock Items</div>
                <div className="text-3xl font-bold text-red-600">{lowStockItems.length}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-sm text-gray-600 mb-1">Inventory Value</div>
                <div className="text-3xl font-bold text-green-600">${inventoryValue.toLocaleString()}</div>
              </div>
            </div>

            {/* Controls */}
            <div className="bg-white p-6 rounded-lg shadow mb-6">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="flex-1 w-full md:w-auto">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                    <input
                      type="text"
                      placeholder="Search by name or SKU..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-4 w-full md:w-auto">
                  <select
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => openModal()}
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 whitespace-nowrap"
                  >
                    <Plus size={20} />
                    Add Item
                  </button>
                </div>
              </div>
            </div>

            {/* Inventory Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Item</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Min Stock</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cost</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Margin</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredItems.map(item => {
                      const margin = ((item.price - item.cost) / item.price * 100).toFixed(1);
                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{item.name}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">{item.sku}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">{item.category}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-900">{item.quantity}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-600">{item.minStock}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-900">${item.cost}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-gray-900">${item.price}</td>
                          <td className="px-6 py-4 whitespace-nowrap text-green-600">{margin}%</td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {item.quantity < item.minStock ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                                <AlertTriangle size={14} />
                                Low Stock
                              </span>
                            ) : (
                              <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                                In Stock
                              </span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex gap-2">
                              <button
                                onClick={() => openModal(item)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Edit2 size={18} />
                              </button>
                              <button
                                onClick={() => deleteItem(item.id)}
                                className="text-red-600 hover:text-red-800"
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
              </div>
            </div>
          </div>
        )}

        {/* Bills Page */}
        {activePage === 'bills' && (
          <div>
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <FileText className="text-blue-600" size={36} />
                Bills & Invoices
              </h2>
              <p className="text-gray-600 mt-2">Create and manage customer bills</p>
            </div>

            {/* Bills Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-sm text-gray-600 mb-1">Total Bills</div>
                <div className="text-3xl font-bold text-gray-900">{bills.length}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-sm text-gray-600 mb-1">Total Revenue</div>
                <div className="text-3xl font-bold text-green-600">${totalRevenue.toLocaleString()}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-sm text-gray-600 mb-1">Total Profit</div>
                <div className="text-3xl font-bold text-blue-600">${totalProfit.toLocaleString()}</div>
              </div>
              <div className="bg-white p-6 rounded-lg shadow">
                <div className="text-sm text-gray-600 mb-1">Pending Bills</div>
                <div className="text-3xl font-bold text-orange-600">{bills.filter(b => b.status === 'Pending').length}</div>
              </div>
            </div>

            {/* Create Bill Button */}
            <div className="mb-6 flex justify-end">
              <button
                onClick={openBillModal}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
              >
                <Plus size={20} />
                Create New Bill
              </button>
            </div>

            {/* Bills List */}
            <div className="space-y-4">
              {bills.map(bill => (
                <div key={bill.id} className="bg-white rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">{bill.billNumber}</h3>
                      <p className="text-gray-600">{bill.customerName}</p>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <Calendar size={14} />
                        {bill.date}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900">${bill.total.toLocaleString()}</div>
                      <div className="text-sm text-green-600 font-medium">Profit: ${bill.profit.toFixed(2)}</div>
                      <select
                        value={bill.status}
                        onChange={(e) => updateBillStatus(bill.id, e.target.value)}
                        className={`mt-2 px-3 py-1 rounded-full text-xs font-medium ${
                          bill.status === 'Paid'
                            ? 'bg-green-100 text-green-700'
                            : bill.status === 'Pending'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Paid">Paid</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <button
                      onClick={() => setViewingBill(viewingBill === bill.id ? null : bill.id)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      {viewingBill === bill.id ? 'Hide' : 'Show'} Items
                    </button>
                    
                    {viewingBill === bill.id && (
                      <div className="mt-4">
                        <table className="w-full">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Item</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Quantity</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Price</th>
                              <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Total</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y">
                            {bill.items.map((item, idx) => (
                              <tr key={idx}>
                                <td className="px-4 py-2 text-sm">{item.name}</td>
                                <td className="px-4 py-2 text-sm">{item.quantity}</td>
                                <td className="px-4 py-2 text-sm">${item.price}</td>
                                <td className="px-4 py-2 text-sm font-medium">${(item.quantity * item.price).toFixed(2)}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              
              {bills.length === 0 && (
                <div className="bg-white rounded-lg shadow p-12 text-center">
                  <FileText size={48} className="mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">No bills created yet</p>
                  <button
                    onClick={openBillModal}
                    className="mt-4 text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Create your first bill
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Inventory Item Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-gray-900">
                  {editingItem ? 'Edit Item' : 'Add New Item'}
                </h2>
                <button onClick={closeModal} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>
              <div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Item Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <input
                      type="text"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.quantity}
                        onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Min Stock</label>
                      <input
                        type="number"
                        min="0"
                        value={formData.minStock}
                        onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Cost ($)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.cost}
                        onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={closeModal}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    {editingItem ? 'Update' : 'Add'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Create Bill Modal */}
        {showBillModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-3xl w-full p-6 max-h-screen overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-900">Create New Bill</h2>
                <button onClick={() => setShowBillModal(false)} className="text-gray-400 hover:text-gray-600">
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                    <input
                      type="text"
                      value={billForm.customerName}
                      onChange={(e) => setBillForm({ ...billForm, customerName: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter customer name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                    <input
                      type="date"
                      value={billForm.date}
                      onChange={(e) => setBillForm({ ...billForm, date: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="border-t pt-4">
                  <h3 className="font-medium text-gray-900 mb-3">Add Items</h3>
                  <div className="flex gap-3 mb-4">
                    <select
                      value={selectedItem}
                      onChange={(e) => setSelectedItem(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Select an item</option>
                      {items.filter(i => i.quantity > 0).map(item => (
                        <option key={item.id} value={item.id}>
                          {item.name} - ${item.price} (Available: {item.quantity})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min="1"
                      value={selectedQuantity}
                      onChange={(e) => setSelectedQuantity(e.target.value)}
                      className="w-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Qty"
                    />
                    <button
                      onClick={addItemToBill}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
                    >
                      <Plus size={20} />
                      Add
                    </button>
                  </div>

                  {billForm.items.length > 0 && (
                    <div className="border rounded-lg overflow-hidden">
                      <table className="w-full">
                        <thead className="bg-gray-50">
                          <tr>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Item</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Quantity</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Price</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Total</th>
                            <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {billForm.items.map((item, idx) => (
                            <tr key={idx}>
                              <td className="px-4 py-3">{item.name}</td>
                              <td className="px-4 py-3">{item.quantity}</td>
                              <td className="px-4 py-3">${item.price}</td>
                              <td className="px-4 py-3 font-medium">${(item.quantity * item.price).toFixed(2)}</td>
                              <td className="px-4 py-3">
                                <button
                                  onClick={() => removeItemFromBill(item.itemId)}
                                  className="text-red-600 hover:text-red-800"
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

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between items-center text-gray-700">
                    <span>Subtotal:</span>
                    <span className="font-medium">${calculateBillTotal().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-gray-700">
                    <span>Cost:</span>
                    <span className="font-medium">${calculateBillCost().toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-bold border-t pt-2">
                    <span>Profit:</span>
                    <span className="text-green-600">${(calculateBillTotal() - calculateBillCost()).toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowBillModal(false)}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveBill}
                    disabled={!billForm.customerName || billForm.items.length === 0}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                  >
                    Create Bill
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}