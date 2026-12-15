
import { useEffect, useMemo, useState } from "react";
import {
  Send, Plus, RefreshCw, Paperclip, Users,
  LoaderCircle, CheckCircle, AlertCircle,
} from "lucide-react";

import {
  fetchCampaignLeads,
  fetchEmailTemplates,
  fetchCampaigns,
  createEmailCampaign,
  sendEmailCampaign,
} from "../services/leadService";

const getRecords = (response) => {
  const candidates = [
    response?.data,
    response?.leads,
    response?.results,
    response?.data?.leads,
  ];

  return candidates.find(Array.isArray) || [];
};

const statusStyle = (status) => {
  if (status === "Sent") return "bg-green-100 text-green-700";
  if (status === "Partially Sent") return "bg-amber-100 text-amber-700";
  if (status === "Failed") return "bg-red-100 text-red-700";
  if (status === "Sending") return "bg-blue-100 text-blue-700";
  return "bg-gray-100 text-gray-600";
};

export default function Campaigns() {
  const [leads, setLeads] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [selectedIds, setSelectedIds] = useState([]);
  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [sendingId, setSendingId] = useState(null);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const validLeads = useMemo(
    () => leads.filter((lead) => lead.emailStatus === "Valid" && lead.email),
    [leads]
  );

  const loadData = async () => {
    try {
      setLoading(true);
      setError("");

      const [leadResponse, templateResponse, campaignResponse] =
        await Promise.all([
          fetchCampaignLeads(),
          fetchEmailTemplates(),
          fetchCampaigns(),
        ]);

      setLeads(getRecords(leadResponse));
      setTemplates(getRecords(templateResponse));
      setCampaigns(getRecords(campaignResponse));
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load campaign data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredLeads = validLeads.filter((lead) =>
    `${lead.companyName || ""} ${lead.email || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const toggleLead = (id) => {
    setSelectedIds((old) =>
      old.includes(id) ? old.filter((item) => item !== id) : [...old, id]
    );
  };

  const toggleAll = () => {
    const visibleIds = filteredLeads.map((lead) => lead._id);
    const allSelected = visibleIds.every((id) => selectedIds.includes(id));

    setSelectedIds((old) =>
      allSelected
        ? old.filter((id) => !visibleIds.includes(id))
        : [...new Set([...old, ...visibleIds])]
    );
  };

  const resetForm = () => {
    setName("");
    setTemplateId("");
    setSelectedIds([]);
    setAttachment(null);
    setShowForm(false);
  };

  const handleCreate = async (e) => {
    e.preventDefault();

    if (selectedIds.length === 0) {
      setError("Please select at least one valid email recipient.");
      return;
    }

    if (selectedIds.length > 50) {
      setError("A campaign can contain a maximum of 50 recipients.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const formData = new FormData();
      formData.append("name", name);
      formData.append("templateId", templateId);
      formData.append("leadIds", JSON.stringify(selectedIds));

      if (attachment) {
        formData.append("attachment", attachment);
      }

      await createEmailCampaign(formData);

      setMessage("Campaign created successfully as a draft.");
      resetForm();
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create campaign."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSend = async (campaign) => {
    const confirmed = window.confirm(
      `Send "${campaign.name}" to the selected valid email recipients?`
    );

    if (!confirmed) return;

    try {
      setSendingId(campaign._id);
      setError("");
      setMessage("");

      const response = await sendEmailCampaign(campaign._id);
      const summary = response.summary;

      setMessage(
        `Campaign finished. Sent: ${summary?.sent ?? 0}, failed: ${summary?.failed ?? 0}.`
      );

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Campaign sending failed."
      );
      await loadData();
    } finally {
      setSendingId(null);
    }
  };

  const totalSent = campaigns.reduce(
    (sum, campaign) => sum + (campaign.sentCount || 0),
    0
  );

  const totalFailed = campaigns.reduce(
    (sum, campaign) => sum + (campaign.failedCount || 0),
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Email Campaigns
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Create and manage personalized product marketing campaigns.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={loadData}
            className="flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm text-gray-600 hover:bg-gray-50"
          >
            <RefreshCw size={16} /> Refresh
          </button>

          <button
            onClick={() => {
              setError("");
              setMessage("");
              setShowForm(true);
            }}
            className="flex items-center gap-2 rounded-lg bg-[#635BDB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5148c5]"
          >
            <Plus size={17} /> Create Campaign
          </button>
        </div>
      </div>

      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          <CheckCircle size={17} /> {message}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          <AlertCircle size={17} /> {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <SummaryCard label="Total Campaigns" value={campaigns.length} />
        <SummaryCard label="Emails Sent" value={totalSent} />
        <SummaryCard label="Failed Emails" value={totalFailed} />
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="space-y-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-gray-800">
              Create New Campaign
            </h2>
            <button
              type="button"
              onClick={resetForm}
              className="text-sm text-gray-500 hover:text-gray-800"
            >
              Cancel
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-700">
                Campaign Name
              </span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="USA Singing Bowl Campaign"
                className="field"
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-gray-700">
                Email Template
              </span>
              <select
                value={templateId}
                onChange={(e) => setTemplateId(e.target.value)}
                required
                className="field"
              >
                <option value="">Choose a template</option>
                {templates.map((template) => (
                  <option key={template._id} value={template._id}>
                    {template.name} — {template.subject}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div>
            <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h3 className="text-sm font-semibold text-gray-800">
                  Select Recipients ({selectedIds.length}/50)
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Only leads marked Valid are available for selection.
                </p>
              </div>

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search company or email"
                className="field sm:max-w-xs"
              />
            </div>

            <div className="overflow-hidden rounded-lg border border-gray-200">
              <div className="flex items-center justify-between bg-gray-50 px-4 py-3">
                <span className="text-xs font-medium text-gray-600">
                  {filteredLeads.length} matching valid leads
                </span>
                <button
                  type="button"
                  onClick={toggleAll}
                  className="text-xs font-semibold text-[#635BDB]"
                >
                  Select / deselect visible
                </button>
              </div>

              <div className="max-h-64 divide-y divide-gray-100 overflow-y-auto">
                {filteredLeads.length === 0 ? (
                  <p className="p-5 text-center text-sm text-gray-500">
                    No valid email recipients found.
                  </p>
                ) : (
                  filteredLeads.map((lead) => (
                    <label
                      key={lead._id}
                      className="flex cursor-pointer items-center gap-3 px-4 py-3 hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(lead._id)}
                        onChange={() => toggleLead(lead._id)}
                        className="h-4 w-4 accent-[#635BDB]"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-gray-800">
                          {lead.companyName}
                        </span>
                        <span className="block truncate text-xs text-gray-500">
                          {lead.email}
                        </span>
                      </span>
                      <span className="text-xs text-green-600">Valid</span>
                    </label>
                  ))
                )}
              </div>
            </div>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-gray-700">
              Product Catalogue / Presentation (PDF)
            </span>
            <div className="rounded-lg border border-dashed border-gray-300 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <Paperclip className="text-gray-400" size={21} />
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={(e) => {
                    const file = e.target.files?.[0] || null;

                    if (
                      file &&
                      (file.type !== "application/pdf" ||
                        !file.name.toLowerCase().endsWith(".pdf"))
                    ) {
                      setError("Please select a valid PDF file.");
                      e.target.value = "";
                      setAttachment(null);
                      return;
                    }

                    if (file && file.size > 10 * 1024 * 1024) {
                      setError("PDF must be 10 MB or smaller.");
                      e.target.value = "";
                      setAttachment(null);
                      return;
                    }

                    setError("");
                    setAttachment(file);
                  }}
                  className="min-w-0 text-sm text-gray-600"
                />
              </div>
              {attachment && (
                <p className="mt-2 text-xs text-green-700">
                  Selected: {attachment.name}
                </p>
              )}
              <p className="mt-2 text-xs text-gray-400">
                PDF only, maximum 10 MB. Attachment is optional.
              </p>
            </div>
          </label>

          <div className="flex flex-wrap justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={resetForm}
              className="rounded-lg border px-4 py-2.5 text-sm text-gray-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={
                saving ||
                !name.trim() ||
                !templateId ||
                selectedIds.length === 0 ||
                selectedIds.length > 50
              }
              className="flex items-center gap-2 rounded-lg bg-[#635BDB] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving && <LoaderCircle size={16} className="animate-spin" />}
              Save Draft Campaign
            </button>
          </div>
        </form>
      )}

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-800">Campaign List</h2>
          <p className="mt-1 text-sm text-gray-500">
            Review campaign status and delivery results.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <LoaderCircle className="animate-spin text-[#635BDB]" />
          </div>
        ) : campaigns.length === 0 ? (
          <p className="py-14 text-center text-sm text-gray-500">
            No campaigns created yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                <tr>
                  <th className="px-5 py-4">Campaign</th>
                  <th className="px-5 py-4">Template</th>
                  <th className="px-5 py-4">Recipients</th>
                  <th className="px-5 py-4">Sent</th>
                  <th className="px-5 py-4">Failed</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {campaigns.map((campaign) => (
                  <tr key={campaign._id} className="hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {campaign.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        {new Date(campaign.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-600">
                      {campaign.template?.name || "Template"}
                    </td>
                    <td className="px-5 py-4 text-sm text-gray-700">
                      {campaign.totalRecipients || campaign.leadIds?.length || 0}
                    </td>
                    <td className="px-5 py-4 text-sm text-green-700">
                      {campaign.sentCount || 0}
                    </td>
                    <td className="px-5 py-4 text-sm text-red-600">
                      {campaign.failedCount || 0}
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${statusStyle(campaign.status)}`}>
                        {campaign.status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {campaign.status === "Draft" ? (
                        <button
                          onClick={() => handleSend(campaign)}
                          disabled={sendingId === campaign._id}
                          className="flex items-center gap-1.5 rounded-lg bg-[#635BDB] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {sendingId === campaign._id ? (
                            <LoaderCircle size={14} className="animate-spin" />
                          ) : (
                            <Send size={14} />
                          )}
                          Send
                        </button>
                      ) : (
                        <span className="text-xs text-gray-400">Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="rounded-lg bg-purple-50 p-3 text-[#635BDB]">
          <Users size={20} />
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-1 text-2xl font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </div>
  );
}
