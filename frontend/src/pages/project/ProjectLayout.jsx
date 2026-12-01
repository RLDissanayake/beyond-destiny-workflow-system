import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { ProjectProvider } from './projectStore';
import './tailwind-project.css';

const groups = [
  { heading: 'OVERVIEW', entries: [['▦', 'DASHBOARD', '/manager']] },
  { heading: 'MANAGEMENT', entries: [['♧', 'CLIENTS', null], ['♧', 'PROJECT', '/projects'], ['♧', 'STAFF', null], ['▣', 'TASK BOARD', null]] },
  { heading: 'WORKFLOW SETUP', entries: [['▣', 'TASK TYPE', null], ['◉', 'STATUS', null], ['♧', 'PACKAGES', null], ['♧', 'CATEGORIES', null], ['⊞', 'ADD-ONS', null]] },
  { heading: 'MONITORING', entries: [['▤', 'REPORTS', null]] },
  { heading: 'PROFILE', entries: [['♙', 'PROFILE', null], ['⚙', 'SETTING', null], ['⇥', 'Logout', '/login']] },
];

export function AppIcon({ name, size = 20, className = '' }) {
  const icons = {
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 10h18c0-2-3-3-3-10"/><path d="M10 21h4"/></>,
    profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><circle cx="12" cy="12" r="10"/></>,
    search: <><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></>,
    person: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
    chevron: <path d="m9 6 6 6-6 6"/>,
    calendar: <><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16"/></>,
    more: <><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></>,
    check: <path d="m5 12 5 5L20 7"/>,
    phone: <path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c-9 5-21-7-16-16Z"/>,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></>,
    note: <><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
    plus: <path d="M12 4v16M4 12h16"/>,
  };
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>{icons[name] || icons.person}</svg>;
}

export const primaryButton = 'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[5px] bg-[#3B3A63] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#29284c] disabled:cursor-not-allowed disabled:opacity-50';
export const secondaryButton = 'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[5px] bg-[#DFD9E3] px-5 py-2 text-[13px] font-medium text-[#3B3A63] hover:bg-[#d0cad6]';
export const cardClass = 'rounded-[7px] border border-[#aaa5b6] bg-white p-4 shadow-[0_2px_3px_#00000026]';

function Sidebar({ notify }) {
  const location = useLocation();
  const navigate = useNavigate();
  return <aside className="w-full shrink-0 bg-[#3B3A63] text-white md:w-[300px]">
    <nav aria-label="Project management navigation" className="pb-3">
      {groups.map(({ heading, entries }) => <section key={heading} className="border-b border-white/60 first:border-t-0">
        <h2 className="px-5 pb-1 pt-[13px] text-[15px] font-bold">{heading}</h2>
        {entries.map(([symbol, label, to]) => <button
          key={label} type="button"
          aria-current={label === 'PROJECT' && location.pathname.startsWith('/projects') ? 'page' : undefined}
          onClick={() => to ? navigate(to) : notify(`${label} belongs to another module and is not connected here.`)}
          className={`flex h-[55px] w-full cursor-pointer items-center gap-7 px-[61px] text-left text-[12px] font-semibold hover:bg-white/10 ${label === 'PROJECT' && location.pathname.startsWith('/projects') ? 'bg-[#D8326C] hover:bg-[#D8326C]' : ''}`}>
          <span aria-hidden="true" className="w-5 text-center text-[21px] font-normal">{symbol}</span><span>{label}</span>
        </button>)}
      </section>)}
    </nav>
  </aside>;
}

function TopHeader({ title, subtitle, notify }) {
  return <header className="flex min-h-[140px] flex-wrap bg-[#DFD9E3] text-[#3B3A63] md:flex-nowrap">
    <Link to="/projects" aria-label="Beyond Destiny Project home" className="flex min-h-[140px] w-full shrink-0 items-center justify-center border-b border-[#3B3A63] md:w-[300px] md:border-r md:border-b-0">
      <img src="/branding/beyond-destiny-logo.png" alt="Beyond Destiny" className="h-[64px] w-[160px] object-contain" />
    </Link>
    <div className="flex min-h-[140px] min-w-0 flex-1 items-center justify-between gap-4 border-b border-[#3B3A63]/50 px-6 sm:px-[55px] lg:px-[75px]">
      <div><h1 className="text-[24px] leading-[1.55] font-semibold">{title}</h1><p className="text-[clamp(16px,2vw,24px)] leading-[1.5] font-light">{subtitle}</p></div>
      <div className="flex shrink-0 gap-4">
        <button type="button" aria-label="Notifications" onClick={() => notify('Notifications will be connected by the team.')} className="grid size-[49px] cursor-pointer place-items-center rounded-lg border border-[#3B3A63]"><AppIcon name="bell" size={27}/></button>
        <button type="button" aria-label="Profile" onClick={() => notify('Profile will be connected by the team.')} className="grid size-[49px] cursor-pointer place-items-center rounded-md border border-[#3B3A63]"><AppIcon name="profile" size={26}/></button>
      </div>
    </div>
  </header>;
}

import { useState } from 'react';
function LayoutContent() {
  const [notification, setNotification] = useState('');
  const location = useLocation();
  const onNew = location.pathname === '/projects/new';
  const onDone = location.pathname.includes('/done');
  const isDetails = /\/projects\/(P\d+|new\/details)/i.test(location.pathname);
  const title = onNew ? 'NEW PROJECT' : onDone ? 'Project Details - Review' : isDetails ? 'Project Details' : 'Projects';
  const subtitle = onNew ? 'Set up a new project for and existing client' : onDone ? 'View clients projects, track progress' : 'Manage clients projects, track progress';

  return <div className="min-h-screen bg-[#FAF7F1] font-['Inter',Arial,sans-serif] text-[#3B3A63]">
    <TopHeader title={title} subtitle={subtitle} notify={setNotification}/>
    <div className="flex flex-col md:flex-row">
      <Sidebar notify={setNotification}/>
      <main className="min-w-0 flex-1 px-4 pb-10 pt-8 sm:px-8 lg:px-[52px] lg:pt-[52px]">
        <Outlet context={{ notify: setNotification }}/>
      </main>
    </div>
    <footer className="flex min-h-[80px] items-center justify-center border-t border-[#3B3A63]/50 bg-[#DFD9E3] text-[12px]">©　2026 Beyond Destiny (Pvt) Ltd</footer>
    {notification && <div role="status" className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-4 rounded-lg border border-[#3B3A63] bg-white p-4 shadow-xl"><span>{notification}</span><button aria-label="Dismiss" onClick={() => setNotification('')} className="font-bold">✕</button></div>}
  </div>;
}

export default function ProjectLayout() {
  return <ProjectProvider><LayoutContent/></ProjectProvider>;
}
