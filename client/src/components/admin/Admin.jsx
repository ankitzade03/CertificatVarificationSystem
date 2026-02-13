import React from "react";
import { AdminLayout } from "./AdminLayout";
import { Templete } from "./Templete";
import { Navigate, Route, Routes } from "react-router-dom";
import { Dashboard } from "./Dashboard";
import { Student } from "./Student";
import TemplateUploadUI from "./UploadUI";
import { Certificates } from "./Certificates";
import { AdminUsers } from "./AdminUsers";

export const Admin = () => {
  return (
    <>
      <Routes>
        <Route element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="users" element={<Templete />} />
          <Route path="upload-templete" element={<TemplateUploadUI/>} />
          <Route path="generate-certificate" element={<Student />} />
          <Route path="all-certificates" element={<Certificates />} />
          <Route path="manage-users" element={<AdminUsers/>} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </>
  );
};
