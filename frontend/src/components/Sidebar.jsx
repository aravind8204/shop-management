import { Package, TrendingUp, FileText , ListTree } from "lucide-react";

const Sidebar = ({ activePage, setActivePage }) => {
  const navItems = [
    { id: "analysis", label: "Profit Analysis", icon: TrendingUp },
    { id: "inventory", label: "Inventory", icon: Package },
    { id: "bills", label: "Bills", icon: FileText },
    {id: "categories", label: "Categories", icon: ListTree}
  ];

  return (
    <div className="fixed left-0 top-0 h-full w-64 bg-gray-900 text-white p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Package size={28} />
          InvenTrack
        </h1>
        <p className="text-gray-400 text-sm mt-1">Inventory & Billing</p>
      </div>

      <nav className="space-y-2">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg ${
                activePage === item.id
                  ? "bg-blue-600 text-white"
                  : "text-gray-300 hover:bg-gray-800"
              }`}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;
