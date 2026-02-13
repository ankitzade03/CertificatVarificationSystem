

// import React, { useContext, useState } from "react";
// import { SoftContext } from "../../../context/SoftContext";
// import { motion, AnimatePresence } from "framer-motion";
// import { toast } from "react-toastify";
// import { FcGoogle } from "react-icons/fc";
// import { API_URL } from "../../config/api";

// export const AuthForm = () => {
//   const { setToken, setRole } = useContext(SoftContext);

//   const [mode, setMode] = useState("login");
//   const [loading, setLoading] = useState(false);

//   const [formData, setFormData] = useState({
//     name: "",
//     email: "",
//     password: "",
//     role: "admin",
//   });

//   const handleChange = (e) =>
//     setFormData({ ...formData, [e.target.name]: e.target.value });

//   const handleSubmit = async () => {
//     setLoading(true);
//     try {
//       const res = await fetch(
//         `${API_URL}/api/admin/${mode}`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify(formData),
//         },
//       );

//       const data = await res.json();
//       if (!res.ok) throw new Error(data.message || "Something went wrong");

//       setToken(data.token);
//       setRole(data.user.role);

//       toast.success(
//         mode === "login" ? "Welcome back!" : "Account created successfully",
//       );

//       if (mode === "register") setMode("login");
//     } catch (err) {
//       toast.error(err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
//       {/* ================= LEFT BRAND PANEL ================= */}

//       <div
//         className="hidden lg:flex flex-col items-center justify-center px-20 
// bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 text-white relative overflow-hidden"
//       >
//         {/* Decorative Glow */}
//         <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl" />
//         <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />

//         <motion.div
//           initial="hidden"
//           animate="visible"
//           variants={{
//             hidden: {},
//             visible: {
//               transition: { staggerChildren: 0.2 },
//             },
//           }}
//           className="relative z-10 text-center max-w-xl"
//         >
//           {/* Title */}
//           <motion.h1
//             variants={{
//               hidden: { opacity: 0, y: 30 },
//               visible: { opacity: 1, y: 0 },
//             }}
//             className="text-5xl xl:text-6xl font-extrabold leading-tight tracking-tight"
//           >
//             <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-200">
//               Certificate
//             </span>
//             <br />
//             <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200">
//               Verification System
//             </span>
//           </motion.h1>

//           {/* Subtitle */}
//           <motion.p
//             variants={{
//               hidden: { opacity: 0, y: 20 },
//               visible: { opacity: 1, y: 0 },
//             }}
//             className="mt-6 text-lg text-indigo-100 leading-relaxed"
//           >
//             A secure, scalable platform to issue, verify, and manage digital
//             certificates with complete administrative control.
//           </motion.p>

//           {/* Feature List */}
//           <motion.ul
//             variants={{
//               hidden: { opacity: 0 },
//               visible: { opacity: 1 },
//             }}
//             className="mt-10 space-y-4 text-indigo-100 text-left mx-auto max-w-sm"
//           >
//             {[
//               "Enterprise-grade Admin Security",
//               "Role-Based Access Control",
//               "Real-time Certificate Validation",
//             ].map((item, i) => (
//               <motion.li
//                 key={i}
//                 initial={{ opacity: 0, x: -20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 transition={{ delay: 0.3 + i * 0.15 }}
//                 className="flex items-center gap-3"
//               >
//                 <span className="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 text-white text-sm">
//                   ✓
//                 </span>
//                 {item}
//               </motion.li>
//             ))}
//           </motion.ul>
//         </motion.div>
//       </div>

//       {/* ================= RIGHT AUTH PANEL ================= */}
//       <div className="flex items-center justify-center px-6 lg:px-16 bg-gray-50">
//         <AnimatePresence mode="wait">
//           <motion.div
//             key={mode}
//             initial={{ opacity: 0, y: 30 }}
//             animate={{ opacity: 1, y: 0 }}
//             exit={{ opacity: 0, y: -30 }}
//             transition={{ duration: 0.4 }}
//             className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-10"
//           >
//             {/* Header */}
//             <h2 className="text-3xl font-bold text-gray-800">
//               {mode === "login" ? "Admin Login" : "Create Admin Account"}
//             </h2>
//             <p className="text-gray-500 mt-2">
//               {mode === "login"
//                 ? "Enter your credentials to access the dashboard"
//                 : "Fill in the details to register a new admin"}
//             </p>

//             {/* Form */}
//             <div className="mt-8 space-y-5">
//               {mode === "register" && (
//                 <input
//                   name="name"
//                   placeholder="Full Name"
//                   value={formData.name}
//                   onChange={handleChange}
//                   className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-black outline-none"
//                 />
//               )}

//               <input
//                 name="email"
//                 placeholder="Email Address"
//                 value={formData.email}
//                 onChange={handleChange}
//                 className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-black outline-none"
//               />

//               <input
//                 type="password"
//                 name="password"
//                 placeholder="Password"
//                 value={formData.password}
//                 onChange={handleChange}
//                 className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-black outline-none"
//               />
//             </div>

//             {/* Submit */}
//             <button
//               disabled={loading}
//               onClick={handleSubmit}
//               className={`w-full mt-8 py-3 rounded-lg text-white font-semibold text-lg transition ${
//                 loading ? "bg-gray-400" : "bg-black hover:bg-gray-900"
//               }`}
//             >
//               {loading
//                 ? "Processing..."
//                 : mode === "login"
//                   ? "Login to Dashboard"
//                   : "Create Account"}
//             </button>

//             {/* Divider */}
//             <div className="flex items-center my-6">
//               <div className="flex-1 h-px bg-gray-300" />
//               <span className="px-3 text-sm text-gray-500">OR</span>
//               <div className="flex-1 h-px bg-gray-300" />
//             </div>

//             {/* OAuth Placeholder */}
//             <button
//               onClick={() =>
//                 (window.location.href = `${API_URL}/api/admin/google`)
//               }
//               className="w-full flex items-center justify-center gap-3
//              bg-white border border-gray-300 py-3 rounded-xl
//              shadow-sm hover:shadow-md hover:bg-gray-50
//              transition font-semibold text-gray-700"
//             >
//               <FcGoogle size={24} />
//               Sign in with Google
//             </button>

//             {/* Toggle */}
//             <p className="text-center mt-6 text-sm text-gray-600">
//               {mode === "login" ? (
//                 <>
//                   Don&apos;t have an account?{" "}
//                   <button
//                     onClick={() => setMode("register")}
//                     className="text-black font-medium hover:underline"
//                   >
//                     Create one
//                   </button>
//                 </>
//               ) : (
//                 <>
//                   Already have an account?{" "}
//                   <button
//                     onClick={() => setMode("login")}
//                     className="text-black font-medium hover:underline"
//                   >
//                     Login
//                   </button>
//                 </>
//               )}
//             </p>
//           </motion.div>
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// };


import React, { useContext, useState } from "react";
import { SoftContext } from "../../../context/SoftContext";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import { FcGoogle } from "react-icons/fc";
import { API_URL } from "../../config/api";

export const AuthForm = () => {
  const { setToken, setRole } = useContext(SoftContext);

  const [mode, setMode] = useState("login");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "student", // default role
  });

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/admin/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Something went wrong");

      setToken(data.token);
      setRole(data.user.role);

      toast.success(
        mode === "login" ? "Welcome back!" : "Account created successfully"
      );

      if (mode === "register") setMode("login");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2">
      
      {/* ================= LEFT BRAND PANEL ================= */}
      <div className="hidden lg:flex flex-col items-center justify-center px-20 
      bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 
      text-white relative overflow-hidden">

        <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple-500/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.2 } },
          }}
          className="relative z-10 text-center max-w-xl"
        >
          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 30 },
              visible: { opacity: 1, y: 0 },
            }}
            className="text-5xl xl:text-6xl font-extrabold leading-tight tracking-tight"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-indigo-200">
              Certificate
            </span>
            <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-200 to-purple-200">
              Verification System
            </span>
          </motion.h1>

          <motion.p
            variants={{
              hidden: { opacity: 0, y: 20 },
              visible: { opacity: 1, y: 0 },
            }}
            className="mt-6 text-lg text-indigo-100 leading-relaxed"
          >
            A secure, scalable platform to issue, verify, and manage digital
            certificates with complete administrative control.
          </motion.p>

          <motion.ul className="mt-10 space-y-4 text-indigo-100 text-left mx-auto max-w-sm">
            {[
              "Enterprise-grade Admin Security",
              "Role-Based Access Control",
              "Real-time Certificate Validation",
            ].map((item, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15 }}
                className="flex items-center gap-3"
              >
                <span className="w-6 h-6 flex items-center justify-center rounded-full bg-white/20 text-white text-sm">
                  ✓
                </span>
                {item}
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>
      </div>

      {/* ================= RIGHT AUTH PANEL ================= */}
      <div className="flex items-center justify-center px-6 lg:px-16 bg-gray-50">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-10"
          >
            <h2 className="text-3xl font-bold text-gray-800">
              {mode === "login" ? "Login" : "Create Account"}
            </h2>
            <p className="text-gray-500 mt-2">
              {mode === "login"
                ? "Enter your credentials to access the dashboard"
                : "Fill in the details to register a new account"}
            </p>

            <div className="mt-8 space-y-5">

              {mode === "register" && (
                <input
                  name="name"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-black outline-none"
                />
              )}

              <input
                name="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-black outline-none"
              />

              <input
                type="password"
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-black outline-none"
              />

              {/* Role Selection (Only for Register) */}
              {mode === "register" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Role
                  </label>
                  <select
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border rounded-lg 
                               focus:ring-2 focus:ring-black 
                               outline-none bg-white"
                  >
                    <option value="student">Student</option>
                    <option value="admin">Admin</option>
                    <option value="public">Public</option>
                  </select>
                </div>
              )}
            </div>

            <button
              disabled={loading}
              onClick={handleSubmit}
              className={`w-full mt-8 py-3 rounded-lg text-white font-semibold text-lg transition ${
                loading ? "bg-gray-400" : "bg-black hover:bg-gray-900"
              }`}
            >
              {loading
                ? "Processing..."
                : mode === "login"
                ? "Login to Dashboard"
                : "Create Account"}
            </button>

            <div className="flex items-center my-6">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="px-3 text-sm text-gray-500">OR</span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>

            <button
              onClick={() =>
                (window.location.href = `${API_URL}/api/admin/google`)
              }
              className="w-full flex items-center justify-center gap-3
                         bg-white border border-gray-300 py-3 rounded-xl
                         shadow-sm hover:shadow-md hover:bg-gray-50
                         transition font-semibold text-gray-700"
            >
              <FcGoogle size={24} />
              Sign in with Google
            </button>

            <p className="text-center mt-6 text-sm text-gray-600">
              {mode === "login" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    onClick={() => setMode("register")}
                    className="text-black font-medium hover:underline"
                  >
                    Create one
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    onClick={() => setMode("login")}
                    className="text-black font-medium hover:underline"
                  >
                    Login
                  </button>
                </>
              )}
            </p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
