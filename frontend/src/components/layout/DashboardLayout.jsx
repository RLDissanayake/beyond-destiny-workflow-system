import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Header from './Header'
import Footer from './Footer'

export default function DashboardLayout({ role }) {
  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <div className="flex min-h-0 flex-1">
        <Sidebar role={role} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Header role={role} />
          <main className="flex-1 overflow-y-auto bg-[#faf7f0] p-6">
            <Outlet />
          </main>
        </div>
      </div>

      <Footer />
    </div>
  )
}