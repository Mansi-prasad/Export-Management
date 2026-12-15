
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  Users,
  Mail,
  BrainCircuit,
  Send,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  LoaderCircle,
  FileBarChart,
} from "lucide-react";
import api from "../services/api";

const COLORS = [
  "#635BDB",
  "#0891B2",
  "#16A34A",
  "#F59E0B",
  "#EC4899",
  "#64748B",
];

const extractArray = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.leads)) return response.leads;
  if (Array.isArray(response?.campaigns)) return response.campaigns;
  if (Array.isArray(response?.logs)) return response.logs;
  if (Array.isArray(response?.data?.leads)) return response.data.leads;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
};

export default function Reports() {
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [leadResponse, campaignResponse, historyResponse] =
        await Promise.all([
          api.get("/leads", {
            params: { page: 1, limit: 1000 },
          }),
          api.get("/campaigns"),
          api.get("/campaigns/history", {
            params: { page: 1, limit: 100 },
          }),
        ]);

      setLeads(extractArray(leadResponse.data));
      setCampaigns(extractArray(campaignResponse.data));
      setHistory(extractArray(historyResponse.data));
    } catch (err) {
      console.error("Reports loading error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load report data. Check your backend APIs."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const stats = useMemo(() => {
    const validEmails = leads.filter(
      (lead) => lead.emailStatus === "Valid"
    ).length;

    const classified = leads.filter(
      (lead) => lead.aiClassification?.classifiedAt
    ).length;

    const sent = history.filter(
      (item) => item.status === "Sent"
    ).length;

    const failed = history.filter(
      (item) => item.status === "Failed"
    ).length;

    const highPriority = leads.filter(
      (lead) => lead.aiClassification?.priority === "High"
    ).length;

    return {
      totalLeads: leads.length,
      validEmails,
      classified,
      highPriority,
      totalCampaigns: campaigns.length,
      sent,
      failed,
    };
  }, [leads, campaigns, history]);

  const buyerData = useMemo(() => {
    const counts = {};

    leads.forEach((lead) => {
      const type = lead.aiClassification?.buyerType;
      if (type) counts[type] = (counts[type] || 0) + 1;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
    }));
  }, [leads]);

  const campaignData = useMemo(
    () =>
      campaigns.map((campaign) => ({
        name:
          campaign.name?.length > 16
            ? `${campaign.name.slice(0, 16)}...`
            : campaign.name || "Campaign",
        Sent: campaign.sentCount || 0,
        Failed: campaign.failedCount || 0,
      })),
    [campaigns]
  );

  const recentHistory = history.slice(0, 8);

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center gap-2 text-gray-500">
        <LoaderCircle size={20} className="animate-spin" />
        Loading reports...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FileBarChart size={25} className="text-[#635BDB]" />
            <h1 className="text-2xl font-bold text-gray-800">
              Reports & Analytics
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Monitor lead discovery, buyer classification and email campaigns.
          </p>
        </div>

        <button
          onClick={loadReports}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <RefreshCw size={16} />
          Refresh Reports
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Users size={21} />}
          label="Total Leads"
          value={stats.totalLeads}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          icon={<Mail size={21} />}
          label="Valid Emails"
          value={stats.validEmails}
          color="bg-green-50 text-green-600"
        />
        <StatCard
          icon={<BrainCircuit size={21} />}
          label="AI Classified"
          value={stats.classified}
          color="bg-purple-50 text-purple-600"
        />
        <StatCard
          icon={<Send size={21} />}
          label="Emails Sent"
          value={stats.sent}
          color="bg-cyan-50 text-cyan-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800">
            AI Buyer-Type Distribution
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Leads grouped by their AI-recommended buyer type.
          </p>

          {buyerData.length === 0 ? (
            <EmptyChart message="No AI-classified leads available yet." />
          ) : (
            <div className="mt-4 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={buyerData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label
                  >
                    {buyerData.map((item, index) => (
                      <Cell
                        key={item.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-gray-800">
            Campaign Performance
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Successfully sent and failed emails per campaign.
          </p>

          {campaignData.length === 0 ? (
            <EmptyChart message="No campaigns available yet." />
          ) : (
            <div className="mt-4 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={campaignData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 11 }}
                  />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Bar
                    dataKey="Sent"
                    fill="#16A34A"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="Failed"
                    fill="#EF4444"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SmallStat label="Campaigns Created" value={stats.totalCampaigns} />
        <SmallStat label="High Priority Leads" value={stats.highPriority} />
        <SmallStat label="Failed Emails" value={stats.failed} />
        <SmallStat
          label="Email Success Rate"
          value={
            stats.sent + stats.failed === 0
              ? "—"
              : `${Math.round(
                  (stats.sent / (stats.sent + stats.failed)) * 100
                )}%`
          }
        />
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800">
            Recent Email Activity
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Latest recipient delivery records.
          </p>
        </div>

        {recentHistory.length === 0 ? (
          <EmptyChart message="No email activity recorded yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-3">Recipient</th>
                  <th className="px-5 py-3">Campaign</th>
                  <th className="px-5 py-3">Subject</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {recentHistory.map((item) => (
                  <tr key={item._id}>
                    <td className="px-5 py-4 text-sm text-gray-700">
                      {item.recipient}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {item.campaign?.name || "—"}
                    </td>
                    <td className="max-w-[220px] truncate px-5 py-4 text-sm text-gray-600">
                      {item.subject || "—"}
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          item.status === "Sent"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-gray-500">
                      {item.sentAt
                        ? new Date(item.sentAt).toLocaleString()
                        : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <p className="text-xs text-gray-400">
        Reports reflect the records returned by the connected APIs.
        Email success indicates SMTP acceptance, not confirmed inbox delivery.
      </p>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <h3 className="mt-2 text-2xl font-bold text-gray-800">
            {value}
          </h3>
        </div>
        <div className={`rounded-lg p-3 ${color}`}>{icon}</div>
      </div>
    </div>
  );
}

function SmallStat({ label, value }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-xl font-bold text-gray-800">{value}</p>
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="flex h-[260px] items-center justify-center text-center text-sm text-gray-400">
      {message}
    </div>
  );
}
