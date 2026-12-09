import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", locality: "Indiranagar" });
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await register(form);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Registration failed");
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <h2 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-6">Citizen Registration</h2>
      {error && <div className="mb-4 p-3 rounded-lg bg-rose-100 text-rose-700 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <input placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
        <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
        <input placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
        <select value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700">
          {["Indiranagar", "Koramangala", "Jayanagar", "Whitefield", "HSR Layout", "Malleshwaram"].map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
        <input type="password" placeholder="Password (min 6 chars)" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
        <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700">Create Account</button>
      </form>
    </div>
  );
}
