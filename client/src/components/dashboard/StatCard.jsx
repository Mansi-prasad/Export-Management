
export default function StatCard({
  title,
  value,
  description,
  icon: Icon,
  color
}) {
  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
      <div className="flex justify-between items-center">
        <p className="text-sm text-slate-500">{title}</p>

        <div className={`p-3 rounded-lg ${color}`}>
          <Icon size={21} />
        </div>
      </div>

      <h3 className="text-2xl font-bold text-slate-800 mt-4">
        {value}
      </h3>

      <p className="text-xs text-slate-500 mt-2">
        {description}
      </p>
    </div>
  );
}
