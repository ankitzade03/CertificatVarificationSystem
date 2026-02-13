import { useContext, useState } from "react";
import { Plus, Upload } from "lucide-react";
import toast from "react-hot-toast";
import { SoftContext } from "../../../context/SoftContext";
import { API_URL } from "../../config/api";

/* ---------- Reusable UI Components ---------- */

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-lg ${className}`}>
    {children}
  </div>
);

const Button = ({ children, className = "", ...props }) => (
  <button
    {...props}
    className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl 
    bg-black text-white hover:bg-gray-800 transition disabled:opacity-60 
    disabled:cursor-not-allowed ${className}`}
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

const InfoAlert = ({ children }) => (
  <div className="border border-yellow-300 bg-yellow-50 text-yellow-900 rounded-xl p-4 text-sm">
    {children}
  </div>
);

/* ---------------- Main Component ---------------- */

export default function TemplateUploadUI() {
  const { token } = useContext(SoftContext);

  const [templateName, setTemplateName] = useState("");
  const [templateFile, setTemplateFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ---------- Add / Update Fields ---------- */

  const addField = () => {
    setFields([...fields, { key: "", x: "", y: "", fontSize: "" }]);
  };

  const updateField = (index, field, value) => {
    const updatedFields = [...fields];
    updatedFields[index][field] = value;
    setFields(updatedFields);
  };

  /* ---------- Template Change ---------- */

  const handleTemplateChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setTemplateFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  /* ---------- Submit ---------- */

  const handleSubmit = async () => {
    if (!templateFile || !templateName || fields.length === 0) {
      toast.error("Please fill all required fields");
      return;
    }

    const fieldsObject = {};
    fields.forEach((f) => {
      if (!f.key) return;
      fieldsObject[f.key] = {
        x: Number(f.x),
        y: Number(f.y),
        fontSize: Number(f.fontSize),
      };
    });

    const formData = new FormData();
    formData.append("template", templateFile);
    formData.append("name", templateName);
    formData.append("fields", JSON.stringify(fieldsObject));

    try {
      setLoading(true);

      const res = await fetch(`${API_URL}/api/templete/upload_templete`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Upload failed");
      }

      toast.success("Template uploaded successfully 🎉");

      /* ---------- RESET FORM ---------- */
      setTemplateName("");
      setTemplateFile(null);
      setPreviewUrl(null);
      setFields([]);
    } catch (error) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="w-full h-full flex flex-col gap-4">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-semibold">Upload Certificate Template</h1>

        <Button onClick={handleSubmit} disabled={loading}>
          <Upload size={16} />
          {loading ? "Uploading..." : "Upload Template"}
        </Button>
      </div>

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Side */}
        <Card className="p-6 flex flex-col gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Template Name</label>
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="Internship Certificate"
              />
            </div>

            <div>
              <label className="text-sm font-medium">
                Upload Template (PNG / JPG / PDF)
              </label>
              <Input
                type="file"
                accept="image/*,application/pdf"
                onChange={handleTemplateChange}
              />
            </div>
          </div>

          {/* Preview */}
          <div className="flex-1 border-2 border-dashed rounded-xl flex items-center justify-center bg-gray-50 overflow-hidden">
            {!previewUrl && (
              <span className="text-gray-400">Template Preview</span>
            )}

            {previewUrl && templateFile?.type.startsWith("image") && (
              <img
                src={previewUrl}
                alt="Preview"
                className="max-h-full max-w-full object-contain"
              />
            )}

            {previewUrl && templateFile?.type === "application/pdf" && (
              <iframe src={previewUrl} className="w-full h-full" />
            )}
          </div>
        </Card>

        {/* Right Side */}
        <Card className="p-6 flex flex-col gap-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Certificate Fields</h2>
            <Button onClick={addField}>
              <Plus size={16} /> Add Field
            </Button>
          </div>

          <InfoAlert>
            <p className="font-medium">⚠ Instructions</p>
            <ul className="list-disc list-inside text-xs space-y-1">
              <li>Field key must exactly match the Excel column name</li>
              <li>Add only the fields you want to appear on the certificate</li>
              <li>
                To include Certificate ID and QR Code, add these fields if
                required:
                <pre className="mt-1 bg-gray-100 p-2 rounded text-[11px] overflow-x-auto">
                  {`"certificate_id",
"qr_code"`}
                </pre>
              </li>
            </ul>
          </InfoAlert>

          <div className="grid grid-cols-4 gap-3 text-sm font-medium text-gray-600">
            <span>Field Key</span>
            <span>X</span>
            <span>Y</span>
            <span>Font Size</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3">
            {fields.map((field, index) => (
              <div key={index} className="grid grid-cols-4 gap-3">
                <Input
                  placeholder="student_name"
                  value={field.key}
                  onChange={(e) => updateField(index, "key", e.target.value)}
                />
                <Input
                  placeholder="560"
                  value={field.x}
                  onChange={(e) => updateField(index, "x", e.target.value)}
                />
                <Input
                  placeholder="340"
                  value={field.y}
                  onChange={(e) => updateField(index, "y", e.target.value)}
                />
                <Input
                  placeholder="48"
                  value={field.fontSize}
                  onChange={(e) =>
                    updateField(index, "fontSize", e.target.value)
                  }
                />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
