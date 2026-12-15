
import { useEffect, useState } from "react";
import {
  History, Search, RefreshCw, LoaderCircle,
  CheckCircle, XCircle, Mail,
} from "lucide-react";

import { fetchEmailHistory } from "../services/leadService";

export default function EmailHistory() {
  const [logs, setLogs] = useState([]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadHistory = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetchEmailHistory({
        page,
        limit: 20,
        ...(status ? { status } : {}),
      });

      setLogs(response.data || []);
      setPagination(
        response.pagination || { total: 0, totalPages: 1 }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load email history."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [page, status]);

  const filteredLogs = logs.filter((log) =>
    `${log.recipient || ""} ${log.companyName || ""} ${log.subject || ""} ${log.campaign?.name || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const sentCount = logs.filter((log) => log.status === "Sent").length;
  const failedCount = logs.filter((log) => log.status === "Failed").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <History className="text-[#635BDB]" size={25} />
            <h1 className="text-2xl font-bold text-gray-800">
              Email History
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Track email sending activity and campaign delivery results.
          </p>
        </div>

        <button
          onClick={loadHistory}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} /> Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <HistoryCard label="Records on This Page" value={logs.length} />
        <HistoryCard label="Sent on This Page" value={sentCount} />
        <HistoryCard label="Failed on This Page" value={failedCount} />
      </div>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-semibold text-gray-800">
              Email Activity
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {pagination.total || 0} total email records
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search emails..."
                className="field pl-9 sm:w-56"
              />
            </div>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="field sm:w-36"
            >
              <option value="">All Statuses</option>
              <option value="Sent">Sent</option>
              <option value="Failed">Failed</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-gray-500">
            <LoaderCircle className="animate-spin" size={19} />
            Loading email history...
          </div>
        ) : filteredLogs.length === 0 ? (
          <div className="py-16 text-center">
            <Mail className="mx-auto mb-3 text-gray-400" size={32} />
            <p className="font-medium text-gray-700">No email records found</p>
            <p className="mt-1 text-sm text-gray-500">
              Sent and failed campaign emails will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Recipient</th>
                  <th className="px-5 py-4">Campaign</th>
                  <th className="px-5 py-4">Subject</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredLogs.map((log) => (
                  <tr key={log._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="text-sm font-medium text-gray-800">
                        {log.companyName || log.lead?.companyName || "Unknown company"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {log.recipient}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-gray-600">
                      {log.campaign?.name || "Campaign"}
                    </td>

                    <td className="max-w-[220px] truncate px-5 py-4 text-sm text-gray-600">
                      {log.subject || "—"}
                    </td>

                    <td className="px-5 py-4">
                      {log.status === "Sent" ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
                          <CheckCircle size={13} /> Sent
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700">
                          <XCircle size={13} /> Failed
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-xs text-gray-500">
                      {log.sentAt
                        ? new Date(log.sentAt).toLocaleString()
                        : new Date(log.createdAt).toLocaleString()}
                    </td>

                    <td className="max-w-[220px] px-5 py-4 text-xs text-gray-500">
                      {log.status === "Failed"
                        ? log.error || "Sending failed"
                        : log.messageId || "SMTP accepted"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4">
          <p className="text-xs text-gray-500">
            Page {page} of {Math.max(pagination.totalPages || 1, 1)}
          </p>

          <div className="flex gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((old) => old - 1)}
              className="rounded-lg border px-3 py-2 text-xs font-medium text-gray-600 disabled:opacity-40"
            >
              Previous
            </button>
            <button
              disabled={page >= (pagination.totalPages || 1) || loading}
              onClick={() => setPage((old) => old + 1)}
              className="rounded-lg border px-3 py-2 text-xs font-medium text-gray-600 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function HistoryCard({ label, value }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-gray-800">{value}</p>
    </div>
  );
}
