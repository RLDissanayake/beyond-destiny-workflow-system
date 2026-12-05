
import { Routes, Route, Navigate } from "react-router-dom";

// Authentication and shared layout
import Login from "./pages/login/Login";
import DashboardLayout from "./components/layout/DashboardLayout";
import ComingSoon from "./components/common/ComingSoon";
import ProtectedRoute from "./components/common/ProtectedRoute";

// Owner
import OwnerDashboard from "./pages/owner/OwnerDashboard";

// Manager
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ManagerTaskBoard from "./pages/manager/ManagerTaskBoard";
import PackageCategories from "./pages/manager/project/PackageCategories";
import Packages from "./pages/manager/project/Packages";
import AddOns from "./pages/manager/project/AddOns";
import Status from "./pages/manager/project/Status";
import ManagerProfile from "./pages/manager/managerProfile";

// Client Management
import Clients from "./pages/manager/client/Clients";
import ClientProfile from "./pages/manager/client/ClientProfile";

// Project Management
import ProjectLayout from "./pages/manager/project/ProjectLayout";
import ProjectList from "./pages/manager/project/ProjectList";
import NewProject from "./pages/manager/project/NewProject";
import ProjectDetails from "./pages/manager/project/ProjectDetails";
import DoneProject from "./pages/manager/project/DoneProject";

// Staff
import StaffLayout from "./pages/manager/staff/StaffLayout";
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffProfile from "./pages/manager/staff/StaffProfile";
import StaffTasks from "./pages/manager/staff/StaffTasks";
import StaffTaskBoard from "./pages/staff/StaffTaskBoard";

// Administrator
import AdminDashboard from "./pages/admin/AdminDashboard";
import Roles from "./pages/admin/Roles";
import RoleDetails from "./pages/admin/RoleDetails";
import Users from "./pages/admin/Users";

export default function App() {
    return (
        <Routes>

            {/* Authentication */}

            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            <Route path="/login" element={<Login />} />


            {/* Manager */}

            <Route
                path="/manager"
                element={
                    <ProtectedRoute role="Manager">
                        <DashboardLayout role="manager" />
                    </ProtectedRoute>
                }
            >
                <Route index element={<ManagerDashboard />} />

                
                <Route path="profile" element={<ManagerProfile />} />


                {/* Clients */}

                <Route path="clients" element={<Clients />} />

                <Route
                    path="clients/:id"
                    element={<ClientProfile canEdit />}
                />

                {/* Projects */}

                <Route path="projects" element={<ProjectLayout />}>

                    <Route index element={<ProjectList />} />

                    <Route path="new" element={<NewProject />} />

                    <Route
                        path="new/details"
                        element={<ProjectDetails />}
                    />

                    <Route
                        path=":projectId"
                        element={<ProjectDetails />}
                    />

                    <Route
                        path=":projectId/done"
                        element={<DoneProject />}
                    />

                </Route>

                {/* Manager Task Board */}

                <Route
                    path="task-board"
                    element={<ManagerTaskBoard />}
                />

                {/* Workflow Setup */}

                <Route
                    path="categories"
                    element={<PackageCategories />}
                />

                <Route
                    path="packages"
                    element={<Packages />}
                />

                <Route
                    path="add-ons"
                    element={<AddOns />}
                />

                <Route
                    path="status"
                    element={<Status />}
                />

                <Route path="*" element={<ComingSoon />} />

            </Route>


            {/* Staff */}

            <Route
                path="/staff"
                element={
                    <ProtectedRoute role="Staff">
                        <StaffLayout />
                    </ProtectedRoute>
                }
            >
                <Route index element={<StaffDashboard />} />

                <Route
                    path="profile"
                    element={<StaffProfile />}
                />

                <Route
                    path="tasks"
                    element={<StaffTaskBoard />}
                />

                <Route
                    path="task-board"
                    element={<StaffTaskBoard />}
                />

                <Route
                    path="my-tasks"
                    element={<StaffTasks />}
                />

                <Route path="*" element={<ComingSoon />} />

            </Route>


            {/* Owner */}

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


            {/* Administrator */}

            <Route
                path="/admin"
                element={
                    <ProtectedRoute role="Administrator">
                        <DashboardLayout role="admin" />
                    </ProtectedRoute>
                }
            >
                <Route index element={<AdminDashboard />} />

                <Route path="users" element={<Users />} />

                <Route path="roles" element={<Roles />} />

                <Route
                    path="roles/:roleId"
                    element={<RoleDetails />}
                />

                <Route path="*" element={<ComingSoon />} />

            </Route>


            {/* Invalid Routes */}

            <Route
                path="*"
                element={<Navigate to="/login" replace />}
            />

        </Routes>
    );
}
