

import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { PublicDashboard } from "./PublicDashboard";


export const Public = () => {
  return (
    <div>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<PublicDashboard/>} />
      </Routes>
    </div>
  );
};
