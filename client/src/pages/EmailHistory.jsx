import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { fetchCampaigns, deleteCampaign } from "../services/campaignService";

export default function EmailHistory() {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    fetchCampaigns()
      .then((result) => setCampaigns(result.data || []))
      .catch((err) => setError(err.response?.data?.message || "Unable to load campaign history."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;
    fetchCampaigns()
      .then((result) => {
        if (active) setCampaigns(result.data || []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Unable to load campaign history.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const remove = async (id) => {
    if (!window.confirm("Delete this campaign?")) return;
    await deleteCampaign(id);
    load();
  };

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold text-slate-800">Email History</h1><p className="text-slate-500 mt-1">Review saved outreach campaigns.</p></div>
      {error && <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">{error}</div>}
      <div className="bg-white border rounded-xl overflow-hidden">
        {loading ? <p className="p-8 text-slate-500">Loading history...</p> : campaigns.length === 0 ?
          <p className="p-8 text-slate-500">No campaigns prepared yet.</p> :
          <table className="w-full text-left"><thead className="bg-slate-50 text-sm text-slate-500"><tr><th className="p-4">Campaign</th><th className="p-4">Recipients</th><th className="p-4">Status</th><th className="p-4">Created</th><th className="p-4"></th></tr></thead>
          <tbody>{campaigns.map((campaign) => <tr key={campaign._id} className="border-t text-sm"><td className="p-4"><b>{campaign.name}</b><p className="text-xs text-slate-500 mt-1">{campaign.subject}</p></td><td className="p-4">{campaign.recipientCount}</td><td className="p-4"><span className="px-2 py-1 rounded-full bg-blue-100 text-blue-700 text-xs">{campaign.status}</span></td><td className="p-4 text-slate-500">{new Date(campaign.createdAt).toLocaleDateString()}</td><td className="p-4"><button onClick={() => remove(campaign._id)} className="text-red-600"><Trash2 size={17} /></button></td></tr>)}</tbody></table>}
      </div>
    </div>
  );
}