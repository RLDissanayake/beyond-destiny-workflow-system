import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/login/Login'
import OwnerDashboard from './pages/owner/OwnerDashboard'
import AdminDashboard from './pages/admin/AdminDashboard'
import ManagerDashboard from './pages/manager/ManagerDashboard'
import EmployeeDashboard from './pages/employee/EmployeeDashboard'
import ProjectList from './pages/project/ProjectList'


export default function App() {
  return (
    <Routes>
      <Route path = "/" element = {<Navigate to = "/login" replace />} />
      <Route path = "/login" element = {<Login />} />
      <Route path = "/owner" element = {<OwnerDashboard />} />
      <Route path = "/admin" element = {<AdminDashboard />} />
      <Route path = "/manager" element = {<ManagerDashboard />} />
      <Route path = "/employee" element = {<EmployeeDashboard />} />
      <Route path="/projects" element={<ProjectList />} />

    </Routes>
  )
}