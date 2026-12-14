import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import { fetchLeads } from "../services/leadService";
import { createCampaign } from "../services/campaignService";

export default function Campaigns() {
  const [leads, setLeads] = useState([]);
  const [selected, setSelected] = useState([]);
  const [form, setForm] = useState({ name: "", subject: "", content: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchLeads({ limit: 100 })
      .then((result) => active && setLeads((result.data || []).filter((lead) => lead.email)))
      .catch((err) => active && setError(err.response?.data?.message || "Unable to load leads."));
    return () => { active = false; };
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      await createCampaign({ ...form, recipientIds: selected, status: "Prepared" });
      setMessage(`Campaign prepared for ${selected.length} recipient(s).`);
      setForm({ name: "", subject: "", content: "" });
      setSelected([]);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to prepare campaign.");
    }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-800">Campaigns</h1><p className="text-slate-500 mt-1">Prepare and save outreach campaigns.</p></div>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">{error}</div>}
      {message && <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg">{message}</div>}
      <form onSubmit={submit} className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border rounded-xl p-5 space-y-4">
          <input required placeholder="Campaign name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="w-full border rounded-lg px-3 py-2.5" />
          <input required placeholder="Email subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full border rounded-lg px-3 py-2.5" />
          <textarea required rows="10" placeholder="Write your outreach message..." value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} className="w-full border rounded-lg px-3 py-2.5" />
          <button type="submit" disabled={selected.length === 0} className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-lg disabled:opacity-50"><Send size={18} /> Save Campaign</button>
        </div>
        <div className="bg-white border rounded-xl p-5">
          <div className="flex justify-between mb-4"><h2 className="font-semibold">Recipients</h2><span className="text-sm text-slate-500">{selected.length} selected</span></div>
          <div className="max-h-96 overflow-y-auto space-y-2">
            {leads.map((lead) => (
              <label key={lead._id} className="flex items-start gap-3 p-3 border rounded-lg">
                <input type="checkbox" checked={selected.includes(lead._id)} onChange={(e) => setSelected((current) => e.target.checked ? [...current, lead._id] : current.filter((id) => id !== lead._id))} />
                <span><b className="block text-sm">{lead.companyName}</b><span className="text-xs text-slate-500">{lead.email}</span></span>
              </label>
            ))}
            {leads.length === 0 && <p className="text-sm text-slate-500">No leads with email addresses found.</p>}
          </div>
        </div>
      </form>
    </div>
  );
}