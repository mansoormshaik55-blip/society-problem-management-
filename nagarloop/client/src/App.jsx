import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LanguageProvider } from "./context/LanguageContext";
import { ThemeProvider } from "./context/ThemeContext";
import AdminDashboard from "./pages/AdminDashboard";
import CitizenDashboard from "./pages/CitizenDashboard";
import CivicHub from "./pages/CivicHub";
import CommunityFeed from "./pages/CommunityFeed";
import Home from "./pages/Home";
import Login from "./pages/Login";
import NeighbourhoodMap from "./pages/NeighbourhoodMap";
import Register from "./pages/Register";
import ReportIssue from "./pages/ReportIssue";
import TrackComplaint from "./pages/TrackComplaint";
import WorkerDashboard from "./pages/WorkerDashboard";

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-8 text-center">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
  return children;
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col">
              <Navbar />
              <main className="flex-1">
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/map" element={<NeighbourhoodMap />} />
                  <Route path="/report" element={<ReportIssue />} />
                  <Route path="/track/:id" element={<TrackComplaint />} />
                  <Route path="/community" element={<CommunityFeed />} />
                  <Route path="/civic-hub" element={<CivicHub />} />
                  <Route path="/dashboard" element={<ProtectedRoute><CitizenDashboard /></ProtectedRoute>} />
                  <Route path="/worker" element={<ProtectedRoute roles={["worker", "admin"]}><WorkerDashboard /></ProtectedRoute>} />
                  <Route path="/admin" element={<ProtectedRoute roles={["admin"]}><AdminDashboard /></ProtectedRoute>} />
                </Routes>
              </main>
              <footer className="py-6 text-center text-xs text-slate-500 border-t border-slate-200 dark:border-slate-800">
                NagarLoop &copy; 2026 &mdash; Report it. Track it. Improve your neighbourhood.
              </footer>
            </div>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
