
import { Routes, Route, Navigate } from "react-router-dom";

// Team pages
import Login from "./pages/login/Login";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";

// Project Management pages
import ProjectLayout from "./pages/project/ProjectLayout";
import ProjectList from "./pages/project/ProjectList";
import NewProject from "./pages/project/NewProject";
import ProjectDetails from "./pages/project/ProjectDetails";
import DoneProject from "./pages/project/DoneProject";

export default function App() {
  return (
    <Routes>
      {/* Default route */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />

      {/* Team routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/owner" element={<OwnerDashboard />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/manager" element={<ManagerDashboard />} />
      <Route path="/employee" element={<EmployeeDashboard />} />

      {/* Project Management routes */}
      <Route path="/projects" element={<ProjectLayout />}>
        {/* Project */}
        <Route index element={<ProjectList />} />

        {/* New Project */}
        <Route path="new" element={<NewProject />} />

        {/* Project Details after selecting a client */}
        <Route path="new/details" element={<ProjectDetails />} />

        {/* Existing Project Details */}
        <Route
          path=":projectId"
          element={<ProjectDetails />}
        />

        {/* Done Project */}
        <Route
          path=":projectId/done"
          element={<DoneProject />}
        />
      </Route>
    </Routes>
  );
}
