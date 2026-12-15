
import { useEffect, useState } from "react";
import { useAuth } from "../context/useAuth";
import {
  User,
  Palette,
  LogOut,
  Sun,
  Moon,
  Check,
  Info,
  ChevronRight,
} from "lucide-react";

const getSavedTheme = () => {
  const savedTheme = localStorage.getItem("exportflow_theme");

  // Support the previous preferences format
  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }

  try {
    const preferences = JSON.parse(
      localStorage.getItem("exportflow_preferences") || "{}"
    );

    return preferences.theme === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

export default function Settings() {
  const { user, logout } = useAuth();
  const [theme, setTheme] = useState(getSavedTheme);

  useEffect(() => {
    const root = document.documentElement;

    root.classList.toggle("dark", theme === "dark");

    localStorage.setItem("exportflow_theme", theme);

    // Preserve compatibility with the old preferences object
    try {
      const preferences = JSON.parse(
        localStorage.getItem("exportflow_preferences") || "{}"
      );

      localStorage.setItem(
        "exportflow_preferences",
        JSON.stringify({ ...preferences, theme })
      );
    } catch {
      localStorage.setItem(
        "exportflow_preferences",
        JSON.stringify({ theme })
      );
    }
  }, [theme]);

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Are you sure you want to sign out of ExportFlow?"
    );

    if (confirmed) logout();
  };

  const initials = (user?.name || "User")
    .split(" ")
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-full space-y-6 pb-8">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Manage your account and personalize your ExportFlow experience.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_290px]">

        {/* Main Settings */}
        <div className="space-y-6">

          {/* Account Information */}
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">

            <SectionHeader
              icon={<User size={19} />}
              title="Account Information"
              description="Your registered ExportFlow account details."
            />

            <div className="p-5">

              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center">

                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#635BDB] text-xl font-bold text-white">
                  {initials}
                </div>

                <div className="min-w-0">
                  <h3 className="font-semibold text-slate-800 dark:text-white">
                    {user?.name || "User"}
                  </h3>

                  <p className="mt-1 break-all text-sm text-slate-500 dark:text-slate-400">
                    {user?.email || "No email available"}
                  </p>

                  <span className="mt-2 inline-flex rounded-full bg-green-50 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">
                    Active Account
                  </span>
                </div>

              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InfoField
                  label="Full Name"
                  value={user?.name || "Not available"}
                />

                <InfoField
                  label="Email Address"
                  value={user?.email || "Not available"}
                />
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-xs leading-5 text-slate-500 dark:bg-slate-700/50 dark:text-slate-400">
                <Info size={16} className="mt-0.5 shrink-0" />
                Your account information is displayed here. Profile editing
                is currently unavailable.
              </div>

            </div>
          </section>

          {/* Appearance */}
          <section className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-800">

            <SectionHeader
              icon={<Palette size={19} />}
              title="Appearance"
              description="Choose your preferred dashboard theme."
            />

            <div className="p-5">

              <h3 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                Interface Theme
              </h3>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                <ThemeOption
                  icon={<Sun size={22} />}
                  label="Light Mode"
                  description="A bright and clean appearance."
                  value="light"
                  selected={theme}
                  onClick={() => setTheme("light")}
                />

                <ThemeOption
                  icon={<Moon size={22} />}
                  label="Dark Mode"
                  description="A comfortable appearance for low-light environments."
                  value="dark"
                  selected={theme}
                  onClick={() => setTheme("dark")}
                />

              </div>

              <p className="mt-4 text-xs text-slate-400">
                Your theme preference is saved automatically in this browser.
              </p>

            </div>
          </section>

        </div>

        {/* Right Sidebar */}
        <aside className="space-y-5">

          {/* Account Overview */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-[#635BDB] dark:bg-purple-950">
              <User size={21} />
            </div>

            <h3 className="mt-4 font-semibold text-slate-800 dark:text-white">
              Account Overview
            </h3>

            <p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Your account and application preferences at a glance.
            </p>

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4 text-sm dark:border-slate-700">

              <OverviewRow label="Platform" value="ExportFlow" />

              <OverviewRow
                label="Account Status"
                value="Active"
                valueClass="text-green-600"
              />

              <OverviewRow
                label="Current Theme"
                value={theme === "dark" ? "Dark" : "Light"}
              />

            </div>
          </div>

          {/* Account Actions */}
          <div className="rounded-xl border border-red-100 bg-white p-5 shadow-sm dark:border-red-900 dark:bg-slate-800">

            <div className="flex items-center gap-2 text-red-600">
              <LogOut size={19} />
              <h3 className="font-semibold">Account Actions</h3>
            </div>

            <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
              Sign out of your ExportFlow account on this device.
            </p>

            <button
              onClick={handleLogout}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
            >
              <LogOut size={16} />
              Sign Out
              <ChevronRight size={16} />
            </button>

          </div>

        </aside>
      </div>
    </div>
  );
}

/* Section Header */
function SectionHeader({ icon, title, description }) {
  return (
    <div className="flex items-start gap-3 border-b border-slate-100 p-5 dark:border-slate-700">

      <div className="rounded-lg bg-purple-50 p-2.5 text-[#635BDB] dark:bg-purple-950">
        {icon}
      </div>

      <div>
        <h2 className="font-semibold text-slate-800 dark:text-white">
          {title}
        </h2>

        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {description}
        </p>
      </div>

    </div>
  );
}

/* Account Information Field */
function InfoField({ label, value }) {
  return (
    <div className="min-w-0 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {label}
      </p>

      <p className="mt-1 break-all text-sm font-medium text-slate-800 dark:text-slate-200">
        {value}
      </p>
    </div>
  );
}

/* Theme Selection */
function ThemeOption({
  icon,
  label,
  description,
  value,
  selected,
  onClick,
}) {
  const active = selected === value;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-xl border p-4 text-left transition ${
        active
          ? "border-[#635BDB] bg-purple-50 ring-1 ring-[#635BDB] dark:bg-purple-950/40"
          : "border-slate-200 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-700/50"
      }`}
    >
      <div className="flex items-center justify-between">

        <span className={active ? "text-[#635BDB]" : "text-slate-500 dark:text-slate-400"}>
          {icon}
        </span>

        {active && <Check size={17} className="text-[#635BDB]" />}

      </div>

      <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-white">
        {label}
      </p>

      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {description}
      </p>
    </button>
  );
}

/* Overview Row */
function OverviewRow({ label, value, valueClass = "text-slate-700 dark:text-slate-200" }) {
  return (
    <div className="flex justify-between gap-2">
      <span className="text-slate-500 dark:text-slate-400">
        {label}
      </span>

      <span className={`font-medium ${valueClass}`}>
        {value}
      </span>
    </div>
  );
}
