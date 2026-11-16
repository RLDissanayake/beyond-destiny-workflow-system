import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/login/Login'
import DashboardLayout from './components/layout/DashboardLayout'
import ComingSoon from './components/ComingSoon'

import OwnerDashboard from './pages/owner/OwnerDashboard'
import ManagerDashboard from './pages/manager/ManagerDashboard'
import Clients from './pages/manager/Clients'
import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import AdminDashboard from './pages/admin/AdminDashboard'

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
        <Route path="*" element={<ComingSoon />} />
      </Route>

      <Route path="/employee" element={<DashboardLayout role="employee" />}>
        <Route index element={<EmployeeDashboard />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>

      <Route path="/admin" element={<DashboardLayout role="admin" />}>
        <Route index element={<AdminDashboard />} />
        <Route path="*" element={<ComingSoon />} />
      </Route>
    </Routes>
  )
}