
import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/login/Login";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ManagerTaskBoard from "./pages/manager/ManagerTaskBoard";
import Staff from "./pages/admin/Staff";
import AddUser from "./pages/admin/AddUser";

import DashboardLayout from "./components/layout/DashboardLayout";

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
      <Route path="/owner" element={<OwnerDashboard />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/manager" element={<ManagerDashboard />} />
      <Route path="/admin/staff" element={<Staff />} />
      <Route path="/admin/add-user" element={<AddUser />} />
      <Route element={<DashboardLayout role="manager" />}>
      
        <Route
          path="/manager/task-board"
          element={<ManagerTaskBoard />}
        />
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
      </Route>
    </Routes>
  );
}
