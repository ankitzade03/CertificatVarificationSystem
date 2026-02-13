
import { useEffect, useState, useContext } from "react";
import { SoftContext } from "../../../context/SoftContext";
import { API_URL } from "../../config/api";

const BASE_WIDTH = 1123;
const BASE_HEIGHT = 794;

export const Templete = () => {
  const { token } = useContext(SoftContext);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;

    const fetchTemplates = async () => {
      try {
        const response = await fetch(
          `${API_URL}/api/templete/alltempletes`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          throw new Error("Failed to fetch templates");
        }

        const data = await response.json();
        setTemplates(data.templates || []);
      } catch (error) {
        console.error("Error fetching templates:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [token]);

  if (!token) {
    return (
      <div className="p-6 text-center text-red-600">
        Login required to view templates
      </div>
    );
  }

  if (loading) {
    return <div className="p-6">Loading templates...</div>;
  }

  return (
    <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {templates.map((template) => (
        <TemplateCard key={template._id} template={template} />
      ))}
    </div>
  );
};

const TemplateCard = ({ template }) => {
  const scale = 0.3; // preview scale

  return (
    <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition">
      <h3 className="font-semibold mb-3 text-center">
        {template.name}
      </h3>

      <div
        className="relative mx-auto border rounded-md overflow-hidden"
        style={{
          width: BASE_WIDTH * scale,
          height: BASE_HEIGHT * scale,
          backgroundImage: `url(${template.fileUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        {/* TEXT FIELDS */}
        {Object.entries(template.fields).map(([key, field]) => {
          if (key === "qr_code") return null;

          return (
            <div
              key={key}
              style={{
                position: "absolute",
                left: field.x * scale,
                top: field.y * scale,
                fontSize: (field.fontSize || 16) * scale,
                transform: "translate(-50%, -50%)",
                background: "rgba(255,255,255,0.6)",
                padding: "2px 4px",
                borderRadius: 4,
                pointerEvents: "none",
                color: "#111",
              }}
            >
              {key.replace("_", " ")}
            </div>
          );
        })}

        {/* QR PLACEHOLDER */}
        {template.fields.qr_code && (
          <div
            style={{
              position: "absolute",
              left: template.fields.qr_code.x * scale,
              top: template.fields.qr_code.y * scale,
              width: (template.fields.qr_code.size || 80) * scale,
              height: (template.fields.qr_code.size || 80) * scale,
              border: "2px dashed #000",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 10,
              background: "rgba(255,255,255,0.7)",
            }}
          >
            QR
          </div>
        )}
      </div>

      <div className="text-xs text-gray-500 mt-3 text-center">
        Created by {template.createdBy?.name}
      </div>
    </div>
  );
};
