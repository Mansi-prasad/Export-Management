
import { useEffect, useState } from "react";
import {
  Plus, Pencil, Trash2, Eye, X, LoaderCircle,
  Mail, Search, Save,
} from "lucide-react";

import {
  fetchEmailTemplates,
  createEmailTemplate,
  updateEmailTemplate,
  deleteEmailTemplate,
} from "../services/leadService";

const emptyForm = {
  name: "",
  subject: "",
  description: "",
  body: "",
};

export default function EmailTemplates() {
  const [templates, setTemplates] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [preview, setPreview] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadTemplates = async () => {
    try {
      setLoading(true);
      const response = await fetchEmailTemplates();
      setTemplates(response.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load templates.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const openEdit = (template) => {
    setForm({
      name: template.name || "",
      subject: template.subject || "",
      description: template.description || "",
      body: template.body || "",
    });
    setEditingId(template._id);
    setShowForm(true);
    setError("");
    setMessage("");
  };

  const handleChange = (e) => {
    setForm((old) => ({
      ...old,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setError("");
      setMessage("");

      if (editingId) {
        await updateEmailTemplate(editingId, form);
        setMessage("Template updated successfully.");
      } else {
        await createEmailTemplate(form);
        setMessage("Template created successfully.");
      }

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);
      await loadTemplates();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save template.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this template?")) {
      return;
    }

    try {
      setError("");
      setMessage("");
      await deleteEmailTemplate(id);
      setMessage("Template deleted successfully.");
      await loadTemplates();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete template.");
    }
  };

  const filteredTemplates = templates.filter((template) =>
    `${template.name} ${template.subject}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Mail className="text-[#635BDB]" size={25} />
            <h1 className="text-2xl font-bold text-gray-800">
              Email Templates
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500">
            Create reusable and personalized marketing emails.
          </p>
        </div>

        <button
          onClick={openCreate}
          className="flex items-center justify-center gap-2 rounded-lg bg-[#635BDB] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5148c5]"
        >
          <Plus size={17} /> Create Template
        </button>
      </div>

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="relative max-w-sm">
        <Search
          size={17}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
        />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search templates..."
          className="w-full rounded-lg border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#635BDB]"
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <LoaderCircle className="animate-spin text-[#635BDB]" />
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white py-16 text-center">
          <Mail className="mx-auto mb-3 text-gray-400" size={32} />
          <p className="font-medium text-gray-700">No templates found</p>
          <p className="mt-1 text-sm text-gray-500">
            Create your first email template to get started.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTemplates.map((template) => (
            <div
              key={template._id}
              className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="rounded-lg bg-purple-50 p-3 text-[#635BDB]">
                    <Mail size={20} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-semibold text-gray-800">
                      {template.name}
                    </h3>
                    <p className="mt-1 text-xs text-gray-400">
                      {new Date(template.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              </div>

              <p className="mt-4 text-sm font-medium text-gray-700">
                {template.subject}
              </p>
              <p className="mt-2 line-clamp-2 text-sm text-gray-500">
                {template.description || "No description"}
              </p>

              <div className="mt-5 flex flex-wrap gap-2 border-t border-gray-100 pt-4">
                <button
                  onClick={() => setPreview(template)}
                  className="flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium text-gray-600 hover:bg-gray-50"
                >
                  <Eye size={14} /> Preview
                </button>

                <button
                  onClick={() => openEdit(template)}
                  className="flex items-center gap-1.5 rounded-lg border border-purple-200 px-3 py-2 text-xs font-medium text-[#635BDB] hover:bg-purple-50"
                >
                  <Pencil size={14} /> Edit
                </button>

                <button
                  onClick={() => handleDelete(template._id)}
                  className="flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/40 p-4">
          <form
            onSubmit={handleSubmit}
            className="my-6 w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-800">
                {editingId ? "Edit Template" : "Create Email Template"}
              </h2>
              <button type="button" onClick={() => setShowForm(false)}>
                <X size={20} className="text-gray-500" />
              </button>
            </div>

            <div className="space-y-4">
              <Field label="Template Name">
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  placeholder="Singing Bowl Introduction"
                  className="field"
                />
              </Field>

              <Field label="Email Subject">
                <input
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  required
                  placeholder="Explore our singing bowls collection"
                  className="field"
                />
              </Field>

              <Field label="Description">
                <input
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Introduction email for international buyers"
                  className="field"
                />
              </Field>

              <Field label="Email Body (HTML supported)">
                <textarea
                  name="body"
                  value={form.body}
                  onChange={handleChange}
                  required
                  rows={9}
                  placeholder="<p>Hello {{contactName}},</p>"
                  className="field font-mono text-xs"
                />
              </Field>

              <div className="rounded-lg bg-purple-50 p-3 text-xs text-purple-800">
                Personalization placeholders:
                <p className="mt-2 font-mono">
                  {"{{companyName}}"} · {"{{contactName}}"} · {"{{country}}"}
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="rounded-lg border px-4 py-2 text-sm text-gray-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-lg bg-[#635BDB] px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {saving && <LoaderCircle size={15} className="animate-spin" />}
                <Save size={15} />
                {editingId ? "Update Template" : "Save Template"}
              </button>
            </div>
          </form>
        </div>
      )}

      {preview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-2xl rounded-xl bg-white p-5 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold text-gray-800">Template Preview</h2>
              <button onClick={() => setPreview(null)}>
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-gray-500">Subject</p>
            <p className="mb-4 font-medium text-gray-800">
              {preview.subject}
            </p>

            <iframe
              title="Email template preview"
              sandbox=""
              srcDoc={`<!doctype html><html><body style="font-family:Arial,sans-serif;padding:20px;color:#333;">${preview.body}</body></html>`}
              className="h-80 w-full rounded-lg border border-gray-200 bg-white"
            />
            <p className="mt-3 text-xs text-gray-400">
              Preview uses the template HTML. Recipient placeholders are not populated here.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </span>
      {children}
    </label>
  );
}
