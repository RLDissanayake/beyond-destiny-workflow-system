import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/login/Login'
import DashboardLayout from './components/layout/DashboardLayout'
import ComingSoon from './components/ComingSoon'

import OwnerDashboard from './pages/owner/OwnerDashboard'

import ManagerDashboard from './pages/manager/ManagerDashboard'
import Clients from './pages/manager/Clients'
import ManagerTaskBoard from './pages/manager/ManagerTaskBoard'
import ClientProfile from './pages/manager/ClientProfile'
import PackageCategories from './pages/manager/PackageCategories'
import Packages from './pages/manager/Packages'
import AddOns from './pages/manager/AddOns'
import Status from './pages/manager/Status'
import TaskType from './pages/manager/TaskType'

import StaffDashboard from './pages/staff/StaffDashboard'
import StaffTaskBoard from './pages/staff/StaffTaskBoard'

import AdminDashboard from './pages/admin/AdminDashboard'
import Roles from './pages/admin/Roles'
import RoleDetails from './pages/admin/RoleDetails'
import Users from './pages/admin/Users'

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
        <Route path="task-board" element={<ManagerTaskBoard />} />
        <Route path="categories" element={<PackageCategories />} />
        <Route path="packages" element={<Packages />} />
        <Route path="status" element={<Status />} />
        <Route path="add-ons" element={<AddOns />} />
        <Route path="task-type" element={<TaskType />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>

      <Route path="/staff" element={<DashboardLayout role="staff" />}>
        <Route index element={<StaffDashboard />} />
        <Route path="tasks" element={<StaffTaskBoard />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>

      <Route path="/admin" element={<DashboardLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="users" element={<Users />} />
        <Route path="roles" element={<Roles />} />
        <Route path="roles/:roleId" element={<RoleDetails />}/>
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  )
}