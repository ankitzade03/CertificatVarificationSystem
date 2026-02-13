import { useContext, useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { SoftContext } from "../../../context/SoftContext";
import { UserCircle } from "lucide-react";

export const PublicHeader = () => {
  const { token, setToken } = useContext(SoftContext);
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "About", path: "/about" },
    { name: "Contact", path: "/contact" },
  ];

  // ================= LOGOUT HANDLER =================
  const handleLogout = () => {
    setToken("");
    setIsOpen(false);
    navigate("/");
  };

  return (
    <>
      {/* ================= HEADER ================= */}
      <header className="fixed top-0 z-50 w-full bg-white shadow-sm">
        <div className="max-w-8xl mx-auto px-10">
          <div className="flex items-center justify-between h-16">
            {/* LOGO */}
            <Link to="/" className="flex items-center gap-2">
              <img src="/image.png" alt="Logo" className="h-9 w-9" />
              <span className="text-xl font-bold text-blue-700">
                CertiVerify
              </span>
            </Link>

            {/* DESKTOP NAV */}
            <div className="hidden md:flex items-center gap-8">
              <nav className="flex items-center gap-8">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.name}
                    to={link.path}
                    className={({ isActive }) =>
                      `relative font-medium transition ${
                        isActive
                          ? "text-blue-600"
                          : "text-gray-700 hover:text-blue-600"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {link.name}
                        {isActive && (
                          <motion.span
                            layoutId="nav-underline"
                            className="absolute left-0 -bottom-1 h-0.5 w-full bg-blue-600"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                ))}
              </nav>

              {/* LOGIN / LOGOUT (DESKTOP) */}
              {!token ? (
                <Link
                  to="/login"
                  className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  Admin Login
                </Link>
              ) : (
                <button
                  onClick={handleLogout}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition"
                >
                  Logout
                </button>
              )}
            </div>

            {/* MOBILE MENU BUTTON */}
            <button
              onClick={() => setIsOpen(true)}
              className="md:hidden text-gray-700"
            >
              <Menu size={28} />
            </button>
          </div>
        </div>
      </header>

      {/* ================= MOBILE SIDEBAR ================= */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* OVERLAY */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/40"
              onClick={() => setIsOpen(false)}
            />

            {/* SIDEBAR */}
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 25 }}
              className="fixed top-0 right-0 z-50 h-full w-64 bg-white shadow-lg"
            >
              <div className="flex items-center justify-between p-4 border-b">
                <span className="text-lg font-bold text-blue-700">
                  CertiVerify
                </span>
                <button onClick={() => setIsOpen(false)}>
                  <X size={24} />
                </button>
              </div>

              <nav className="flex flex-col p-4 gap-4">
                {navLinks.map((link, index) => (
                  <motion.div
                    key={link.name}
                    initial={{ x: 20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.08 }}
                  >
                    <NavLink
                      to={link.path}
                      onClick={() => setIsOpen(false)}
                      className={({ isActive }) =>
                        `text-lg font-medium ${
                          isActive
                            ? "text-blue-600"
                            : "text-gray-700 hover:text-blue-600"
                        }`
                      }
                    >
                      {link.name}
                    </NavLink>
                  </motion.div>
                ))}

                {/* LOGIN / LOGOUT (MOBILE) */}
                {!token ? (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="mt-4 block bg-blue-600 text-white text-center py-2 rounded-lg"
                  >
                    Admin Login
                  </Link>
                ) : (
                  <button
                    onClick={handleLogout}
                    className="mt-4 w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition"
                  >
                    Logout
                  </button>
                )}
              </nav>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* HEADER SPACER */}
      <div className="h-16" />
    </>
  );
};

export const AdminOutlet = () => {
  return <Outlet />;
};

export const HeaderAdmin = () => {
  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-white shadow-sm z-50">
      <div className="h-full flex items-center justify-between px-6">
        {/* Logo + Nav */}
        <div className="flex items-center gap-6">
          <img src="/image.png" alt="Logo" className="h-9 w-9" />
          <span className="text-xl font-bold text-blue-700">CertiVerify</span>
        </div>

        {/* Right */}
        <div className="flex items-center gap-4">
          <input
            type="text"
            placeholder="Search certificate, student"
            className="hidden md:block px-3 py-2 border rounded-md text-sm"
          />

          <div className="flex items-center gap-2">
           <div className="flex items-center gap-2">
              <UserCircle className="w-8 h-8 text-gray-700" />
              <span className="hidden md:block text-sm font-medium">Admin</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};
