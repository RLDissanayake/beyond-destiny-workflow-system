
import { Routes, Route, Navigate } from "react-router-dom";

// Authentication and shared layout
import Login from "./pages/login/Login";
import DashboardLayout from "./components/layout/DashboardLayout";
import ComingSoon from "./components/common/ComingSoon";
import ProtectedRoute from "./components/common/ProtectedRoute";


// Owner
import OwnerProfile from "./pages/owner/OwnerProfile";

// Manager
import ManagerDashboard from "./pages/manager/ManagerDashboard";
import ManagerTaskBoard from "./pages/manager/ManagerTaskBoard";
import PackageCategories from "./pages/manager/project/PackageCategories";
import Packages from "./pages/manager/project/Packages";
import AddOns from "./pages/manager/project/AddOns";
import Status from "./pages/manager/project/Status";
import ManagerProfile from "./pages/manager/managerProfile";
import TaskType from "./pages/manager/TaskType";
import ManagerStaff from "./pages/manager/ManagerStaff";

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
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffTaskBoard from "./pages/staff/StaffTaskBoard";
import StaffLayout from "./pages/staff/StaffLayout";
import StaffProfile from "./pages/staff/StaffProfile";
import StaffTasks from "./pages/staff/StaffTasks";

// Administrator
import Roles from "./pages/admin/Roles";
import RoleDetails from "./pages/admin/RoleDetails";
import Users from "./pages/admin/Users";
import AdminProfile from "./pages/admin/adminProfile";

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

                <Route
                    path="profile"
                    element={<ManagerProfile />}
                />

                {/* Clients */}

                <Route path="clients" element={<Clients />} />

                <Route
                    path="clients/:id"
                    element={<ClientProfile canEdit />}
                />

                {/* Projects */}

                <Route
                    path="projects"
                    element={<ProjectLayout />}
                >

                    <Route index element={<ProjectList />} />

                    <Route
                        path="new"
                        element={<NewProject />}
                    />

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

                <Route
                    path="staff"
                    element={<ManagerStaff />}
                />

                {/* Workflow Setup */}

                <Route
                    path="task-type"
                    element={<TaskType />}
                />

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
    <Route index element={<Navigate to="clients" replace />} />
    <Route path="clients" element={<Clients readOnly />} />
    <Route path="clients/:id" element={<ClientProfile canEdit={false} basePath="/owner" />} />

    <Route path="projects" element={<ProjectLayout readOnly />}>
        <Route index element={<ProjectList readOnly />} />
        <Route path=":projectId" element={<ProjectDetails readOnly />} />
    </Route>

    <Route path="profile" element={<OwnerProfile />} />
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

                {/* Redirect directly to Users */}

                <Route
                    index
                    element={<Navigate to="users" replace />}
                />

                {/* User Management */}

                <Route
                    path="users"
                    element={<Users />}
                />

                {/* Role Management */}

                <Route
                    path="roles"
                    element={<Roles />}
                />

                <Route
                    path="roles/:roleId"
                    element={<RoleDetails />}
                />

                {/* Administrator Profile */}

                <Route
                    path="profile"
                    element={<AdminProfile />}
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
