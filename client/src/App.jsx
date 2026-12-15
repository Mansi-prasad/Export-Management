import { useState } from "react";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";
import Dashboard from "./pages/Dashboard";
import LeadManagement from "./pages/LeadManagement";
import BuyerDiscovery from "./pages/BuyerDiscovery";
import Auth from "./pages/Auth";
import Campaigns from "./pages/Campaigns";
import EmailHistory from "./pages/EmailHistory";
import { useAuth } from "./context/useAuth";
import EmailValidation from "./pages/EmailValidation";
import Reports from "./pages/Reports";
import EmailTemplates from "./pages/EmailTemplates";
import Settings from "./pages/Settings";

import AIClassification from "./pages/AIClassification";

function App() {
  const [activePage, setActivePage] = useState("Dashboard");
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-500">
        Loading workspace...
      </div>
    );
  }

  if (!user) return <Auth />;

  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <div className="flex-1 min-w-0">
        <Header />

        <main className="p-5 md:p-8">
          {activePage === "Email Validation" ? (
            <EmailValidation />
          ) : activePage === "Buyer Discovery" ? (
            <BuyerDiscovery />
          ) : activePage === "Lead Management" ? (
            <LeadManagement />
          ) : activePage === "Dashboard" ? (
            <Dashboard />
          ) : activePage === "Email Templates" ? (
            <EmailTemplates />
          ) : activePage === "Campaigns" ? (
            <Campaigns />
          ) : activePage === "Email History" ? (
            <EmailHistory />
          ) : activePage === "AI Classification" ? (
            <AIClassification />
          ) : activePage === "Reports" ? (
            <Reports />
          ) : activePage === "Settings" ? (
            <Settings />
          ) : (
            <div className="p-6">
              <h1 className="text-xl font-semibold">{activePage}</h1>
              <p className="mt-2 text-gray-500 dark:text-gray-400">This page is coming soon.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
