
import { useContext, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import {
  FileText,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import { SoftContext } from "../../../context/SoftContext";
import { API_URL } from "../../config/api";

/* ---------- UI Helpers ---------- */

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-lg ${className}`}>
    {children}
  </div>
);

const Button = ({ children, className = "", ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl
      bg-black text-white hover:bg-gray-800 transition
      disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

const Input = ({ className = "", ...props }) => (
  <input
    {...props}
    className={`border rounded-xl px-3 py-2 text-sm
      focus:outline-none focus:ring-2 focus:ring-black ${className}`}
  />
);

/* ---------- Main Component ---------- */

export const Certificates = () => {
  const { token } = useContext(SoftContext);

  const [certificates, setCertificates] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  /* ---------- Fetch Certificates ---------- */

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        setLoading(true);

        const res = await fetch(
          `${API_URL}/api/admin/certificates?page=${page}&limit=11`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed");

        setCertificates(data.certificates || []);
        setPages(data.pages || 1);
      } catch {
        toast.error("Failed to load certificates");
      } finally {
        setLoading(false);
      }
    };

    if (token) fetchCertificates();
  }, [token, page]);

  /* ---------- Search Filter ---------- */

  const filteredCertificates = useMemo(() => {
    if (!search.trim()) return certificates;

    return certificates.filter((cert) =>
      cert.student?.name
        ?.toLowerCase()
        .includes(search.toLowerCase())
    );
  }, [certificates, search]);

  /* ---------- Delete Certificate ---------- */

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this certificate?"))
      return;

    try {
      const res = await fetch(
        `${API_URL}/api/admin/certificates/${id}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Delete failed");

      setCertificates((prev) =>
        prev.filter((cert) => cert._id !== id)
      );

      toast.success("Certificate deleted successfully");
    } catch {
      toast.error("Failed to delete certificate");
    }
  };

  /* ---------- UI ---------- */

  return (
    <div className="w-full h-full min-h-0 flex flex-col gap-4 overflow-hidden">
      {/* Header */}
      <div className="shrink-0 flex flex-wrap gap-3 justify-between items-center">
        <h1 className="text-2xl font-semibold">
          Generated Certificates
        </h1>

        {/* Search */}
        <div className="relative w-64">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <Input
            placeholder="Search by student name..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
      </div>

      {/* Table Card */}
      <Card className="flex-1 min-h-0 flex flex-col p-5">
        <div className="flex-1 min-h-0 overflow-y-auto">
          {loading ? (
            <p className="text-center text-gray-500 py-10">
              Loading certificates...
            </p>
          ) : filteredCertificates.length === 0 ? (
            <p className="text-center text-gray-500 py-10">
              No certificates found
            </p>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-gray-50 text-gray-600 sticky top-0 z-10">
                <tr>
                  <th className="p-3 text-left">Certificate ID</th>
                  <th className="p-3 text-left">Student</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Template</th>
                  <th className="p-3 text-left">Course</th>
                  <th className="p-3 text-left">Issue Date</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredCertificates.map((cert) => (
                  <tr
                    key={cert._id}
                    className="border-b hover:bg-gray-50 transition"
                  >
                    <td className="p-3 font-mono text-xs">
                      {cert.certificateId}
                    </td>
                    <td className="p-3">
                      {cert.student?.name || "-"}
                    </td>
                    <td className="p-3 text-gray-600">
                      {cert.student?.email || "-"}
                    </td>
                    <td className="p-3">
                      {cert.template?.name || "-"}
                    </td>
                    <td className="p-3">
                      {cert.courseName}
                    </td>
                    <td className="p-3">
                      {new Date(cert.issueDate).toLocaleDateString()}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          cert.status === "valid"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {cert.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex justify-center gap-2">
                        <a
                          href={cert.certificateUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200"
                        >
                          <FileText size={16} />
                        </a>

                        <button
                          onClick={() => handleDelete(cert._id)}
                          className="p-2 rounded-lg bg-red-50 hover:bg-red-100 text-red-600"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Pagination */}
      {pages > 1 && !search && (
        <div className="shrink-0 flex justify-center items-center gap-4">
          <Button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
          >
            <ChevronLeft size={16} />
            Prev
          </Button>

          <span className="text-sm text-gray-600">
            Page {page} of {pages}
          </span>

          <Button
            onClick={() => setPage((p) => Math.min(p + 1, pages))}
            disabled={page === pages}
          >
            Next
            <ChevronRight size={16} />
          </Button>
        </div>
      )}
    </div>
  );
};
