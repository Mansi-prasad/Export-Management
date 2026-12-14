import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { fetchLeads } from "../services/leadService";

export default function Reports() {
  const [leads, setLeads] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetchLeads({ limit: 100 })
      .then((result) => active && setLeads(result.data || []))
      .catch((err) => active && setError(err.response?.data?.message || "Unable to load report data."));
    return () => { active = false; };
  }, []);

  const downloadCsv = () => {
    const headers = ["Company","Contact","Email","Country","Buyer Type","Email Status"];
    const rows = leads.map((lead) => [lead.companyName, lead.contactName, lead.email, lead.country, lead.buyerType, lead.emailStatus]);
    const csv = [headers, ...rows].map((row) => row.map((value) => `"${String(value || "").replace(/"/g,'""')}"`).join(",")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url; link.download = "exportflow-leads.csv"; link.click();
    URL.revokeObjectURL(url);
  };

  const valid = leads.filter((lead) => lead.emailStatus === "Valid").length;
  const countries = new Set(leads.map((lead) => lead.country).filter(Boolean)).size;
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center"><div><h1 className="text-2xl font-bold text-slate-800">Reports</h1><p className="text-slate-500 mt-1">Export buyer pipeline summaries.</p></div><button onClick={downloadCsv} disabled={!leads.length} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg disabled:opacity-50"><Download size={18} /> Export CSV</button></div>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">{error}</div>}
      <div className="grid sm:grid-cols-3 gap-4">
        {[["Total Leads", leads.length], ["Valid Emails", valid], ["Target Countries", countries]].map(([label, value]) => <div key={label} className="bg-white border rounded-xl p-5"><p className="text-sm text-slate-500">{label}</p><p className="text-3xl font-bold mt-2">{value}</p></div>)}
      </div>
    </div>
  );
}