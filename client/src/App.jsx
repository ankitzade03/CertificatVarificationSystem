
import { Routes, Route, Navigate } from "react-router-dom";
import { useContext } from "react";
import { SoftContext } from "../context/SoftContext";
import { ProtectedRoute } from "../components/ProtectedRoute";
import { Admin } from "./components/admin/Admin";
import { AuthForm } from "./components/Login/AuthForm";
import {  PublicHeader } from "./components/Login/Headers";
import { Student } from "./components/student/Student";
import { PublicDashboard } from "./components/public/PublicDashboard";
import { About } from "./components/users/About";
import { Contact } from "./components/users/Contact"; // ✅ FIXED
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { OAuthSuccess } from "./components/Login/OAuthSuccess";

export function App() {
  const { token, role } = useContext(SoftContext);

  // ================= REDIRECT LOGIC =================
  const redirectToDashboard = () => {
    if (role === "admin") return "/admin";
    if (role === "student") return "/student";
    return "/";
  };

  return (
    <>
      {/* ================= HEADER ================= */}
      {/* {token && role === "admin" ? <HeaderAdmin /> : <PublicHeader />} */}
      {(!token || role !== "admin") && <PublicHeader />}


      {/* ================= TOAST ================= */}
      <ToastContainer position="top-right" autoClose={3000} />

      {/* ================= ROUTES ================= */}
      <Routes>
        {/* LOGIN */}
        <Route
          path="/login"
          element={
            token ? (
              <Navigate to={redirectToDashboard()} replace />
            ) : (
              <AuthForm />
            )
          }
        />

        {/* PUBLIC ROUTES */}
        <Route path="/" element={<PublicDashboard />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/oauth-success" element={<OAuthSuccess />} />

        {/* ADMIN ROUTES */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <Admin />
            </ProtectedRoute>
          }
        />

        {/* STUDENT ROUTES */}
        <Route
          path="/student/*"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <Student />
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
