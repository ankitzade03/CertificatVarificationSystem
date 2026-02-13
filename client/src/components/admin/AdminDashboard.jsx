

import { Outlet } from "react-router-dom";
import { HeaderAdmin } from "../Login/Headers";
import { Templete } from "./Templete";

export const AdminDashboard = () => {
  return (
    <>
      {/* Fixed Admin Header */}
      <HeaderAdmin />

      {/* Page Content */}
      <main className="pt-16 min-h-screen bg-gray-50">
        <Outlet />
      </main>
    
    </>
  );
};
