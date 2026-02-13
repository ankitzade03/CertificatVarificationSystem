import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Upload, Trash2, FileSpreadsheet } from "lucide-react";
import { SoftContext } from "../../../context/SoftContext";
import { API_URL } from "../../config/api";

/* ---------- Reusable UI ---------- */

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-lg ${className}`}>
    {children}
  </div>
);

const Button = ({ children, className = "", ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center justify-center gap-2 px-4 py-2 
    rounded-xl bg-black text-white hover:bg-gray-800 transition 
    disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
  >
    {children}
  </button>
);

const Input = ({ className = "", ...props }) => (
  <input
    {...props}
    className={`w-full border rounded-lg px-3 py-2 focus:outline-none 
    focus:ring-2 focus:ring-black ${className}`}
  />
);

/* ---------------- Main Component ---------------- */

export const Student = () => {
  const { token } = useContext(SoftContext);

  const [templates, setTemplates] = useState([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState(null);
  const [excelFile, setExcelFile] = useState(null);
  const [loading, setLoading] = useState(false);

  /* ---------- Fetch Templates ---------- */

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await fetch(`${API_URL}/api/templete/alltempletes`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed");

        setTemplates(data.templates || []);
      } catch {
        toast.error("Failed to load templates");
      }
    };

    if (token) fetchTemplates();
  }, [token]);

  /* ---------- Delete Template ---------- */

  const handleDeleteTemplate = async (id) => {
    try {
      const res = await fetch(`${API_URL}/api/templete/delete/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Delete failed");

      setTemplates((prev) => prev.filter((t) => t._id !== id));
      toast.success("Template deleted successfully");

      if (selectedTemplateId === id) {
        setSelectedTemplateId(null);
        setExcelFile(null);
      }
    } catch {
      toast.error("Failed to delete template");
    }
  };

  /* ---------- Generate Certificates ---------- */

  const handleGenerate = async () => {
    if (!excelFile || !selectedTemplateId) {
      toast.error("Template & Excel file required");
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("templateId", selectedTemplateId);
      formData.append("excel", excelFile);

      const res = await fetch(`${API_URL}/api/admin/generate/bulk`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      toast.success("Certificates generated successfully 🎉");
    } catch (err) {
      toast.error(err.message || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="w-full h-full flex flex-col gap-4">
      {/* STEP 1 — TEMPLATE SELECTION */}
      {!selectedTemplateId && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">
            Select Certificate Template
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {templates.map((template) => (
              <div
                key={template._id}
                onClick={() => setSelectedTemplateId(template._id)}
                className="group relative bg-white rounded-xl border
          shadow-sm cursor-pointer overflow-hidden
          transition-all duration-300 hover:shadow-lg"
              >
                {/* DELETE ICON */}
                <button
                  onClick={(e) => {
                    e.stopPropagation(); // 🔑 IMPORTANT
                    handleDeleteTemplate(template._id);
                  }}
                  className="absolute top-2 right-2 z-20
            p-1.5 rounded-full bg-white shadow
            opacity-0 group-hover:opacity-100
            transition hover:bg-red-50"
                  title="Delete Template"
                >
                  <Trash2 size={16} className="text-red-600" />
                </button>

                {/* IMAGE */}
                <div className="flex justify-center bg-gray-50 py-4">
                  <img
                    src={template.fileUrl}
                    alt={template.name}
                    className="w-[70%] object-contain rounded-lg"
                  />
                </div>

                {/* HOVER OVERLAY */}
                <div
                  className="pointer-events-none absolute inset-0 bg-black/40
            flex items-center justify-center
            opacity-0 group-hover:opacity-100
            transition"
                >
                  <span
                    className="px-6 py-2 text-xs font-semibold
            bg-white text-black rounded-full"
                  >
                    Select Template
                  </span>
                </div>

                {/* INFO */}
                <div className="px-3 py-3 text-center">
                  <h3 className="text-sm font-medium truncate">
                    {template.name}
                  </h3>
                  <p className="text-xs text-gray-500">Click to select</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* STEP 2 — GENERATE */}
      {selectedTemplateId && (
        <Card className="p-8">
          <h2 className="text-2xl font-semibold text-center mb-8">
            Generate Certificates
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {/* TEMPLATE PREVIEW */}
            <div className="border rounded-2xl bg-gray-50 p-6 flex flex-col">
              <p className="text-sm font-medium text-center mb-4">
                Selected Template
              </p>

              {templates
                .filter((t) => t._id === selectedTemplateId)
                .map((t) => (
                  <img
                    key={t._id}
                    src={t.fileUrl}
                    alt={t.name}
                    className="w-[90%] mx-auto rounded-xl shadow-md"
                  />
                ))}
              <button
                onClick={() => {
                  setSelectedTemplateId(null);
                  setExcelFile(null);
                }}
                className="
    mt-6 self-center inline-flex items-center gap-2
    px-5 py-2.5 rounded-full
    bg-white border border-gray-300
    text-sm font-medium text-gray-700
    shadow-sm
    hover:bg-gray-100 hover:shadow-md
    transition-all duration-200
    active:scale-95
  "
              >
                ← Change Template
              </button>
            </div>

            {/* EXCEL UPLOAD */}
            <div className="border rounded-2xl p-6 flex flex-col gap-6">
              <div>
                <label className="text-sm font-medium">Upload Excel File</label>
                <Input
                  type="file"
                  accept=".xlsx,.xls"
                  className="mt-2"
                  onChange={(e) => setExcelFile(e.target.files[0])}
                />
              </div>

              {excelFile && (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-20 h-20 flex items-center justify-center rounded-2xl bg-green-100">
                    <FileSpreadsheet size={42} className="text-green-600" />
                  </div>
                  <p className="text-xs text-gray-600 font-medium">
                    {excelFile.name}
                  </p>
                </div>
              )}

              <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600">
                ✔ One certificate per row <br />✔ Email & Name required
              </div>
            </div>
          </div>

          {/* GENERATE BUTTON */}
          <div className="flex justify-center mt-10">
            <Button
              className="px-10 py-3 bg-gradient-to-r from-indigo-500 to-purple-600"
              onClick={handleGenerate}
              disabled={loading}
            >
              <Upload size={18} />
              {loading ? "Generating..." : "Generate Certificates"}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
