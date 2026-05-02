import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./Layout";
import Home from "./pages/Home";
import MoviesPage from "./pages/MoviesPage";
import CrewPage from "./pages/CrewPage";
import ChatPage from "./pages/ChatPage";
import AuthPage from "./pages/AuthPage";
import AdminPage from "./pages/AdminPage";
import { AuthProvider, useAuth } from "./AuthContext";

function ProtectedRoute({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) {
  const { user, isAdmin, loading } = useAuth();
  
  if (loading) {
    return <div className="min-h-screen bg-[#050505] flex items-center justify-center text-blue-500 font-mono uppercase text-xs tracking-widest">Loading secure connection...</div>;
  }
  
  if (!user) {
    return <Navigate to="/auth" />;
  }

  if (adminOnly && !isAdmin) {
    return <Navigate to="/" />;
  }

  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Home />} />
            <Route path="movies" element={<MoviesPage />} />
            <Route path="crew" element={<CrewPage />} />
            <Route path="chat" element={<ChatPage />} />
            <Route path="admin" element={<ProtectedRoute adminOnly><AdminPage /></ProtectedRoute>} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}
