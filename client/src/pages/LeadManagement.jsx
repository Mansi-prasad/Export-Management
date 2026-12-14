import { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  fetchLeads,
  createLead,
  updateLead,
  deleteLead,
} from "../services/leadService";

const initialForm = {
  companyName: "",
  contactName: "",
  email: "",
  phone: "",
  website: "",
  country: "",
  state: "",
  city: "",
  buyerType: "Other",
  source: "Manual",
  emailStatus: "Pending",
  notes: "",
};

const LeadManagement = () => {
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [buyerType, setBuyerType] = useState("");
  const [country, setCountry] = useState("");
  const [emailStatus, setEmailStatus] = useState("");

  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalLeads: 0,
    totalPages: 0,
    currentPage: 1,
    limit: 10,
  });

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [saving, setSaving] = useState(false);

  const loadLeads = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await fetchLeads({
        page,
        limit: 10,
        search,
        buyerType,
        country,
        emailStatus,
      });

      setLeads(result.data || []);
      setPagination(
        result.pagination || {
          totalLeads: 0,
          totalPages: 0,
          currentPage: 1,
          limit: 10,
        },
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load leads.");
    } finally {
      setLoading(false);
    }
  }, [page, search, buyerType, country, emailStatus]);

  useEffect(() => {
    let active = true;
    fetchLeads({
      page,
      limit: 10,
      search,
      buyerType,
      country,
      emailStatus,
    })
      .then((result) => {
        if (!active) return;
        setLeads(result.data || []);
        setPagination(
          result.pagination || {
            totalLeads: 0,
            totalPages: 0,
            currentPage: 1,
            limit: 10,
          },
        );
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "Unable to load leads.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, search, buyerType, country, emailStatus]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openAddForm = () => {
    setEditingId(null);
    setFormData(initialForm);
    setShowForm(true);
  };

  const openEditForm = (lead) => {
    setEditingId(lead._id);

    setFormData({
      ...initialForm,
      ...lead,
    });

    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");

      if (editingId) {
        await updateLead(editingId, formData);
      } else {
        await createLead(formData);
      }

      setShowForm(false);
      setEditingId(null);
      setFormData(initialForm);

      // Return to page 1 so newly created lead is visible.
      setPage(1);

      if (page === 1) {
        await loadLeads();
      }
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save lead.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this lead?",
    );

    if (!confirmed) return;

    try {
      setError("");
      await deleteLead(id);
      await loadLeads();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete lead.");
    }
  };

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleFilterChange = (setter) => (e) => {
    setter(e.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Lead Management</h1>
          <p className="text-gray-500 mt-1">
            Manage and organize your international business buyers.
          </p>
        </div>

        <button
          onClick={openAddForm}
          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg"
        >
          <Plus size={18} />
          Add New Lead
        </button>
      </div>

      {/* Error message */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg flex items-center justify-between gap-3">
          <span>{error}</span>
          <button onClick={() => setError("")} aria-label="Close error">
            <X size={18} />
          </button>
        </div>
      )}

      {/* Search and filters */}
      <div className="bg-white border border-gray-200 rounded-xl p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="text"
              value={search}
              onChange={handleSearch}
              placeholder="Search company, contact, email..."
              className="w-full border rounded-lg pl-10 pr-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <select
            value={buyerType}
            onChange={handleFilterChange(setBuyerType)}
            className="border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Buyer Types</option>
            <option value="Importer">Importer</option>
            <option value="Retailer">Retailer</option>
            <option value="Wholesaler">Wholesaler</option>
            <option value="Distributor">Distributor</option>
            <option value="Wellness Store">Wellness Store</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="text"
            value={country}
            onChange={handleFilterChange(setCountry)}
            placeholder="Filter by country"
            className="border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
          />

          <select
            value={emailStatus}
            onChange={handleFilterChange(setEmailStatus)}
            className="border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Email Statuses</option>
            <option value="Pending">Pending</option>
            <option value="Valid">Valid</option>
            <option value="Invalid">Invalid</option>
          </select>
        </div>
      </div>

      {/* Leads table */}
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">All Leads</h2>
            <p className="text-sm text-gray-500 mt-1">
              {pagination.totalLeads} buyers found
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left min-w-[900px]">
            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-5 py-3">Company / Contact</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Location</th>
                <th className="px-5 py-3">Buyer Type</th>
                <th className="px-5 py-3">Email Status</th>
                <th className="px-5 py-3">Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-gray-500">
                    Loading leads...
                  </td>
                </tr>
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-gray-500">
                    No leads found.
                  </td>
                </tr>
              ) : (
                leads.map((lead) => (
                  <tr
                    key={lead._id}
                    className="border-t text-sm hover:bg-gray-50"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-gray-800">
                        {lead.companyName}
                      </p>
                      <p className="text-gray-500 mt-1">
                        {lead.contactName || "No contact name"}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {lead.email || "N/A"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {[lead.city, lead.state, lead.country]
                        .filter(Boolean)
                        .join(", ") || "N/A"}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {lead.buyerType}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                          lead.emailStatus === "Valid"
                            ? "bg-green-100 text-green-700"
                            : lead.emailStatus === "Invalid"
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {lead.emailStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => openEditForm(lead)}
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                          title="Edit lead"
                        >
                          <Pencil size={17} />
                        </button>

                        <button
                          onClick={() => handleDelete(lead._id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          title="Delete lead"
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="p-4 border-t flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-gray-500">
            Page {pagination.currentPage} of {pagination.totalPages || 1}
          </p>

          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="p-2 border rounded-lg disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              disabled={page >= pagination.totalPages || loading}
              onClick={() => setPage((current) => current + 1)}
              className="p-2 border rounded-lg disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Add / Edit form */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="p-5 border-b flex items-center justify-between sticky top-0 bg-white">
              <h2 className="text-lg font-semibold text-gray-800">
                {editingId ? "Edit Lead" : "Add New Lead"}
              </h2>

              <button
                onClick={() => setShowForm(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  ["companyName", "Company Name", true],
                  ["contactName", "Contact Person"],
                  ["email", "Email Address"],
                  ["phone", "Phone Number"],
                  ["website", "Website"],
                  ["country", "Country"],
                  ["state", "State"],
                  ["city", "City"],
                ].map(([name, label, required]) => (
                  <div key={name}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      {label}
                      {required && " *"}
                    </label>

                    <input
                      name={name}
                      value={formData[name] || ""}
                      onChange={handleInputChange}
                      required={Boolean(required)}
                      type={name === "email" ? "email" : "text"}
                      className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Buyer Type
                  </label>
                  <select
                    name="buyerType"
                    value={formData.buyerType}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2.5"
                  >
                    {[
                      "Importer",
                      "Retailer",
                      "Wholesaler",
                      "Distributor",
                      "Wellness Store",
                      "Other",
                    ].map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Lead Source
                  </label>
                  <select
                    name="source"
                    value={formData.source}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2.5"
                  >
                    {[
                      "Google",
                      "Google Maps",
                      "LinkedIn",
                      "ImportYeti",
                      "Trade Show",
                      "Manual",
                      "Other",
                    ].map((source) => (
                      <option key={source} value={source}>
                        {source}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Status
                  </label>
                  <select
                    name="emailStatus"
                    value={formData.emailStatus}
                    onChange={handleInputChange}
                    className="w-full border rounded-lg px-3 py-2.5"
                  >
                    {["Pending", "Valid", "Invalid"].map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes
                </label>
                <textarea
                  name="notes"
                  value={formData.notes}
                  onChange={handleInputChange}
                  rows="3"
                  className="w-full border rounded-lg px-3 py-2.5 outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Add any useful information about this buyer..."
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 border rounded-lg text-gray-700"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                      ? "Update Lead"
                      : "Save Lead"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadManagement;
