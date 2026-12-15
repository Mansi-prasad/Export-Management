
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BrainCircuit,
  Sparkles,
  RefreshCw,
  Search,
  Users,
  Target,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import {
  fetchLeads,
  classifyBulkLeads,
  classifySingleLead,
} from "../services/leadService";

const buyerTypes = [
  "Importer",
  "Retailer",
  "Wholesaler",
  "Distributor",
  "Wellness Store",
  "Other",
];

const getLeadArray = (response) => {
  const candidates = [
    response,
    response?.leads,
    response?.data,
    response?.data?.leads,
    response?.data?.data,
    response?.results,
  ];

  return candidates.find(Array.isArray) || [];
};

const getApiErrorMessage = (error, fallback) =>
  error.response?.data?.error || error.response?.data?.message || fallback;

const getPriorityClass = (priority) => {
  switch (priority) {
    case "High":
      return "bg-red-100 text-red-700";
    case "Medium":
      return "bg-amber-100 text-amber-700";
    case "Low":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-gray-100 text-gray-600";
  }
};

export default function AIClassification() {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [classifyingId, setClassifyingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [bulkLimit, setBulkLimit] = useState("10");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [bulkSummary, setBulkSummary] = useState(null);

  const loadLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetchLeads({
        page: 1,
        limit: 1000,
      });

      setLeads(getLeadArray(response));
    } catch (err) {
      console.error("Failed to load leads:", err);
      setError(
        err.response?.data?.message || "Unable to load leads."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  const classifiedLeads = useMemo(
    () => leads.filter((lead) => lead.aiClassification?.classifiedAt),
    [leads]
  );

  const unclassifiedLeads = useMemo(
    () => leads.filter((lead) => !lead.aiClassification?.classifiedAt),
    [leads]
  );

  const highPriority = classifiedLeads.filter(
    (lead) => lead.aiClassification?.priority === "High"
  ).length;

  const buyerDistribution = useMemo(() => {
    return buyerTypes.map((type) => ({
      type,
      count: classifiedLeads.filter(
        (lead) => lead.aiClassification?.buyerType === type
      ).length,
    }));
  }, [classifiedLeads]);

  const maxBuyerCount = Math.max(
    ...buyerDistribution.map((item) => item.count),
    1
  );

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const classification = lead.aiClassification;
      const company = lead.companyName || "";
      const contact = lead.contactName || "";

      const matchesSearch =
        company.toLowerCase().includes(search.toLowerCase()) ||
        contact.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "All" ||
        (filter === "Unclassified" && !classification?.classifiedAt) ||
        classification?.priority === filter ||
        classification?.buyerType === filter;

      return matchesSearch && matchesFilter;
    });
  }, [leads, search, filter]);

  const handleBulkClassification = async () => {
    try {
      setBulkLoading(true);
      setError("");
      setMessage("");
      setBulkSummary(null);

      const response = await classifyBulkLeads(Number(bulkLimit));

      setBulkSummary(response.summary || null);
      setMessage(response.message || "Bulk classification completed.");

      await loadLeads();

      const failedResult = response.results?.find((result) => !result.success);
      if (failedResult) {
        setError(failedResult.message || "Some leads could not be classified.");
      }
    } catch (err) {
      console.error("Bulk classification failed:", err);
      setError(getApiErrorMessage(err, "Bulk classification failed. Please try again."));
    } finally {
      setBulkLoading(false);
    }
  };

  const handleSingleClassification = async (leadId) => {
    try {
      setClassifyingId(leadId);
      setError("");
      setMessage("");

      const response = await classifySingleLead(leadId);

      setMessage(
        response.message || "Lead classified successfully."
      );

      await loadLeads();
    } catch (err) {
      console.error("Individual classification failed:", err);
      setError(getApiErrorMessage(err, "Unable to classify this lead."));
    } finally {
      setClassifyingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2">
            <BrainCircuit size={25} className="text-[#635BDB]" />
            <h1 className="text-2xl font-bold text-gray-800">
              AI Buyer Classification
            </h1>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Use Gemini AI to identify potential buyers and their
            product interests.
          </p>
        </div>

        <button
          onClick={loadLeads}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Alerts */}
      {message && (
        <div className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle size={18} className="mt-0.5 shrink-0" />
          <div>
            <p>{message}</p>

            {bulkSummary && (
              <p className="mt-1">
                Processed: {bulkSummary.totalProcessed} ·
                Classified: {bulkSummary.classified} ·
                Failed: {bulkSummary.failed}
              </p>
            )}
          </div>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          icon={<Users size={21} />}
          label="Total Leads"
          value={leads.length}
          color="bg-blue-50 text-blue-600"
        />

        <StatCard
          icon={<CheckCircle size={21} />}
          label="Classified Leads"
          value={classifiedLeads.length}
          color="bg-green-50 text-green-600"
        />

        <StatCard
          icon={<Target size={21} />}
          label="High Priority"
          value={highPriority}
          color="bg-red-50 text-red-600"
        />

        <StatCard
          icon={<Sparkles size={21} />}
          label="Pending Classification"
          value={unclassifiedLeads.length}
          color="bg-purple-50 text-purple-600"
        />
      </div>

      {/* Bulk classification */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="text-[#635BDB]" size={21} />
              <h2 className="font-semibold text-gray-800">
                Bulk AI Classification
              </h2>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              Classify multiple unclassified leads using Gemini AI.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <select
              value={bulkLimit}
              onChange={(e) => setBulkLimit(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#635BDB]"
            >
              <option value="5">Classify 5 leads</option>
              <option value="10">Classify 10 leads</option>
              <option value="15">Classify 15 leads</option>
              <option value="25">Classify 25 leads</option>
            </select>

            <button
              onClick={handleBulkClassification}
              disabled={bulkLoading || unclassifiedLeads.length === 0}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#635BDB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#5148c5] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {bulkLoading ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Classifying...
                </>
              ) : (
                <>
                  <BrainCircuit size={17} />
                  Run AI Classification
                </>
              )}
            </button>
          </div>
        </div>

        <p className="mt-3 text-xs text-gray-400">
          {unclassifiedLeads.length} leads are waiting for
          classification. The backend processes up to 25 leads per
          request.
        </p>
      </section>

      {/* Buyer type distribution */}
      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="mb-5">
          <h2 className="font-semibold text-gray-800">
            Buyer-Type Distribution
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Distribution of AI-classified leads by recommended buyer type.
          </p>
        </div>

        {classifiedLeads.length === 0 ? (
          <div className="rounded-lg bg-gray-50 py-10 text-center text-sm text-gray-500">
            No classified leads yet. Run AI classification to see the
            distribution.
          </div>
        ) : (
          <div className="space-y-4">
            {buyerDistribution.map((item) => (
              <div
                key={item.type}
                className="grid grid-cols-[110px_1fr_35px] items-center gap-3"
              >
                <span className="text-xs font-medium text-gray-600 sm:text-sm">
                  {item.type}
                </span>

                <div className="h-3 overflow-hidden rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full bg-[#635BDB] transition-all"
                    style={{
                      width: `${
                        (item.count / maxBuyerCount) * 100
                      }%`,
                    }}
                  />
                </div>

                <span className="text-right text-sm font-semibold text-gray-700">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Classification table */}
      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-gray-800">
              Lead Classification Results
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              AI recommendations and confidence scores for each lead.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Search company..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#635BDB] sm:w-52"
              />
            </div>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-[#635BDB]"
            >
              <option value="All">All Leads</option>
              <option value="Unclassified">Unclassified</option>
              <option value="High">High Priority</option>
              <option value="Medium">Medium Priority</option>
              <option value="Low">Low Priority</option>
              {buyerTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
            <LoaderCircle className="animate-spin" size={19} />
            Loading leads...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="py-16 text-center text-sm text-gray-500">
            No leads found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Company</th>
                  <th className="px-5 py-4 font-semibold">AI Buyer Type</th>
                  <th className="px-5 py-4 font-semibold">Priority</th>
                  <th className="px-5 py-4 font-semibold">Confidence</th>
                  <th className="px-5 py-4 font-semibold">Product Interest</th>
                  <th className="px-5 py-4 font-semibold">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredLeads.map((lead) => {
                  const classification = lead.aiClassification;
                  const isClassified = Boolean(
                    classification?.classifiedAt
                  );
                  const confidence = classification?.confidence;

                  return (
                    <tr
                      key={lead._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="px-5 py-4">
                        <p className="font-medium text-gray-800">
                          {lead.companyName}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {lead.contactName || "No contact"} ·{" "}
                          {lead.country || "No country"}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {isClassified ? (
                          <span className="rounded-full bg-purple-50 px-3 py-1.5 text-xs font-medium text-purple-700">
                            {classification.buyerType}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">
                            Not classified
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {isClassified ? (
                          <span
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${getPriorityClass(
                              classification.priority
                            )}`}
                          >
                            {classification.priority}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-400">
                            —
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {isClassified &&
                        typeof confidence === "number" ? (
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-20 overflow-hidden rounded-full bg-gray-100">
                              <div
                                className="h-full rounded-full bg-[#635BDB]"
                                style={{ width: `${confidence}%` }}
                              />
                            </div>
                            <span className="text-xs font-semibold text-gray-700">
                              {confidence}%
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">
                            —
                          </span>
                        )}
                      </td>

                      <td className="max-w-[230px] px-5 py-4 text-sm text-gray-600">
                        {classification?.productInterest || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <button
                          onClick={() =>
                            handleSingleClassification(lead._id)
                          }
                          disabled={classifyingId === lead._id}
                          className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#635BDB] px-3 py-2 text-xs font-semibold text-[#635BDB] transition hover:bg-purple-50 disabled:opacity-50"
                        >
                          {classifyingId === lead._id ? (
                            <>
                              <LoaderCircle
                                size={14}
                                className="animate-spin"
                              />
                              Working...
                            </>
                          ) : (
                            <>
                              <Sparkles size={14} />
                              {isClassified ? "Reclassify" : "Classify"}
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        <div className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
          Showing {filteredLeads.length} of {leads.length} leads
        </div>
      </section>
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

        <div className={`rounded-lg p-3 ${color}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
