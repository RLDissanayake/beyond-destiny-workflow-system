import { Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/login/Login";
import DashboardLayout from "./components/layout/DashboardLayout";
import ComingSoon from "./components/ComingSoon";
import ProtectedRoute from "./components/ProtectedRoute";

import OwnerDashboard from "./pages/owner/OwnerDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ManagerDashboard from "./pages/manager/ManagerDashboard";

import Clients from "./pages/manager/client/Clients";
import ClientProfile from "./pages/manager/client/ClientProfile";

import ProjectLayout from "./pages/manager/project/ProjectLayout";
import ProjectList from "./pages/manager/project/ProjectList";
import NewProject from "./pages/manager/project/NewProject";
import ProjectDetails from "./pages/manager/project/ProjectDetails";
import DoneProject from "./pages/manager/project/DoneProject";

import StaffLayout from "./pages/manager/staff/StaffLayout";
import StaffDashboard from "./pages/manager/staff/StaffDashboard";
import StaffProfile from "./pages/manager/staff/StaffProfile";
import StaffTasks from "./pages/manager/staff/StaffTasks";
import TaskBoard from "./pages/manager/staff/TaskBoard";

export default function App() {
    return (
        <Routes>

            <Route path="/" element={<Navigate to="/login" replace />} />

            <Route path="/login" element={<Login />} />

            <Route
                path="/manager"
                element={
                    <ProtectedRoute role="Manager">
                        <DashboardLayout role="manager" />
                    </ProtectedRoute>
                }
            >
                <Route index element={<ManagerDashboard />} />

                <Route path="clients" element={<Clients />} />

                <Route
                    path="clients/:id"
                    element={<ClientProfile canEdit />}
                />

                <Route path="projects" element={<ProjectLayout />}>
                    <Route index element={<ProjectList />} />
                    <Route path="new" element={<NewProject />} />
                    <Route path="new/details" element={<ProjectDetails />} />
                    <Route path=":projectId" element={<ProjectDetails />} />
                    <Route path=":projectId/done" element={<DoneProject />} />
                </Route>

                <Route path="task-board" element={<TaskBoard />} />

                <Route path="*" element={<ComingSoon />} />
            </Route>

            <Route
                path="/staff"
                element={
                    <ProtectedRoute role="Staff">
                        <StaffLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<StaffDashboard />} />
                <Route path="profile" element={<StaffProfile />} />
                <Route path="tasks" element={<StaffTasks />} />
                <Route path="task-board" element={<TaskBoard />} />
                <Route path="*" element={<ComingSoon />} />
            </Route>

            <Route
                path="/owner"
                element={
                    <ProtectedRoute role="Owner">
                        <DashboardLayout role="owner" />
                    </ProtectedRoute>
                }
            >
                <Route index element={<OwnerDashboard />} />
                <Route path="*" element={<ComingSoon />} />
            </Route>

            <Route
                path="/admin"
                element={
                    <ProtectedRoute role="Administrator">
                        <DashboardLayout role="admin" />
                    </ProtectedRoute>
                }
            >
                <Route index element={<AdminDashboard />} />
                <Route path="*" element={<ComingSoon />} />
            </Route>

            <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
    );
}
