import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const LeadChart = ({ leads = [] }) => {
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const date = new Date();

    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));

    const month = date.getMonth();
    const year = date.getFullYear();

    const count = leads.filter((lead) => {
      const createdDate = new Date(lead.createdAt);

      return (
        createdDate.getMonth() === month &&
        createdDate.getFullYear() === year
      );
    }).length;

    return {
      month: date.toLocaleString("en-US", {
        month: "short",
      }),
      leads: count,
    };
  });

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-800">
        Lead Acquisition
      </h3>

      <p className="text-sm text-gray-500 mb-4">
        Monthly buyer leads collected
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={monthlyData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="month" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar
            dataKey="leads"
            fill="#3B82F6"
            radius={[6, 6, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LeadChart;