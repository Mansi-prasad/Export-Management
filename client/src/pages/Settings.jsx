import { useState } from "react";
import { useAuth } from "../context/useAuth";

export default function Settings() {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(
    localStorage.getItem("exportflow_theme") || "light",
  );

  const saveTheme = (value) => {
    setTheme(value);
    localStorage.setItem("exportflow_theme", value);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
        <p className="text-slate-500 mt-1">Manage your account preferences.</p>
      </div>

      <div className="bg-white border rounded-xl p-5">
        <h2 className="font-semibold mb-4">Account</h2>
        <dl className="grid sm:grid-cols-2 gap-4 text-sm">
          <div>
            <dt className="text-slate-500">Name</dt>
            <dd className="font-medium mt-1">{user?.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium mt-1">{user?.email}</dd>
          </div>
        </dl>
      </div>

      <div className="bg-white border rounded-xl p-5">
        <h2 className="font-semibold mb-4">Preferences</h2>
        <label className="flex items-center justify-between">
          <span className="text-sm text-slate-700">Interface theme</span>
          <select
            value={theme}
            onChange={(event) => saveTheme(event.target.value)}
            className="border rounded-lg px-3 py-2"
          >
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <p className="text-xs text-slate-400 mt-2">
          Theme preference is saved locally.
        </p>
      </div>

      <button
        onClick={logout}
        className="text-red-600 border border-red-200 px-4 py-2.5 rounded-lg"
      >
        Sign out
      </button>
    </div>
  );
}
