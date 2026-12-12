import {
  Users,
  Mail,
  Building2,
  Send,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import LeadChart from "../components/dashboard/LeadChart";
import BuyerChart from "../components/dashboard/BuyerChart";
import RecentLeads from "../components/dashboard/RecentLeads";

import useLeads from "../hooks/useLeads";

const Dashboard = () => {
  const { leads, loading, error } = useLeads();

  const totalLeads = leads.length;

  const validEmails = leads.filter(
    (lead) => lead.emailStatus === "Valid"
  ).length;

  const businessBuyers = leads.filter(
    (lead) => lead.buyerType !== "Other"
  ).length;

  // Email sending will be implemented in a later phase.
  const emailsSent = 0;

  if (loading) {
    return (
      <div className="p-8 text-gray-500">
        Loading dashboard data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-red-600">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Dashboard Overview
        </h1>

        <p className="text-gray-500 mt-1">
          Track your export business buyer discovery activities.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <StatCard
          title="Total Leads"
          value={totalLeads.toLocaleString()}
          description="Total buyers collected"
          icon={Users}
          color="blue"
        />

        <StatCard
          title="Valid Emails"
          value={validEmails.toLocaleString()}
          description={
            totalLeads
              ? `${((validEmails / totalLeads) * 100).toFixed(1)}% of total leads`
              : "No leads available"
          }
          icon={Mail}
          color="green"
        />

        <StatCard
          title="Business Buyers"
          value={businessBuyers.toLocaleString()}
          description="Potential business customers"
          icon={Building2}
          color="purple"
        />

        <StatCard
          title="Emails Sent"
          value={emailsSent}
          description="Total outreach emails"
          icon={Send}
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <LeadChart leads={leads} />
        <BuyerChart leads={leads} />
      </div>

      <RecentLeads leads={leads} />
    </div>
  );
};

export default Dashboard;