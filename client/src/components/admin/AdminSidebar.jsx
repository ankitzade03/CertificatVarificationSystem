
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  FileText,
  Award,
  FolderOpen,
  UserCog,
  ChevronLeft,
  Menu,
  LogOut,
} from "lucide-react";
import { useContext, useState } from "react";
import { SoftContext } from "../../../context/SoftContext";

export function AdminSidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navigate = useNavigate();
  const { setToken, setRole } = useContext(SoftContext);

  const handleLogout = () => {
    setToken("");
    setRole("");
    navigate("/login");
  };

  // Close sidebar ONLY on mobile
  const handleNavClick = () => {
    if (window.innerWidth < 768) {
      setMobileOpen(false);
    }
  };

  const linkClasses = ({ isActive }) =>
    `flex items-center gap-3 px-3 py-2 rounded-lg transition-colors duration-200
     ${
       isActive
         ? "bg-indigo-600 text-white shadow"
         : "text-slate-300 hover:bg-slate-800 hover:text-white"
     }`;

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-slate-900 text-white rounded-lg shadow"
        onClick={() => setMobileOpen(true)}
      >
        <Menu size={22} />
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:static z-50
          h-screen bg-slate-900
          flex flex-col
          transition-transform duration-300
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
          ${collapsed ? "md:w-20" : "md:w-64"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-4 border-b border-slate-800">
          {!collapsed && (
            <h2 className="text-lg font-bold text-white">
              Admin Panel
            </h2>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden md:flex p-1 hover:bg-slate-800 rounded"
          >
            <ChevronLeft
              className={`text-white transition-transform ${
                collapsed ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2 pt-4 space-y-1 no-scrollbar">
          <NavLink to="/admin" end className={linkClasses} onClick={handleNavClick}>
            <LayoutDashboard size={20} />
            {!collapsed && <span>Dashboard</span>}
          </NavLink>

          <NavLink
            to="/admin/upload-templete"
            className={linkClasses}
            onClick={handleNavClick}
          >
            <FileText size={20} />
            {!collapsed && <span>Upload Template</span>}
          </NavLink>

          <NavLink
            to="/admin/generate-certificate"
            className={linkClasses}
            onClick={handleNavClick}
          >
            <Award size={20} />
            {!collapsed && <span>Generate Certificate</span>}
          </NavLink>

          <NavLink
            to="/admin/all-certificates"
            className={linkClasses}
            onClick={handleNavClick}
          >
            <FolderOpen size={20} />
            {!collapsed && <span>Certificates</span>}
          </NavLink>

          <NavLink
            to="/admin/manage-users"
            className={linkClasses}
            onClick={handleNavClick}
          >
            <UserCog size={20} />
            {!collapsed && <span>Manage Users</span>}
          </NavLink>
        </nav>

        {/* Logout */}
        <div className="border-t border-slate-800 px-3 py-20">
          <button
            onClick={handleLogout}
            className="
              w-full flex items-center gap-3
              px-3 py-2 rounded-lg
              text-red-400
              hover:bg-red-600 hover:text-white
              transition
            "
          >
            <LogOut size={20} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>
    </>
  );
}
