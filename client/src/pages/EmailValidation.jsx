import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Mail,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";

import {
  fetchLeadsForValidation,
  validatePendingEmails,
} from "../services/leadService";

const EmailValidation = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [validationResult, setValidationResult] = useState(null);

  const loadLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetchLeadsForValidation();

      const candidates = [
        response,
        response?.leads,
        response?.data,
        response?.data?.leads,
        response?.data?.data,
        response?.results,
      ];

      const records = candidates.find(Array.isArray) || [];
      // Support common response structures from the leads API.

      if (!Array.isArray(records)) {
        throw new Error("Unexpected leads API response.");
      }

      setLeads(records);
    } catch (err) {
      console.error("Failed to load leads:", err);
      setError(
        err.response?.data?.message || err.message || "Failed to load leads.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const stats = useMemo(() => {
    return {
      total: leads.length,
      valid: leads.filter((lead) => lead.emailStatus === "Valid").length,
      invalid: leads.filter((lead) => lead.emailStatus === "Invalid").length,
      pending: leads.filter((lead) => lead.emailStatus === "Pending").length,
      missing: leads.filter((lead) => !lead.email?.trim()).length,
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (lead.companyName || "").toLowerCase().includes(searchText) ||
        (lead.contactName || "").toLowerCase().includes(searchText) ||
        (lead.email || "").toLowerCase().includes(searchText);

      let matchesStatus = true;

      if (statusFilter === "Missing Email") {
        matchesStatus = !lead.email?.trim();
      } else if (statusFilter !== "All") {
        matchesStatus = lead.emailStatus === statusFilter;
      }

      return matchesSearch && matchesStatus;
    });
  }, [leads, search, statusFilter]);

  const handleValidation = async () => {
    try {
      setValidating(true);
      setError("");
      setValidationResult(null);

      const response = await validatePendingEmails();

      setValidationResult(response.summary);
      await loadLeads();
    } catch (err) {
      console.error("Email validation failed:", err);
      setError(
        err.response?.data?.message || "Email validation failed. Try again.",
      );
    } finally {
      setValidating(false);
    }
  };

  const statusStyle = (status, email) => {
    if (!email?.trim()) {
      return "bg-gray-100 text-gray-600";
    }

    if (status === "Valid") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Invalid") {
      return "bg-red-100 text-red-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  const statusIcon = (status, email) => {
    if (!email?.trim()) return <AlertCircle size={14} />;
    if (status === "Valid") return <CheckCircle size={14} />;
    if (status === "Invalid") return <XCircle size={14} />;
    return <Clock size={14} />;
  };

  const statCards = [
    {
      title: "Total Leads",
      value: stats.total,
      icon: Mail,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Valid Emails",
      value: stats.valid,
      icon: CheckCircle,
      color: "bg-green-50 text-green-600",
    },
    {
      title: "Invalid Emails",
      value: stats.invalid,
      icon: XCircle,
      color: "bg-red-50 text-red-600",
    },
    {
      title: "Pending Emails",
      value: stats.pending,
      icon: Clock,
      color: "bg-yellow-50 text-yellow-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Email Validation</h1>
          <p className="text-gray-500 mt-1">
            Check email formats and manage lead email statuses.
          </p>
        </div>

        <button
          onClick={handleValidation}
          disabled={validating || loading || stats.pending === 0}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ShieldCheck size={18} />
          {validating ? "Validating..." : "Validate Pending Emails"}
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;

          return (
            <div
              key={card.title}
              className="bg-white border border-gray-200 rounded-xl p-5"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.title}</p>
                  <h2 className="text-2xl font-bold text-gray-800 mt-2">
                    {card.value}
                  </h2>
                </div>

                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon size={22} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Missing email information */}
      <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="text-orange-600 shrink-0 mt-0.5" size={20} />
        <div>
          <h3 className="font-semibold text-orange-800">
            Leads without email addresses: {stats.missing}
          </h3>
          <p className="text-sm text-orange-700 mt-1">
            These leads are excluded from email format validation. Add an email
            address before attempting validation.
          </p>
        </div>
      </div>

      {/* Validation result */}
      {validationResult && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle className="text-green-600" size={20} />
            <h3 className="font-semibold text-green-800">
              Validation Completed
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <p className="text-2xl font-bold text-gray-800">
                {validationResult.totalChecked}
              </p>
              <p className="text-sm text-gray-600">Checked</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-700">
                {validationResult.valid}
              </p>
              <p className="text-sm text-gray-600">Valid</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-red-600">
                {validationResult.invalid}
              </p>
              <p className="text-sm text-gray-600">Invalid</p>
            </div>
            <div>
              <p className="text-2xl font-bold text-yellow-600">
                {validationResult.skipped}
              </p>
              <p className="text-sm text-gray-600">Skipped</p>
            </div>
          </div>
        </div>
      )}

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">
          {error}
        </div>
      )}

      {/* Leads table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h2 className="font-semibold text-gray-800 text-lg">
                Email Records
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Review and filter the email status of your buyers.
              </p>
            </div>

            <button
              onClick={loadLeads}
              disabled={loading}
              className="flex items-center justify-center gap-2 border border-gray-300 rounded-lg px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>

          {/* Search and filter */}
          <div className="flex flex-col sm:flex-row gap-3 mt-5">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company, contact or email..."
                className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
            >
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Valid">Valid</option>
              <option value="Invalid">Invalid</option>
              <option value="Missing Email">Missing Email</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="p-10 text-center text-gray-500">
            Loading email records...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-10 text-center">
            <Mail className="mx-auto text-gray-300" size={36} />
            <p className="text-gray-600 font-medium mt-3">
              No email records found
            </p>
            <p className="text-gray-400 text-sm mt-1">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase">
                <tr>
                  <th className="px-5 py-4 font-medium">Company</th>
                  <th className="px-5 py-4 font-medium">Contact</th>
                  <th className="px-5 py-4 font-medium">Email Address</th>
                  <th className="px-5 py-4 font-medium">Country</th>
                  <th className="px-5 py-4 font-medium">Email Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredLeads.map((lead) => (
                  <tr key={lead._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800 text-sm">
                        {lead.companyName}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {lead.contactName || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {lead.email || "No email available"}
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {lead.country || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${statusStyle(
                          lead.emailStatus,
                          lead.email,
                        )}`}
                      >
                        {statusIcon(lead.emailStatus, lead.email)}
                        {!lead.email?.trim()
                          ? "Missing Email"
                          : lead.emailStatus || "Pending"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="px-5 py-4 border-t border-gray-100 text-sm text-gray-500">
          Showing {filteredLeads.length} of {leads.length} leads
        </div>
      </div>

      <p className="text-xs text-gray-400">
        Note: This feature checks email syntax only. It does not confirm that an
        email inbox exists or can receive messages.
      </p>
    </div>
  );
};

export default EmailValidation;
