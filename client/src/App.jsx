import { useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import LeadManagement from "./pages/LeadManagement";
import BuyerDiscovery from "./pages/BuyerDiscovery";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="flex-1 min-w-0">
        <Header />

        <main className="p-5 md:p-8">
          {activePage === "Dashboard" ? (
            <Dashboard />
          ) : activePage === "Lead Management" ? (
            <LeadManagement />
          ) : activePage === "Buyer Discovery" ? (
            <BuyerDiscovery />
          ) : (
            <div className="bg-white rounded-xl p-8 border">
              <h2 className="text-xl font-semibold text-gray-800">
                {activePage}
              </h2>
              <p className="text-gray-500 mt-2">....</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
