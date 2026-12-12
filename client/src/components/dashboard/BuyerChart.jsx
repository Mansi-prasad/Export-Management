import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#8B5CF6", "#EF4444", "#64748B"];

const BuyerChart = ({ leads = [] }) => {
  const buyerTypes = [
    "Importer",
    "Retailer",
    "Wholesaler",
    "Distributor",
    "Wellness Store",
    "Other",
  ];

  const data = buyerTypes
    .map((type) => ({
      name: type,
      value: leads.filter((lead) => lead.buyerType === type).length,
    }))
    .filter((item) => item.value > 0);

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800">
        Buyer Classification
      </h3>

      <p className="text-sm text-gray-500 mb-4">
        Leads by business category
      </p>

      {data.length > 0 ? (
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label
            >
              {data.map((entry, index) => (
                <Cell
                  key={entry.name}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      ) : (
        <div className="h-[300px] flex items-center justify-center text-gray-500">
          No buyer classification data available.
        </div>
      )}
    </div>
  );
};

export default BuyerChart;