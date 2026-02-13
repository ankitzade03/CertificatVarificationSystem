import { useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { SoftContext } from "../../../context/SoftContext";
import { API_URL } from "../../config/api";

/* ---------------- UI Helpers ---------------- */

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-2xl shadow-md ${className}`}>
    {children}
  </div>
);

/* --------- Random Avatar Generator ---------- */

const getAvatarColor = (name) => {
  const colors = [
    "bg-indigo-500",
    "bg-purple-500",
    "bg-pink-500",
    "bg-green-500",
    "bg-blue-500",
    "bg-orange-500",
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

const Avatar = ({ name }) => {
  return (
    <div
      className={`w-14 h-14 rounded-full flex items-center justify-center 
      text-white font-semibold text-lg ${getAvatarColor(name)}`}
    >
      {name?.charAt(0).toUpperCase()}
    </div>
  );
};

/* ---------------- Main Component ---------------- */

export const AdminUsers = () => {
  const { token } = useContext(SoftContext);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ---------- Fetch Users ---------- */

  const fetchUsers = async () => {
    try {
      setLoading(true);

      const res = await fetch(
        `${API_URL}/api/admin/users`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      setUsers(data.users || []);
    } catch (err) {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchUsers();
  }, [token]);

  /* ---------- Delete User ---------- */

  const handleDelete = async (userId, name) => {
    
    try {
      const res = await fetch(
        `${API_URL}/api/admin/users/${userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      toast.success("User deleted successfully");
      fetchUsers(); // refresh list
    } catch (err) {
      toast.error(err.message || "Delete failed");
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="w-full h-full flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-gray-800">
        Manage Users
      </h1>

      {loading ? (
        <p className="text-gray-500 text-center py-10">
          Loading users...
        </p>
      ) : users.length === 0 ? (
        <p className="text-gray-500 text-center py-10">
          No users found
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {users.map((user) => (
            <Card
              key={user._id}
              className="relative p-5 hover:shadow-lg transition"
            >
              {/* Delete Button */}
              <button
                onClick={() => handleDelete(user._id, user.name)}
                className="
                  absolute top-3 right-3
                  p-2 rounded-lg
                  text-red-500
                  hover:bg-red-100
                  transition
                "
                title="Delete User"
              >
                <Trash2 size={18} />
              </button>

              {/* User Info */}
              <div className="flex items-center gap-4">
                <Avatar name={user.name} />

                <div className="flex flex-col">
                  <h3 className="font-medium text-gray-800">
                    {user.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {user.email}
                  </p>
                  <span
                    className={`mt-1 inline-block text-xs px-2 py-1 rounded-full w-fit
                      ${
                        user.role === "student"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-green-100 text-green-700"
                      }`}
                  >
                    {user.role}
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
