import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from './projectStore';
import { AppIcon, primaryButton } from './ProjectLayout';

const columns = 'grid-cols-[29%_12%_12%_10%_16%_14%_7%]';
const line = 'border-r border-[#B6B2BD] last:border-r-0';
const palettes = {
  'In Progress': { progress: '#242590', badge: 'bg-[#C7C4E1] text-[#242590]' },
  Editing: { progress: '#5D39A1', badge: 'bg-[#D6C6E8] text-[#5D39A1]' },
  Completed: { progress: '#47464F', badge: 'bg-[#C4C4C4] text-[#47464F]' },
  Printing: { progress: '#D8326C', badge: 'bg-[#EDC1D0] text-[#D8326C]' },
};

function ProjectRow({ project, readOnly = false }) {
  const navigate = useNavigate();
  const basePath = readOnly ? '/owner' : '/manager';
  const [menuOpen, setMenuOpen] = useState(false);
  const palette = palettes[project.status] || palettes['In Progress'];
  const [photo, setPhoto] = useState(project.photo);

  return <article className={`grid ${columns} min-h-[142px] min-w-[960px] items-center rounded-[7px] border border-[#3B3A63] bg-[#FAF7F1] px-3 py-3 text-[12px]`}>
    <div className={`flex h-full items-center gap-3 pr-2 ${line}`}>
      <div className="h-[112px] w-[106px] shrink-0 overflow-hidden rounded-[5px] bg-[#D9D9D9]">
        {photo ? <img src={photo} alt={project.name} className="h-full w-full object-cover" onError={() => setPhoto('')}/> : <span className="grid h-full place-items-center text-3xl">📷</span>}
      </div>
      <div className="min-w-0"><p className="mb-2 whitespace-nowrap text-[12px]">Project ID - {project.id}</p>
        <button type="button" onClick={() => navigate(`${basePath}/projects/${project.id}`)} className="mb-3 cursor-pointer whitespace-nowrap text-left text-[14px] font-bold hover:underline">{project.name}</button>
        <div className="flex flex-wrap gap-1">{(project.services || []).map((service) => <span key={service} className="rounded-full bg-[#D9D9D9] px-1.5 py-1 text-[7px]">{service}</span>)}</div>
      </div>
    </div>
    <div className={`flex h-full flex-col items-start justify-center gap-4 px-2 ${line}`}><span>Client ID - {project.clientId}</span><button type="button" onClick={() => navigate(`${basePath}/clients/${project.clientId}`)} className="cursor-pointer rounded-sm bg-[#D9D9D9] px-2 py-1 text-[11px]">View Client ›</button></div>
    <div className={`flex h-full flex-col justify-center gap-2 px-2 ${line}`}><span>{project.event}</span><span>{project.date}</span><span>{project.location}</span></div>
    <div className={`flex h-full flex-col items-center justify-center gap-1 px-2 ${line}`}><div className="h-1 w-full bg-[#D9D9D9]"><div className="h-full" style={{ width: `${project.progress}%`, backgroundColor: palette.progress }}/></div><span>{project.progress}%</span></div>
    <div className={`flex h-full items-center justify-center px-1 ${line}`}><div className="flex items-center -space-x-2">{(project.assignedStaff || []).slice(0, 3).map(member => <div key={member.staff_id} title={`${member.staff_name} — ${member.job_role}`} className="grid size-[37px] place-items-center rounded-full border-2 border-[#FAF7F1] bg-[#D9D9D9]">{member.staff_name?.slice(0, 1) || '👤'}</div>)}{(project.assignedStaff || []).length > 3 && <span className="grid size-[37px] place-items-center rounded-full bg-[#C4C4C4]">+{project.assignedStaff.length - 3}</span>}{!project.assignedStaff?.length && <span className="text-[10px]">Unassigned</span>}</div></div>
    <div className={`flex h-full items-center justify-center px-1 ${line}`}><span className={`rounded-[3px] px-2 py-1 text-[11px] ${palette.badge}`}>{project.status}</span></div>
    <div className="relative flex justify-center"><button aria-label={`Actions for ${project.name}`} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="cursor-pointer rounded-md p-2 hover:bg-[#DFD9E3]"><AppIcon name="more"/></button>
      {menuOpen && <div className="absolute right-0 top-8 z-20 w-36 rounded-md border border-[#3B3A63] bg-white p-1 shadow-lg"><button onClick={() => navigate(`${basePath}/projects/${project.id}`)} className="w-full cursor-pointer px-3 py-2 text-left hover:bg-[#DFD9E3]">View Project</button>{!readOnly && <button onClick={() => navigate(`/manager/projects/${project.id}/done`)} className="w-full cursor-pointer px-3 py-2 text-left hover:bg-[#DFD9E3]">Done Project</button>}</div>}
    </div>
  </article>;
}

export default function ProjectList({ readOnly = false }) {
  const navigate = useNavigate();
  const { projects, projectsLoading, projectsError, teamError, refresh } = useProjectStore();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const filtered = useMemo(() => projects.filter((p) => [p.id, p.name, p.clientId, p.event, p.status, p.location].some((value) => String(value || '').toLowerCase().includes(search.trim().toLowerCase()))), [projects, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / 5));
  const currentPage = Math.min(page, totalPages);
  const shown = filtered.slice((currentPage - 1) * 5, currentPage * 5);

  return <>
    <div className="mb-7 flex flex-wrap items-center gap-5"><label className="flex h-[44px] min-w-[220px] flex-1 items-center gap-3 rounded-[9px] border border-[#3B3A63] px-4"><AppIcon name="search"/><span className="sr-only">Search projects</span><input type="search" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search Bar" className="min-w-0 w-full bg-transparent text-[16px] outline-none placeholder:text-[#A5A3B6]"/></label>{!readOnly && <button onClick={() => navigate('/manager/projects/new')} className={primaryButton}>+New Project</button>}</div>
    <div className="overflow-x-auto pb-3"><div className="min-w-[960px]"><div className={`mb-7 grid ${columns} rounded-[4px] bg-[#FAF7F1] px-3 py-3 text-center text-[13px] shadow-[0_2px_3px_#00000045]`}>{['Project','Client','Event Details','Task Progress','Assigned Team','Status','Actions'].map((name) => <span key={name}>{name}</span>)}</div><div className="flex flex-col gap-[25px]">{shown.map((project) => <ProjectRow key={project.id} project={project} readOnly={readOnly}/>)}</div>{projectsLoading && <p className="p-10 text-center">Loading projects...</p>}{projectsError && <p role="alert" className="p-4 text-red-600">{projectsError} <button onClick={refresh} className="underline">Retry</button></p>}{teamError && <p role="alert" className="p-4 text-red-600">Assigned team could not be loaded: {teamError}</p>}{!projectsLoading && !projectsError && !shown.length && <p role="status" className="rounded-md border p-10 text-center">No projects match your search.</p>}</div></div>
    <div className="mt-1 flex items-center justify-between gap-3 text-[10px]"><span>Showing {filtered.length ? (currentPage - 1) * 5 + 1 : 0} - {Math.min(currentPage * 5, filtered.length)} of {filtered.length} projects</span><div className="flex gap-2">{['‹', ...Array.from({ length: totalPages }, (_, i) => String(i + 1)), '›'].map((label, i) => <button key={`${label}-${i}`} disabled={(label === '‹' && currentPage === 1) || (label === '›' && currentPage === totalPages)} onClick={() => setPage(label === '‹' ? currentPage - 1 : label === '›' ? currentPage + 1 : Number(label))} className={`size-7 cursor-pointer rounded-md border border-[#3B3A63] text-[12px] disabled:opacity-40 ${Number(label) === currentPage ? 'bg-[#8C72D9]' : ''}`}>{label}</button>)}</div></div>
  </>;
}
