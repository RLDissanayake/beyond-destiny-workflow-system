import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import './staff-tailwind.css';
import { FiGrid, FiCheckSquare, FiUser, FiLogOut, FiBell, FiChevronRight } from 'react-icons/fi';
import { logout } from "../../../services/authService";

const navigation = [
  { heading: 'OVERVIEW', links: [{ name: 'DASHBOARD', to: '/staff', icon: FiGrid, end: true }] },
  { heading: 'WORK', links: [{ name: 'TASK', to: '/staff/tasks', icon: FiCheckSquare }] },
  { heading: 'PROFILE', links: [{ name: 'MY PROFILE', to: '/staff/profile', icon: FiUser }] },
];

export default function StaffLayout() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-[#FAF7F1] font-['Inter',Arial,sans-serif] text-[#3B3A63]">
      <header className="flex flex-wrap bg-[#DFD9E3] lg:flex-nowrap">
        <Link to="/staff" aria-label="Beyond Destiny staff dashboard" className="flex h-[140px] w-full shrink-0 items-center justify-center border-b border-[#3B3A63]/30 lg:w-[301px] lg:border-r lg:border-b-0">
          <img src="/branding/beyond-destiny-logo.png" alt="Beyond Destiny" className="h-[64px] w-[160px] object-contain" />
        </Link>
        <div className="flex min-h-[140px] flex-1 items-center justify-between gap-5 border-b border-[#3B3A63]/30 px-6 md:px-10 lg:px-[74px]">
          <div>
            <h1 className="text-[24px] font-semibold"><HeaderTitle /></h1>
            <p className="mt-1 text-[clamp(15px,2vw,24px)] font-light"><HeaderSubtitle /></p>
          </div>
          <div className="flex gap-4">
            <button type="button" title="Notifications" aria-label="Notifications" className="grid size-[53px] place-items-center rounded-lg border border-[#3B3A63]" onClick={() => window.alert('Notifications will be connected later.')}><FiBell size={24}/></button>
            <button type="button" title="My Profile" aria-label="My Profile" className="grid size-[53px] place-items-center rounded-lg border border-[#3B3A63]" onClick={() => navigate('/staff/profile')}><FiUser size={25}/></button>
          </div>
        </div>
      </header>
      <div className="flex min-h-[calc(100vh-220px)] flex-col lg:flex-row">
        <aside className="w-full shrink-0 bg-[#3B3A63] text-white lg:w-[301px]">
          <nav aria-label="Staff navigation" className="py-4">
            {navigation.map(section => <section key={section.heading} className="border-b border-white/40 pb-2 pt-3">
              <h2 className="px-5 py-3 text-[17px] font-extrabold">{section.heading}</h2>
              {section.links.map(item => <NavLink key={item.name} to={item.to} end={item.end} className={({isActive}) => `flex h-[55px] items-center gap-6 px-10 text-[13px] font-semibold hover:bg-white/10 ${isActive ? 'bg-[#D8326C] hover:bg-[#D8326C]' : ''}`}>
                <item.icon size={22} /><span>{item.name}</span>
              </NavLink>)}
            </section>)}
            <button type="button" onClick={() => {logout(); navigate("/login", { replace: true }); }} className="flex h-[55px] w-full items-center gap-6 px-10 text-[13px] font-semibold hover:bg-white/10"><FiLogOut size={22}/>Logout<FiChevronRight className="ml-auto"/></button>
          </nav>
        </aside>
        <main className="min-w-0 flex-1 px-5 py-9 md:px-8 lg:px-[48px] lg:py-[38px]"><Outlet /></main>
      </div>
      <footer className="flex h-[80px] items-center justify-center border-t border-[#3B3A63]/20 bg-[#DFD9E3] text-[12px]">© 2026 Beyond Destiny (Pvt) Ltd</footer>
    </div>
  );
}

function HeaderTitle() { const {pathname} = useLocation(); return pathname.includes('profile') ? 'Staff Profile' : 'DASHBOARD!'; }
function HeaderSubtitle() { const {pathname} = useLocation(); return pathname.includes('profile') ? 'Manage staff information for retouching team' : 'Good Morning, Staff Member'; }
