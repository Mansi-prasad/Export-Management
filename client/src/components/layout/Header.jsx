
import { Search, Bell, UserCircle } from "lucide-react";
import { useAuth } from "../../context/useAuth";

export default function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8">
      <div>
        <h2 className="text-lg font-semibold text-slate-800">
          Export Management
        </h2>
        <p className="text-xs text-slate-500">
          Manage your international buyers
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden md:flex items-center bg-slate-100 rounded-lg px-3 py-2">
          <Search size={17} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none px-2 text-sm w-36"
          />
        </div>

        <button className="relative text-slate-600">
          <Bell size={21} />
          <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={32} className="text-blue-600" />
          <div className="hidden sm:block">
            <p className="text-sm font-medium">{user?.name || "User"}</p>
            <p className="text-xs text-slate-500">{user?.email || "Account"}</p>
          </div>
          <button
            onClick={logout}
            className="ml-2 text-sm text-red-600 hover:text-red-600 border border-red-500 hover:bg-red-500 hover:text-white font-semibold rounded px-2 py-1 transition"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
}
