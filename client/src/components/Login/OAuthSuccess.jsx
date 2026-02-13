
import { useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { SoftContext } from "../../../context/SoftContext";

export const OAuthSuccess = () => {
  const { setToken, setRole } = useContext(SoftContext);
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (!token) {
      toast.error("Google authentication failed");
      navigate("/login");
      return;
    }

    // Save token
    setToken(token);

    // Decode JWT payload
    const payload = JSON.parse(atob(token.split(".")[1]));
    const userRole = payload.role;

    setRole(userRole);

    toast.success("Logged in with Google");

    // 🔀 Role-based redirect
    if (userRole === "admin") {
      navigate("/admin");
    } else if (userRole === "student") {
      navigate("/student/dashboard");
    } else {
      navigate("/login"); // fallback
    }
  }, []);

  return <p className="text-center mt-20">Signing you in...</p>;
};
