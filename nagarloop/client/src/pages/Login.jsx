import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const user = await login(email, password);
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "worker") navigate("/worker");
      else navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Login failed");
    }
  };

  return (
    <div className="max-w-md mx-auto my-12 p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
      <h2 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-6">Sign in to NagarLoop</h2>
      {error && <div className="mb-4 p-3 rounded-lg bg-rose-100 text-rose-700 text-sm">{error}</div>}
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
        </div>
        <button type="submit" className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700">Login</button>
      </form>
      <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-500 space-y-1">
        <p className="font-semibold">Demo Accounts:</p>
        <p>Admin: <code>admin@nagarloop.in</code> / <code>admin123</code></p>
        <p>Worker: <code>worker@nagarloop.in</code> / <code>worker123</code></p>
        <p>Citizen: <code>citizen@nagarloop.in</code> / <code>citizen123</code></p>
        <p className="pt-2">New here? <Link to="/register" className="text-emerald-600 font-semibold">Create an account</Link></p>
      </div>
    </div>
  );
}
