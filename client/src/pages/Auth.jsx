import { useState } from "react";
import { Globe, LockKeyhole, Mail, User } from "lucide-react";
import { useAuth } from "../context/useAuth";

export default function Auth({ initialMode = "login" }) {
  const { login, register } = useAuth();
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (mode === "register") {
        await register(form.name, form.email, form.password);
      } else {
        await login(form.email, form.password);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (err.request
            ? "Cannot reach the API. Start the server and check VITE_API_URL."
            : "Unable to complete authentication. Please try again."),
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMode((current) => (current === "login" ? "register" : "login"));
    setError("");
  };

  return (
    <main className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center text-white mb-8">
          <div className="inline-flex bg-blue-600 p-3 rounded-xl mb-4">
            <Globe size={28} />
          </div>
          <h1 className="text-3xl font-bold">ExportFlow</h1>
          <p className="text-slate-400 mt-2">Buyer Management Workspace</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 sm:p-8 shadow-xl space-y-5"
        >
          <div>
            <h2 className="text-xl font-bold text-slate-800">
              {mode === "login" ? "Welcome back" : "Create your account"}
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              {mode === "login"
                ? "Sign in to manage your buyer pipeline."
                : "Start organizing international buyer leads."}
            </p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          {mode === "register" && (
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Full name</span>
              <div className="mt-1 relative">
                <User size={18} className="absolute left-3 top-3 text-slate-400" />
                <input
                  required
                  value={form.name}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, name: event.target.value }))
                  }
                  className="w-full border rounded-lg pl-10 pr-3 py-2.5"
                  placeholder="Your name"
                />
              </div>
            </label>
          )}

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Email address</span>
            <div className="mt-1 relative">
              <Mail size={18} className="absolute left-3 top-3 text-slate-400" />
              <input
                required
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
                className="w-full border rounded-lg pl-10 pr-3 py-2.5"
                placeholder="you@company.com"
              />
            </div>
          </label>

          <label className="block">
            <span className="text-sm font-medium text-slate-700">Password</span>
            <div className="mt-1 relative">
              <LockKeyhole size={18} className="absolute left-3 top-3 text-slate-400" />
              <input
                required
                type="password"
                minLength={mode === "register" ? 8 : 1}
                value={form.password}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    password: event.target.value,
                  }))
                }
                className="w-full border rounded-lg pl-10 pr-3 py-2.5"
                placeholder={mode === "register" ? "At least 8 characters" : "Your password"}
              />
            </div>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-3 rounded-lg font-medium"
          >
            {loading
              ? "Please wait..."
              : mode === "login"
                ? "Sign in"
                : "Create account"}
          </button>

          <p className="text-center text-sm text-slate-600">
            {mode === "login" ? "New to ExportFlow?" : "Already have an account?"}{" "}
            <button type="button" onClick={switchMode} className="text-blue-600 font-medium">
              {mode === "login" ? "Create account" : "Sign in"}
            </button>
          </p>
        </form>
      </div>
    </main>
  );
}
