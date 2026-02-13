
import { useEffect, useState, useContext } from "react";
import { SoftContext } from "../../../context/SoftContext";
import Cookies from "js-cookie";
import { motion } from "framer-motion";
import {
  FileText,
  Layers,
  AlertTriangle,
  Calendar,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { API_URL } from "../../config/api";

/* ================= SKELETON ================= */

const Skeleton = ({ className }) => (
  <div className={`animate-pulse bg-gray-200 rounded-lg ${className}`} />
);

/* ================= DAY MAP ================= */

const dayMap = {
  1: "Sun",
  2: "Mon",
  3: "Tue",
  4: "Wed",
  5: "Thu",
  6: "Fri",
  7: "Sat",
};

/* ================= COOKIE HELPERS ================= */

const getRecentFromCookies = () => {
  try {
    const data = Cookies.get("dashboard_recent");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveRecentToCookies = (data) => {
  Cookies.set("dashboard_recent", JSON.stringify(data), {
    expires: 1, // 1 day
  });
};

/* ================= COMPONENT ================= */

export const Dashboard = () => {
  const { token } = useContext(SoftContext);

  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [failed, setFailed] = useState([]);
  const [chart, setChart] = useState([]);
  const [loading, setLoading] = useState(true);

  /* ================= FETCH DASHBOARD DATA ================= */

  useEffect(() => {
    if (!token) return;

    const headers = {
      Authorization: `Bearer ${token}`,
    };

    const BASE = `${API_URL}/api/templete`;

    Promise.all([
      fetch(`${BASE}/stats`, { headers }).then((r) => r.json()),
      fetch(`${BASE}/recent`, { headers }).then((r) => r.json()),
      fetch(`${BASE}/failed`, { headers }).then((r) => r.json()),
      fetch(`${BASE}/chart`, { headers }).then((r) => r.json()),
    ])
      .then(([statsRes, recentRes, failedRes, chartRes]) => {
        /* ===== STATS ===== */
        setStats(statsRes);

        /* ===== FAILED ===== */
        setFailed(failedRes || []);

        /* ===== RECENT (COOKIE SAFE) ===== */
        if (Array.isArray(recentRes) && recentRes.length > 0) {
          setRecent(recentRes);
          saveRecentToCookies(recentRes);
        } else {
          setRecent(getRecentFromCookies());
        }

        /* ===== CHART (STABLE) ===== */
        const formattedChart = (chartRes || []).map((item) => ({
          day: dayMap[item._id],
          certificates: item.count,
        }));

        setChart(formattedChart);
      })
      .catch((err) => {
        console.error("Dashboard fetch error:", err);
        setRecent(getRecentFromCookies());
      })
      .finally(() => setLoading(false));
  }, [token]);

  /* ================= STATS CONFIG ================= */

  const statCards = [
    {
      title: "Total Certificates",
      value: stats?.totalCertificates ?? 0,
      icon: FileText,
    },
    {
      title: "Today’s Certificates",
      value: stats?.todaysCertificates ?? 0,
      icon: Calendar,
    },
    {
      title: "Total Templates",
      value: stats?.totalTemplates ?? 0,
      icon: Layers,
    },
    {
      title: "Failed Records",
      value: stats?.failedRecords ?? 0,
      icon: AlertTriangle,
    },
  ];

  /* ================= UI ================= */

  return (
    <div className="p-6 bg-slate-50 min-h-screen flex flex-col gap-6">
      {/* ================= STATS ================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))
          : statCards.map((item, i) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl shadow p-4 flex gap-4 items-center"
                >
                  <div className="p-3 rounded-lg bg-indigo-100 text-indigo-600">
                    <Icon size={22} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">{item.title}</p>
                    <h2 className="text-xl font-bold">{item.value}</h2>
                  </div>
                </motion.div>
              );
            })}
      </div>

      {/* ================= CHART + RECENT ================= */}
      <div className="grid lg:grid-cols-3 gap-6 flex-1">
        {/* CHART */}
        <div className="bg-white rounded-xl shadow p-6 lg:col-span-2 flex flex-col">
          <h2 className="font-semibold mb-4">
            Certificates (Last 7 Days)
          </h2>

          <div className="flex-1 min-h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chart}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="certificates"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RECENT CERTIFICATES */}
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="font-semibold mb-4">
            Recent Certificates
          </h2>

          {loading ? (
            <Skeleton className="h-40" />
          ) : recent.length === 0 ? (
            <p className="text-sm text-gray-400 text-center">
              No recent certificates yet
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {recent.map((r, i) => (
                <div
                  key={i}
                  className="border-b last:border-none pb-2"
                >
                  <p className="font-medium text-sm">
                    {r.studentName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {r.studentEmail}
                  </p>
                  <p className="text-xs text-gray-400">
                    {r.templateName}
                  </p>
                  <span
                    className={`text-xs font-medium ${
                      r.status === "failed"
                        ? "text-red-600"
                        : "text-green-600"
                    }`}
                  >
                    {r.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ================= FAILED RECORDS ================= */}
      {!loading && failed.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <h2 className="font-semibold text-red-700 mb-2">
            Failed Records
          </h2>
          {failed.map((f, i) => (
            <p key={i} className="text-sm text-red-600">
              ❌ {f.studentEmail} — {f.errorMessage}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};
