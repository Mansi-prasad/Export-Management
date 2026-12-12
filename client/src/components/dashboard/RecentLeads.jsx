import { Mail, Phone } from "lucide-react";

const RecentLeads = ({ leads = [] }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">
            Recent Leads
          </h3>
          <p className="text-sm text-gray-500">
            Latest buyers added to your database
          </p>
        </div>

        <span className="text-sm text-blue-600 font-medium">
          {leads.length} Leads
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-sm text-gray-500 border-b">
              <th className="py-3 pr-4">Company</th>
              <th className="py-3 pr-4">Contact</th>
              <th className="py-3 pr-4">Buyer Type</th>
              <th className="py-3 pr-4">Location</th>
              <th className="py-3">Email Status</th>
            </tr>
          </thead>

          <tbody>
            {leads.length > 0 ? (
              leads.slice(0, 5).map((lead) => (
                <tr
                  key={lead._id}
                  className="border-b last:border-0 text-sm"
                >
                  <td className="py-4 pr-4">
                    <p className="font-medium text-gray-800">
                      {lead.companyName}
                    </p>
                    <p className="text-gray-500 text-xs flex items-center gap-1 mt-1">
                      <Mail size={12} />
                      {lead.email || "No email"}
                    </p>
                  </td>

                  <td className="py-4 pr-4 text-gray-600">
                    <p>{lead.contactName || "N/A"}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1 mt-1">
                      <Phone size={12} />
                      {lead.phone || "N/A"}
                    </p>
                  </td>

                  <td className="py-4 pr-4 text-gray-600">
                    {lead.buyerType}
                  </td>

                  <td className="py-4 pr-4 text-gray-600">
                    {[lead.city, lead.state, lead.country]
                      .filter(Boolean)
                      .join(", ") || "N/A"}
                  </td>

                  <td className="py-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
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
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="py-8 text-center text-gray-500"
                >
                  No leads found. Add your first buyer.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RecentLeads;