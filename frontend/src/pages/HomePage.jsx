import React, { useState } from "react";
import Sidebar from "../components/Sidebar";
import ProfitAnalysisPage from "./AnalysisPage";
import InventoryPage from "./InventoryPage";
import BillsPage from "./BillPage";
import CategoryPage from "./CategoryPage";



// ============================================
// MAIN APP COMPONENT
// ============================================

export default function HomePage() {

  const [activePage, setActivePage] = useState('analysis');

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="ml-64 p-8">
        {activePage === 'analysis' && (
          <ProfitAnalysisPage />
        )}

        {activePage === 'inventory' && (
          <InventoryPage />
        )}

        {activePage === 'bills' && (
          <BillsPage />
        )}

        {activePage === 'categories' && (
          <CategoryPage />
        )}

      </div>
    </div>
  );
}