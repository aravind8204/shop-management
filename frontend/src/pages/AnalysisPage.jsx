import {
  TrendingUp,
  IndianRupee,
  Package,
  ShoppingCart,
  AlertTriangle,
  BarChart3,
  FileText,
} from "lucide-react";
import StatsCard from "../components/StatsCard";
import { useInventory } from "../context/InventoryContext";
import AnalysisChart from "../components/AnalysisChart";


const AnalysisPage = () => {

  const {items,bills} = useInventory();
  // FULL LOGIC EXACT COPY FROM YOUR FILE
  const lowStockItems = items.filter(item => item.quantity < item.minstock);
    const inventoryValue = items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    const totalRevenue = bills.reduce((sum, bill) => sum + bill.total, 0);
    const totalProfit = bills.reduce((sum, bill) => sum + bill.profit, 0);
    const profitMargin = totalRevenue > 0 ? ((totalProfit / totalRevenue) * 100).toFixed(1) : 0;
  
    const itemSales = {};
    bills.forEach(bill => {
      bill.items.forEach(item => {
        if (!itemSales[item._id]) {
          itemSales[item._id] = { name: item.item.name, quantity: 0, revenue: 0, profit: 0 };
        }
        itemSales[item._id].quantity += item.quantity;
        itemSales[item._id].revenue += item.quantity * item.item.price;
        itemSales[item._id].profit += item.quantity * (item.item.price - item.item.cost);
      });
    });
    const topSellingItems = Object.values(itemSales).sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  
    return (
      <div>
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <TrendingUp className="text-blue-600" size={36} />
            Profit Analysis
          </h2>
          <p className="text-gray-600 mt-2">Track your revenue, profit margins, and top performing items</p>
        </div>
  
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <StatsCard 
            label="Total Revenue" 
            value={`₹${totalRevenue.toLocaleString()}`}
            icon={IndianRupee}
            color="text-green-600"
            subtext={`From ${bills.length} bills`}
          />
          <StatsCard 
            label="Total Profit" 
            value={`₹${totalProfit.toLocaleString()}`}
            icon={TrendingUp}
            color="text-green-600"
            subtext="Net earnings"
          />
          <StatsCard 
            label="Profit Margin" 
            value={`${profitMargin}%`}
            icon={BarChart3}
            color="text-purple-600"
            subtext="Average margin"
          />
          <StatsCard 
            label="Inventory Value" 
            value={`₹${inventoryValue.toLocaleString()}`}
            icon={Package}
            color="text-orange-600"
            subtext="Current stock value"
          />
        </div>

        <div className="mb-8">
          <AnalysisChart bills={bills} />
        </div>

  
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
                      <div className="font-bold text-gray-900">₹{item.revenue.toLocaleString()}</div>
                      <div className="text-sm text-green-600">+₹{item.profit.toFixed(0)} profit</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500 text-center py-8">No sales data available</p>
            )}
          </div>
  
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
                  {items.filter(i => i.quantity >= i.minstock).length}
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
                    <div className="font-medium text-gray-900">{bill.billno}</div>
                    <div className="text-sm text-gray-500">{bill.date}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">₹{bill.total.toLocaleString()}</div>
                  <div className="text-sm text-green-600">+₹{bill.profit.toFixed(0)} profit</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
};

export default AnalysisPage;
