import { useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiBell, FiUser, FiSearch, FiCalendar, FiPlus, FiGrid,
  FiUsers, FiFolder, FiClipboard, FiCheckSquare, FiPackage,
  FiLayers, FiPlusSquare, FiBarChart2, FiSettings,
  FiLogOut, FiClock, FiUserCheck, FiAlertCircle,
} from "react-icons/fi";

// Tailwind v4 entry point scoped to the Manager Dashboard; Project pages remain unchanged.
import "./manager-tailwind.css";

// These files already worked in your previous Manager Dashboard.
import project1 from "../project/assets/P001.jpeg";
import project2 from "../project/assets/P002.jpeg";
import project3 from "../project/assets/P003.jpeg";
import project4 from "../project/assets/P004.jpeg";

const projects = [
  { id: "P001", name: "Inami & Dimuth Wedding", time: "9.00 AM - 6.00 PM", place: "Heritance Hotel Colombo", image: project1 },
  { id: "P002", name: "Sanushki & Ridham Wedding", time: "9.00 AM - 6.00 PM", place: "Shangri-La Colombo", image: project2 },
  { id: "P003", name: "Wendi & Sanuka Preeshoot", time: "4.00 PM - 6.00 PM", place: "PortCity Colombo", image: project3 },
  { id: "P004", name: "Nethsarani & Lahiru Wedding", time: "8.00 AM - 5.00 PM", place: "Cinnamon Red Colombo", image: project4 },
];

// Illustrations in Figma are not included in the project's current assets.
// To use exact Figma illustrations later, add the files under frontend/public/manager/:
//   sahan.png, marshi.png, mevan.png. The initial letters remain as fallbacks.
const team = [
  { id: 1, name: "Sahan Fernando", role: "Lead Photographer", project: "Inami & Dimuth Wedding", action: "Started", status: "Online", avatar: "/manager/sahan.png", initials: "SF" },
  { id: 2, name: "Marshi Perera", role: "Editor", project: "Sanushki & Ridma Wedding", action: "Started", status: "Online", avatar: "/manager/marshi.png", initials: "MP" },
  { id: 3, name: "Mevan Weerasekara", role: "Album Designer", project: "Sanushki & Ridma Wedding", action: "Pending", status: "Away", avatar: "/manager/mevan.png", initials: "MW" },
  { id: 4, name: "Marshi Perera", role: "Editor", project: "Sanushki & Ridma Wedding", action: "Started", status: "Away", avatar: "/manager/marshi.png", initials: "MP" },
];

const menu = [
  { title: "OVERVIEW", items: [{ label: "DASHBOARD", Icon: FiGrid, to: "/manager", active: true }] },
  { title: "MANAGEMENT", items: [
    { label: "CLIENTS", Icon: FiUsers, to: "/manager/clients" },
    { label: "PROJECT", Icon: FiFolder, to: "/projects" },
    { label: "STAFF", Icon: FiUsers },
    { label: "TASK BOARD", Icon: FiClipboard, to: "/manager/task-board" },
  ] },
  { title: "WORKFLOW SETUP", items: [
    { label: "TASK TYPE", Icon: FiCheckSquare },
    { label: "STATUS", Icon: FiClock },
    { label: "PACKAGES", Icon: FiPackage },
    { label: "CATEGORIES", Icon: FiLayers },
    { label: "ADD-ONS", Icon: FiPlusSquare },
  ] },
  { title: "MONITORING", items: [{ label: "REPORTS", Icon: FiBarChart2 }] },
  { title: "PROFILE", items: [
    { label: "PROFILE", Icon: FiUser },
    { label: "SETTING", Icon: FiSettings },
  ] },
];

function Sidebar() {
  return (
    <aside className="w-[301px] shrink-0 bg-[#3B3A63] text-white">
      <div className="flex h-[140px] items-center justify-center border border-[#3B3A63] bg-[#DFD9E3]">
        <div className="text-center font-serif text-[25px] leading-[0.92] tracking-[0.12em] text-[#3B3A63]">
          BEYOND<br />DESTINY
        </div>
      </div>
      <nav className="pt-[14px]">
        {menu.map((section) => (
          <section className="border-b border-[#D9D9D9]/70 pb-[5px]" key={section.title}>
            <div className="flex h-[42px] items-center px-[20px] text-[18px] font-extrabold tracking-[0.3px]">
              {section.title}
            </div>
            {section.items.map(({ label, Icon, to, active }) => {
              const content = <><Icon className="h-[23px] w-[23px] shrink-0" /><span>{label}</span></>;
              const style = `flex h-[55px] items-center gap-[42px] pl-[67px] pr-3 text-[15px] font-semibold tracking-[0.25px] ${active ? "bg-[#D8326C] font-extrabold" : "bg-[#3B3A63] hover:bg-[#4E4C78]"}`;
              return to ? (
                <Link key={label} to={to} className={style}>{content}</Link>
              ) : (
                <div key={label} title="This screen has not been connected yet" className="flex h-[55px] cursor-default items-center gap-[42px] pl-[67px] pr-3 text-[15px] font-semibold tracking-[0.25px] text-white/85">
                  {content}
                </div>
              );
            })}
          </section>
        ))}
        <Link to="/login" className="flex h-[55px] items-center gap-[42px] pl-[67px] text-[15px] font-semibold hover:bg-[#4E4C78]">
          <FiLogOut className="h-[23px] w-[23px]" />Logout
        </Link>
      </nav>
    </aside>
  );
}

function SummaryCard({ title, value, detail, Icon, iconBg, iconText, dot }) {
  return (
    <div className="relative h-[160px] w-full min-w-0 rounded-[10px] border border-[#C6C6CD] bg-[#FAF7F1] px-[20px] pt-[13px] text-[#3B3A63] shadow-[4px_4px_4px_0_rgba(0,0,0,0.25)]">
      <p className="max-w-[170px] text-[16px] font-normal leading-[25px]">{title}</p>
      <span className={`absolute right-[16px] top-[10px] flex h-[40px] w-[40px] items-center justify-center rounded-full ${iconBg} ${iconText}`}>
        <Icon className="h-[20px] w-[20px]" />
      </span>
      <p className="mt-[16px] text-[32px] font-bold leading-[42px] text-[#171849]">{value}</p>
      <div className="absolute bottom-[14px] left-[22px] flex items-center gap-[6px] text-[14px]">
        <span className={`h-[10px] w-[10px] rounded-full ${dot}`} />
        <span>{detail}</span>
      </div>
    </div>
  );
}

function SectionPanel({ title, onViewAll, children, width }) {
  return (
    <section className={`min-w-0 rounded-[25px] border border-[#C7BDD0] bg-[#FAF7F1] px-[18px] pt-[19px] pb-[20px] xl:min-h-[670px] ${width}`}>
      <div className="flex items-start justify-between gap-3 px-[7px]">
        <h2 className="pt-[4px] text-[16px] font-semibold text-[#3B3A63]">{title}</h2>
        <button type="button" onClick={onViewAll} className="h-[40px] w-[116px] shrink-0 rounded-[8px] border border-[#3B3A63] bg-white text-[15px] font-semibold text-[#3B3A63] hover:bg-[#DFD9E3]">
          View All
        </button>
      </div>
      {children}
    </section>
  );
}

function TeamAvatar({ member }) {
  const [hasImageError, setHasImageError] = useState(false);
  const online = member.status === "Online";
  return (
    <div className="relative h-[78px] w-[78px] shrink-0">
      {hasImageError ? (
        <div className="flex h-full w-full items-center justify-center rounded-full bg-[#DFD9E3] text-xl font-bold text-[#3B3A63]">
          {member.initials}
        </div>
      ) : (
        <img src={member.avatar} alt="" className="h-full w-full rounded-full object-cover" onError={() => setHasImageError(true)} />
      )}
      <span className={`absolute bottom-[0px] right-[0px] h-[20px] w-[20px] rounded-full border-[3px] border-[#FAF7F1] ${online ? "bg-[#72D942]" : "bg-[#F7B43C]"}`} />
    </div>
  );
}

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const calendarRef = useRef(null);
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const [showTeamModal, setShowTeamModal] = useState(false);
  const filteredProjects = useMemo(() => projects.filter(p => `${p.name} ${p.place}`.toLowerCase().includes(query.toLowerCase())), [query]);
  const filteredTeam = useMemo(() => team.filter(p => `${p.name} ${p.role} ${p.project}`.toLowerCase().includes(query.toLowerCase())), [query]);

  return (
    <div className="min-h-screen bg-[#FAF7F1] font-['Inter',sans-serif] text-[#3B3A63]">
      <div className="flex w-full bg-[#FAF7F1]">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-[140px] shrink-0 items-center justify-between gap-5 border border-[#3B3A63] bg-[#DFD9E3] px-5 md:px-8 2xl:pl-[74px] 2xl:pr-[72px]">
            <div>
              <h1 className="text-[24px] font-semibold leading-[38px]">DASHBOARD!</h1>
              <p className="mt-[4px] text-[24px] font-light leading-[30px]">Good Morning, Manager</p>
            </div>
            <div className="flex gap-[35px]">
              <button type="button" title="Notifications are not connected yet" aria-label="Notifications" className="flex h-[53px] w-[57px] items-center justify-center rounded-[10px] border border-[#3B3A63]">
                <FiBell className="h-[29px] w-[29px]" />
              </button>
              <button type="button" title="Profile page is not connected yet" aria-label="User profile" className="flex h-[53px] w-[57px] items-center justify-center rounded-[5px] border border-[#3B3A63]">
                <FiUser className="h-[29px] w-[29px]" />
              </button>
            </div>
          </header>

          <main className="flex min-h-[1116px] flex-1 flex-col px-5 pt-[37px] pb-[65px] md:px-8 2xl:px-[69px]">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <label className="flex h-[36px] w-[370px] max-w-full items-center gap-[14px] rounded-[8px] border border-[#3B3A63] px-[13px]">
                <FiSearch className="h-[17px] w-[17px] shrink-0" />
                <input className="min-w-0 flex-1 bg-transparent text-[13px] font-light outline-none placeholder:text-[#6B7280]" type="search" aria-label="Search projects and team activity" value={query} placeholder="Search Bar" onChange={e => setQuery(e.target.value)} />
              </label>
              <div className="flex flex-wrap items-center gap-[14px]">
                <button type="button" aria-label="Open calendar" title="Select a date" onClick={() => calendarRef.current?.showPicker?.()} className="flex h-[53px] w-[53px] items-center justify-center rounded-[8px] border border-[#3B3A63] bg-[#FAF7F1]">
                  <FiCalendar className="h-[25px] w-[25px]" />
                </button>
                <input ref={calendarRef} type="date" aria-label="Dashboard date" value={date} onChange={e => setDate(e.target.value)} className="h-[53px] w-[119px] rounded-[8px] border border-[#3B3A63] bg-[#FAF7F1] px-[7px] text-[12px] text-[#3B3A63]" />
                <button type="button" onClick={() => navigate("/manager/clients")} className="flex h-[53px] w-[162px] items-center justify-center gap-[8px] rounded-[8px] bg-[#3B3A63] text-[14px] font-semibold text-white hover:bg-[#53527A]">
                  <FiPlus className="h-[17px] w-[17px]" />Add Client
                </button>
              </div>
            </div>

            <div className="mt-[38px] grid grid-cols-1 gap-[20px] sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard title="Today’s Projects" value="8" detail="4 In Progress" Icon={FiCalendar} iconBg="bg-[#CEB5E7]" iconText="text-[#8366A5]" dot="bg-[#3C95D0]" />
              <SummaryCard title="Active Employees" value="10/20" detail="50% Online" Icon={FiUserCheck} iconBg="bg-[#A4DFB3]" iconText="text-[#3C8647]" dot="bg-[#70D548]" />
              <SummaryCard title="Pending Task" value="3" detail="Next 7 Days" Icon={FiClipboard} iconBg="bg-[#F2D6AB]" iconText="text-[#BF914F]" dot="bg-[#555361]" />
              <SummaryCard title="Overdue Task" value="12" detail="High Priority" Icon={FiAlertCircle} iconBg="bg-[#E8A5A5]" iconText="text-[#C04F4F]" dot="bg-[#E3444B]" />
            </div>

            <div className="mt-[53px] grid grid-cols-1 gap-[16px] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <SectionPanel title="Today’s Ongoing Projects" onViewAll={() => navigate("/projects")} width="w-full">
                <div className="mt-[19px]">
                  {filteredProjects.map((p) => (
                    <Link to={`/projects/${p.id}`} key={p.id} className="flex min-h-[141px] items-center gap-[27px] border-b border-[#D9D9D9] px-[5px] py-[15px] last:border-0 hover:bg-[#F3EEF5]">
                      <img src={p.image} alt="" className="h-[95px] w-[95px] shrink-0 rounded-[5px] object-cover" />
                      <span className="min-w-0 text-[#3B3A63]">
                        <span className="block text-[15px] font-semibold leading-[22px]">{p.name}</span>
                        <span className="mt-[6px] block text-[14px] leading-[20px]">{p.time}</span>
                        <span className="block text-[14px] leading-[20px]">{p.place}</span>
                      </span>
                    </Link>
                  ))}
                  {filteredProjects.length === 0 && <p className="py-10 text-center text-sm">No matching projects.</p>}
                </div>
              </SectionPanel>

              <SectionPanel title="Team Activity (Real Time)" onViewAll={() => navigate("/manager/task-board")} width="w-full">
                <div className="mt-[19px]">
                    {filteredTeam.map((member) => (
                      <div key={member.id} className="flex min-h-[141px] items-center gap-[15px] border-b border-[#D9D9D9] px-[1px] py-[10px] last:border-0">
                        <TeamAvatar member={member} />
                        <div className="min-w-0 flex-[0_1_150px] text-[#3B3A63]">
                          <p className="text-[15px] font-semibold leading-[22px]">{member.name}</p>
                          <p className="text-[14px] leading-[21px]">{member.role}</p>
                        </div>
                        <div className="min-w-0 flex-1 text-[#3B3A63]">
                          <p className="text-[14px] font-semibold leading-[20px]">{member.project}</p>
                          <p className="text-[13px] leading-[20px]">{member.action}</p>
                          <p className="mt-[8px] flex items-center gap-[7px] text-[14px]">
                            <span className={`h-[12px] w-[12px] rounded-full ${member.status === "Online" ? "bg-[#70D548]" : "bg-[#F7B43C]"}`} />{member.status}
                          </p>
                        </div>
                      </div>
                    ))}
                    {filteredTeam.length === 0 && <p className="py-10 text-center text-sm">No matching team activity.</p>}
                </div>
              </SectionPanel>
            </div>
            {showTeamModal && (
              <div role="dialog" aria-modal="true" aria-label="All team activity" className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-6">
                <div className="w-full max-w-[650px] rounded-2xl bg-[#FAF7F1] p-7 shadow-xl">
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="text-xl font-semibold">Team Activity — All</h2>
                    <button className="rounded-md border border-[#3B3A63] px-4 py-2 text-sm" onClick={() => setShowTeamModal(false)}>Close</button>
                  </div>
                  {team.map(member => (
                    <div key={member.id} className="flex flex-wrap justify-between gap-3 border-b border-[#D9D9D9] py-3 text-sm last:border-b-0">
                      <div><strong>{member.name}</strong><p>{member.role}</p></div>
                      <div><strong>{member.project}</strong><p>{member.action} · {member.status}</p></div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        </div>
      </div>
      <footer className="flex h-[80px] items-center justify-center bg-[#DFD9E3] text-[12px] text-[#3B3A63]">© &nbsp;2026 Beyond Destiny (Pvt) Ltd</footer>
    </div>
  );
}
