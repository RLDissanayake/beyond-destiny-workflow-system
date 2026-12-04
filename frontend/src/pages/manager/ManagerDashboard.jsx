import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  FiSearch, FiCalendar, FiPlus, FiClipboard,
  FiUserCheck, FiAlertCircle,
} from "react-icons/fi";
import "./manager-tailwind.css";
import { getProjects, getTasks, getStaff } from '../../services/projectService';
const localDate = value => value ? new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value)) : '';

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
  const online = member.status === "In Progress";
  return (
    <div className="relative h-[78px] w-[78px] shrink-0">
      {hasImageError || !member.avatar ? (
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
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(()=>{
    let ignore=false, busy=false;
    async function load(){if(busy)return;busy=true;try{const [p,t,s]=await Promise.all([getProjects(),getTasks(),getStaff()]);if(!ignore){setProjects(p);setTasks(t);setStaff(s);setError('');}}catch(e){if(!ignore)setError(e.message);}finally{busy=false;if(!ignore)setLoading(false);}}
    load();const timer=setInterval(load,10000);window.addEventListener('focus',load);return()=>{ignore=true;clearInterval(timer);window.removeEventListener('focus',load);};
  },[]);
  const selectedDate=date || localDate(new Date());
  const activeProjects=projects.filter(p=>p.current_stage!=='Done & Dusted');
  const displayProjects=activeProjects.filter(p=>!date || String(p.event_date).slice(0,10)===date).map(p=>({id:p.project_code,name:p.project_name,time:`Event: ${String(p.event_date||'').slice(0,10)} · ${p.current_stage||'Filtering'}`,place:p.location||'—'}));
  const pending=tasks.filter(t=>t.status!=='Completed');
  const overdue=pending.filter(t=>t.deadline&&new Date(t.deadline)<new Date());
  const working=new Set(tasks.filter(t=>t.status==='In Progress').flatMap(t=>(t.assigned_staff||[]).map(s=>s.staff_id)));
  const team=tasks.flatMap(t=>(t.assigned_staff||[]).map(s=>({id:`${t.task_id}-${s.staff_id}`,name:s.staff_name,role:s.job_role,project:t.project_name,action:t.task_type||t.title,status:t.status,initials:(s.staff_name||'?').split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase()})));
  const filteredProjects=useMemo(()=>displayProjects.filter(p=>`${p.name} ${p.place}`.toLowerCase().includes(query.toLowerCase())),[displayProjects,query]);
  const filteredTeam=useMemo(()=>team.filter(p=>`${p.name} ${p.role} ${p.project}`.toLowerCase().includes(query.toLowerCase())),[team,query]);

  return (
    <div className="w-full min-w-0 bg-[#FAF7F1] font-['Inter',sans-serif] text-[#3B3A63]">
      <div className="flex flex-col">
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
    
        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        {loading && <p className="mt-4 text-sm">Loading dashboard...</p>}
        <div className="mt-[38px] grid grid-cols-1 gap-[20px] sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard title="Active Projects" value={loading||error?'—':displayProjects.length} detail={date?`Event date: ${selectedDate}`:'Not yet delivered'} Icon={FiCalendar} iconBg="bg-[#CEB5E7]" iconText="text-[#8366A5]" dot="bg-[#3C95D0]" />
          <SummaryCard title="Active Staff" value={loading||error?'—':staff.length} detail={`${working.size} Working on tasks`} Icon={FiUserCheck} iconBg="bg-[#A4DFB3]" iconText="text-[#3C8647]" dot="bg-[#70D548]" />
          <SummaryCard title="Pending Tasks" value={loading||error?'—':pending.length} detail="Not completed" Icon={FiClipboard} iconBg="bg-[#F2D6AB]" iconText="text-[#BF914F]" dot="bg-[#555361]" />
          <SummaryCard title="Overdue Tasks" value={loading||error?'—':overdue.length} detail="Past deadline" Icon={FiAlertCircle} iconBg="bg-[#E8A5A5]" iconText="text-[#C04F4F]" dot="bg-[#E3444B]" />
        </div>
    
        <div className="mt-[53px] grid grid-cols-1 gap-[16px] xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
          <SectionPanel title="Ongoing Projects" onViewAll={() => navigate("/manager/projects")} width="w-full">
            <div className="mt-[19px]">
              {filteredProjects.map((p) => (
                <Link to={`/manager/projects/${p.id}`} key={p.id} className="flex min-h-[141px] items-center gap-[27px] border-b border-[#D9D9D9] px-[5px] py-[15px] last:border-0 hover:bg-[#F3EEF5]">
                  <div className="grid h-[95px] w-[95px] shrink-0 place-items-center rounded-[5px] bg-[#DFD9E3]"><FiClipboard className="size-8"/></div>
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
    
          <SectionPanel title="Team Task Activity" onViewAll={() => setShowTeamModal(true)} width="w-full">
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
                        <span className={`h-[12px] w-[12px] rounded-full ${member.status === "In Progress" ? "bg-[#70D548]" : "bg-[#F7B43C]"}`} />{member.status}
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
      </div>
    </div>
  );
}
