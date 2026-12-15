
import {
  LayoutDashboard,
  Search,
  Users,
  MailCheck,
  BrainCircuit,
  Send,
  History,
  ChartColumn,
  Settings,
  Globe
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Buyer Discovery", icon: Search },
  { name: "Lead Management", icon: Users },
  { name: "Email Validation", icon: MailCheck },
  { name: "AI Classification", icon: BrainCircuit },
  { name: "Campaigns", icon: Send },
  { name: "Email History", icon: History },
  { name: "Reports", icon: ChartColumn },
];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="sticky top-0 flex h-screen w-64 shrink-0 self-start flex-col overflow-y-auto bg-slate-900 text-white">
      <div className="h-20 flex items-center gap-3 px-6 border-b border-slate-700">
        <div className="bg-blue-600 p-2 rounded-lg">
          <Globe size={23} />
        </div>
        <div>
          <h1 className="text-xl font-bold">ExportFlow</h1>
          <p className="text-xs text-slate-400">Buyer Management</p>
        </div>
      </div>

      <div className="px-4 py-6 flex-1">
        <p className="text-xs text-slate-500 uppercase mb-4 px-3">
          Main Menu
        </p>

        <nav className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.name;

            return (
              <button
                key={item.name}
                onClick={() => setActivePage(item.name)}
                className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm transition ${
                  active
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-slate-700">
        <button
          onClick={() => setActivePage("Settings")}
          className={`flex items-center gap-3 px-3 py-3 text-sm w-full rounded-lg ${
            activePage === "Settings"
              ? "bg-blue-600 text-white"
              : "text-slate-300 hover:bg-slate-800"
          }`}
        >
          <Settings size={19} />
          Settings
        </button>
      </div>
    </aside>
  );
}
