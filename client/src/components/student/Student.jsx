
import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { StudentcDashboard } from "./StudentcDashboard";


export const Student = () => {
  return (
    <div>
      <ToastContainer />
      <Routes>
        <Route path="/" element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<StudentcDashboard/>} />
      </Routes>
    </div>
  );
};
