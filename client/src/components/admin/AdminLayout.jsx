
import { Outlet } from "react-router-dom";
import { HeaderAdmin } from "../Login/Headers";
import { AdminSidebar } from "./AdminSidebar";

export const AdminLayout = () => {
  return (
    <div className="h-screen flex flex-col">
      {/* Top Header (fixed height) */}
      <HeaderAdmin />

      {/* Body */}
      <div className="flex flex-1 overflow-hidden pt-16">
        {/* Sidebar (no scroll here) */}
        <AdminSidebar />

        {/* Right Content — SCROLLABLE */}
       
        <main className="flex-1 bg-gray-100 overflow-y-auto p-4 md:p-6 hide-scrollbar">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
