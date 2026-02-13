
export const StudentcDashboard = () => {
  return (
    <div>StudentcDashboard</div>
  )
}


import { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FaCopy, FaExternalLinkAlt, FaDownload } from "react-icons/fa";
import { SoftContext } from "../../../context/SoftContext";
import { toast } from "react-toastify";
import { API_URL } from "../../config/api";

export const CertificateVerification = () => {
  const { token, role } = useContext(SoftContext);
  const navigate = useNavigate();

  const [certificateID, setCertificateID] = useState("");
  const [loading, setLoading] = useState(false);

  const isStudent = role === "student";
  const isPublic = role === "public";

  // ================= MOBILE DETECTION =================
  const isMobile = () =>
    /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

  // ================= OPEN CERTIFICATE =================
  const openCertificate = (url) => {
    if (isMobile()) {
      // 📱 Mobile → full screen
      window.location.href = url;
      return;
    }

    // 🖥 Desktop → centered popup
    const width = 1000;
    const height = 700;
    const left = window.screenX + (window.outerWidth - width) / 2;
    const top = window.screenY + (window.outerHeight - height) / 2;

    window.open(
      url,
      "_blank",
      `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
    );
  };


  const handleVerify = () => {
  // 🔐 Token check FIRST
  if (!token) {
    toast.error("Please login to verify certificate");
    navigate("/login");
    return; // ⛔ STOP execution
  }

  // 📄 Certificate ID check
  if (!certificateID.trim()) {
    toast.warning("Please enter a Certificate ID");
    return;
  }

  setLoading(true);

  const url = `${API_URL}/api/public/verify/${certificateID}`;
  openCertificate(url);

  setTimeout(() => setLoading(false), 400);
};

  // ================= COPY =================
  const handleCopy = () => {
    navigator.clipboard.writeText(certificateID);
    toast.success("Certificate ID copied");
  };

  // ================= DOWNLOAD (STUDENT ONLY) =================
  const handleDownload = async () => {
    try {
      if (!token) {
        toast.error("Login required to download certificate");
        navigate("/login");
        return;
      }

      const response = await fetch(
        `${API_URL}/api/student/certificate/download/${certificateID}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Invalid Certificate ID");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `${certificateID}.pdf`;
      document.body.appendChild(link);
      link.click();

      link.remove();
      window.URL.revokeObjectURL(url);

      toast.success("Certificate downloaded successfully");
    } catch (err) {
      toast.error(err.message || "Download failed");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-r from-cyan-300 via-purple-400 to-pink-300 px-4 py-10">

      <div className="bg-white/40 backdrop-blur-xl rounded-2xl p-6 sm:p-10 w-full max-w-lg shadow-xl border border-white/30">

        {/* TITLE */}
        <h1 className="text-2xl sm:text-4xl font-bold text-center text-gray-900 mb-4">
          Verify Certificate
        </h1>

        <p className="text-center text-gray-800 mb-6">
          Enter the Certificate ID to verify authenticity
        </p>

        {/* INPUT */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="text"
            value={certificateID}
            onChange={(e) => setCertificateID(e.target.value)}
            placeholder="Enter Certificate ID"
            className="flex-1 px-4 py-4 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-400 outline-none"
          />

          <button
            onClick={handleVerify}
            disabled={loading}
            className="bg-blue-500 text-white px-6 py-4 rounded-lg hover:bg-blue-600 transition disabled:opacity-70"
          >
            {loading ? "Opening..." : "Verify"}
          </button>
        </div>

        {/* ACTION BUTTONS */}
        <AnimatePresence>
          {certificateID && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex flex-wrap justify-center gap-3"
            >
              {/* COPY */}
              <button
                onClick={handleCopy}
                className="bg-gray-800 text-white px-4 py-3 rounded-lg flex items-center gap-2"
              >
                <FaCopy /> Copy ID
              </button>

              {/* VIEW */}
              {(isPublic || isStudent) && (
                <button
                  onClick={handleVerify}
                  className="bg-green-600 text-white px-4 py-3 rounded-lg flex items-center gap-2"
                >
                  <FaExternalLinkAlt /> View
                </button>
              )}

              {/* DOWNLOAD */}
              {isStudent && (
                <button
                  onClick={handleDownload}
                  className="bg-purple-600 text-white px-4 py-3 rounded-lg flex items-center gap-2"
                >
                  <FaDownload /> Download
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <p className="mt-8 text-center italic text-gray-700 text-sm">
          “Trust is built on verification, not assumptions.”
        </p>
      </div>
    </div>
  );
};
