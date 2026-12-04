
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/login/Login";
import DashboardLayout from "./components/layout/DashboardLayout";
import ComingSoon from "./components/ComingSoon";

import OwnerDashboard from "./pages/owner/OwnerDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagerDashboard from "./pages/manager/ManagerDashboard";

import Clients from "./pages/manager/Clients";
import ClientProfile from "./pages/manager/ClientProfile";

import ProjectLayout from "./pages/project/ProjectLayout";
import ProjectList from "./pages/project/ProjectList";
import NewProject from "./pages/project/NewProject";
import ProjectDetails from "./pages/project/ProjectDetails";
import DoneProject from "./pages/project/DoneProject";

import StaffLayout from "./pages/staff/StaffLayout";
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffProfile from "./pages/staff/StaffProfile";
import StaffTasks from "./pages/staff/StaffTasks";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route path="/owner" element={<DashboardLayout role="owner" />}>
        <Route index element={<OwnerDashboard />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>

      <Route path="/manager" element={<DashboardLayout role="manager" />}>
        <Route index element={<ManagerDashboard />} />
        <Route path="clients" element={<Clients />} />
        <Route path="clients/:id" element={<ClientProfile canEdit />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>

      <Route path="/projects" element={<ProjectLayout />}>
        <Route index element={<ProjectList />} />
        <Route path="new" element={<NewProject />} />
        <Route path="new/details" element={<ProjectDetails />} />
        <Route path=":projectId" element={<ProjectDetails />} />
        <Route path=":projectId/done" element={<DoneProject />} />
      </Route>

      <Route path="/staff" element={<StaffLayout />}>
        <Route index element={<StaffDashboard />} />
        <Route path="profile" element={<StaffProfile />} />
        <Route path="tasks" element={<StaffTasks />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>

      <Route path="/admin" element={<DashboardLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
