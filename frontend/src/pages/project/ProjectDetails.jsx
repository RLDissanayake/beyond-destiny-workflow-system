import { useMemo, useState } from 'react';
import { useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { deliverables, initialNotes, photos, teamMembers, workflowSteps } from './projectData';
import { useProjectStore } from './projectStore';
import { AppIcon, cardClass, primaryButton, secondaryButton } from './ProjectLayout';

function Avatar({ src, label, size = 'size-9' }) {
  return <span className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full bg-[#D9D9D9] text-base`}>{src ? <img className="size-full object-cover" src={src} alt={label}/> : '👤'}</span>;
}

function Panel({ title, icon = 'person', action, children, className = '' }) {
  return <section className={`${cardClass} ${className}`}><div className="mb-4 flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-[14px] font-bold"><AppIcon name={icon} size={17}/>{title}</h3>{action}</div>{children}</section>;
}

function TeamPanel({ notify }) {
  return <Panel title="Assigned Team" action={<button onClick={() => notify('Team assignment will be connected to Staff Management.')} className="rounded-sm bg-[#DFD9E3] px-2 py-1 text-[9px]">+ Add Team Member</button>}>
    <div className="space-y-3">{teamMembers.map((member) => <div key={member.name} className="flex items-center gap-3"><Avatar src={member.avatar} label={member.name}/><div className="min-w-0 flex-1"><p className="text-[12px] font-semibold">{member.name}</p><p className="text-[10px] text-[#525464]">{member.role}</p></div><span className="rounded-sm bg-[#DFD9E3] px-2 py-1 text-[9px]">{member.role}</span></div>)}</div>
  </Panel>;
}

function NotesPanel({ projectId }) {
  const { notes, addNote } = useProjectStore();
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const items = notes[projectId] || initialNotes;
  return <Panel title="Project Notes" icon="note" action={<button onClick={() => setEditing(!editing)} className="rounded-sm bg-[#DFD9E3] px-2 py-1 text-[10px]">+ Add Note</button>}>
    {editing && <form onSubmit={(e) => { e.preventDefault(); if (message.trim()) { addNote(projectId, message.trim()); setMessage(''); setEditing(false); } }} className="mb-4 space-y-2"><textarea required aria-label="New note" value={message} onChange={(e) => setMessage(e.target.value)} className="min-h-20 w-full rounded-md border border-[#aaa5b6] p-2 text-[12px]"/><button className={primaryButton}>Save Note</button></form>}
    <div className="space-y-3">{items.map((note, i) => <div key={`${note.time}-${i}`} className="flex gap-2 rounded-md border border-[#D9D9D9] p-2"><Avatar src={note.avatar} label={note.author} size="size-8"/><div><p className="text-[11px] font-bold">{note.author}</p><p className="text-[9px] text-[#777185]">{note.time}</p><p className="mt-1 text-[10px] text-[#525464]">{note.message}</p></div></div>)}</div>
  </Panel>;
}

function WorkflowPanel({ project, onUpdate, notify }) {
  const [active, setActive] = useState(project.workflowStep ?? 2);
  return <Panel title="Project Workflow Status" className="h-full"><div className="space-y-2">{workflowSteps.map((step, index) => {
    const done = index < active;
    const current = index === active;
    return <div key={step} className="flex items-center justify-between gap-2 text-[11px]"><span className="flex items-center gap-2"><span className={`size-2 rounded-full ${done ? 'bg-[#69B76B]' : current ? 'bg-[#242590]' : 'bg-[#8B8996]'}`}/>{step}</span><span className={`rounded-sm px-2 py-0.5 text-[9px] ${done ? 'bg-[#DDF5DB] text-[#45874B]' : current ? 'bg-[#C7C4E1] text-[#242590]' : 'bg-[#E5E5E5] text-[#777]'}`}>{done ? 'Completed' : current ? 'In Progress' : 'Pending'}</span></div>;
  })}</div><div className="mt-5 flex flex-wrap justify-end gap-2"><button className={secondaryButton} onClick={() => notify('Workflow history is available after backend integration.')}>View Client</button><button className={primaryButton} onClick={() => { const next = Math.min(workflowSteps.length, active + 1); setActive(next); onUpdate({ workflowStep: next, progress: Math.min(100, Math.round(next / workflowSteps.length * 100)) }); }}>Update Status ›</button></div></Panel>;
}

function ActionsPanel({ notify }) {
  const entries = [
    { title: 'Add Client Change Request', subtitle: 'Track client change requests', symbol: '▣' },
    { title: 'Upload Excel Sheet', subtitle: 'Upload Excel files for client changes', symbol: '▧' },
    { title: 'Upload PDF', subtitle: 'Upload PDF files or reference files', symbol: '▤' },
    { title: 'Add Internal Note', subtitle: 'Add private notes and updates', symbol: '▥' },
  ];
  return <Panel title="Quick Actions"><div className="space-y-3">{entries.map((entry, i) => <button key={entry.title} onClick={() => notify(`${entry.title} will be connected to file storage and the backend.`)} className="flex w-full cursor-pointer items-center gap-3 rounded-md border border-[#D9D9D9] bg-white p-3 text-left hover:bg-[#FAF7F1]"><span className={`grid size-9 place-items-center rounded-md text-lg ${['bg-[#F2CDCD] text-[#B92222]','bg-[#CBE9D0] text-[#248642]','bg-[#FBE8BE] text-[#C99215]','bg-[#DAD5E5] text-[#3B3A63]'][i]}`}>{entry.symbol}</span><span className="flex-1"><span className="block text-[11px] font-semibold">{entry.title}</span><span className="block text-[9px] text-[#777185]">{entry.subtitle}</span></span><AppIcon name="chevron" size={17}/></button>)}</div></Panel>;
}

function SummaryCard({ project, client, onViewClient }) {
  return <div className={`${cardClass} flex min-h-[177px] items-center gap-4`}>
    <div className="h-[145px] w-[125px] shrink-0 overflow-hidden rounded-sm bg-[#D9D9D9]">{project.photo ? <img className="size-full object-cover" src={project.photo} alt={project.name}/> : <span className="grid size-full place-items-center text-4xl">📷</span>}</div>
    <div className="min-w-0 flex-1 text-[11px]"><div className="flex items-center justify-between gap-2"><span>Project ID - {project.id}</span><span className="rounded bg-[#C7C4E1] px-2 py-1 text-[9px]">{project.status}</span></div><h2 className="my-1 text-[17px] font-bold">{project.name}</h2><div className="my-2 flex flex-wrap gap-x-4 gap-y-1"><span>{project.event}</span><span>{project.date}</span><span>{project.location}</span></div><div className="my-2 flex items-center justify-between rounded border border-[#3B3A63] px-2 py-1"><span><b>▣ {project.package || 'Basic Package'}</b><span className="block text-[9px]">Photography • Videography</span></span><button onClick={onViewClient} className="rounded-sm border border-[#3B3A63] px-2 py-1 text-[9px]">View Client ›</button></div><div className="flex items-center gap-3"><span className="whitespace-nowrap font-bold">Overall Progress</span><div className="h-1 flex-1 bg-[#D9D9D9]"><div className="h-full bg-[#69BA51]" style={{ width: `${project.progress}%` }}/></div><span>{project.progress}%</span></div><p className="mt-1 text-[8px] text-[#777185]">Last Updated {project.updatedAt || '10 September 2025'} by Manager</p></div>
  </div>;
}

function DeliveryCard({ project }) {
  return <div className={`${cardClass} flex min-h-[177px] flex-col justify-center divide-y divide-[#E6DADA] border-[#B86666] px-6`}><div className="flex items-center gap-5 py-3"><span className="text-3xl text-[#C72727]">▣</span><div><p className="text-[11px]">Delivery Date</p><p className="text-[14px] font-medium">{project.deliveryDate || '30 July 2026'}</p></div></div><div className="flex items-center gap-5 py-3"><span className="text-3xl text-[#C72727]">▤</span><div><p className="text-[11px]">Days Remaining</p><p className="text-[22px] text-[#C72727]">20 Days</p></div></div></div>;
}

export default function ProjectDetails({ review = false }) {
  const { projectId } = useParams();
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const { notify } = useOutletContext();
  const { clients, projects, addProject, updateProject } = useProjectStore();
  const isNew = projectId === undefined;
  const client = clients.find((c) => c.id === query.get('client')) || clients[0];
  const existing = projects.find((p) => p.id === projectId);
  const draft = useMemo(() => ({ id: 'DRAFT', clientId: client.id, name: client.name, date: '15 June 2026', event: 'Wedding', location: 'Colombo', progress: 0, status: 'In Progress', photo: photos[`P${client.id}`] || '', package: 'Basic Package', services: ['Photography','Videography'] }), [client]);
  const project = isNew ? draft : existing;
  const [form, setForm] = useState({ event: 'Wedding', date: '2026-07-30', location: 'Colombo', package: 'Basic Package' });

  if (!project) return <div role="alert" className="py-20 text-center"><h2 className="mb-4 text-xl">Project not found</h2><button className={primaryButton} onClick={() => navigate('/projects')}>Back to Project</button></div>;
  const linkedClient = clients.find((c) => c.id === project.clientId) || client;
  const notesKey = isNew ? `draft-${client.id}` : project.id;
  const mark = (changes) => { if (!isNew) updateProject(project.id, changes); };

  const saveNew = () => {
    const id = addProject({ clientId: client.id, name: client.name, event: form.event, date: form.date, location: form.location, package: form.package, progress: 0, status: 'In Progress', photo: photos[`P${client.id}`] || '', services: ['Photography','Videography'] });
    navigate(`/projects/${id}`);
  };

  return <div className="space-y-5">
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"><SummaryCard project={project} client={linkedClient} onViewClient={() => notify('Client view will be connected to the team’s Client Management module.')}/><DeliveryCard project={project}/></div>
    {isNew && !review && <section className={cardClass}><h3 className="mb-3 text-[14px] font-bold">New Project Information</h3><div className="grid gap-3 sm:grid-cols-2">{[['event','Event Type'],['date','Event Date'],['location','Location'],['package','Package']].map(([key,label]) => <label key={key} className="text-[11px]">{label}<input type={key === 'date' ? 'date' : 'text'} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="mt-1 block w-full rounded-md border border-[#aaa5b6] p-2 text-[13px]"/></label>)}</div></section>}
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel title="Client Information" action={<button onClick={() => notify('Client view will be connected to Client Management.')} className="rounded-sm border border-[#aaa5b6] px-2 py-1 text-[9px]">View Client +</button>}><dl className="grid grid-cols-[110px_1fr] gap-y-3 text-[11px]"><dt>Client ID</dt><dd className="font-semibold">C{linkedClient.id}</dd><dt>Couple Name</dt><dd className="font-semibold">{linkedClient.name}</dd><dt>Contact Number</dt><dd>{linkedClient.phone}</dd><dt>Email</dt><dd className="break-all">{linkedClient.email}</dd><dt>Address</dt><dd>Colombo, Sri Lanka</dd></dl></Panel>
      <Panel title={review ? 'Package & Deliverables' : 'Package Details'} action={<button onClick={() => notify('Package information is demo data.')} className="rounded-sm border border-[#aaa5b6] px-2 py-1 text-[9px]">View Details ›</button>}>
        {review ? <><h4 className="mb-2 text-[11px] font-semibold">{project.package}</h4><ul className="space-y-2">{deliverables.map((item) => <li key={item} className="flex gap-2 text-[11px]"><span className="text-[#47B557]">●</span>{item}</li>)}</ul></> : <><h4 className="text-[12px] font-semibold">PHOTOGRAPHY / VIDEOGRAPHY</h4><p className="my-3 text-[11px]">{project.package} — Photography and Videography</p><ul className="space-y-2">{deliverables.slice(0,5).map((item) => <li key={item} className="text-[11px]"><span className="mr-2 text-green-600">●</span>{item}</li>)}</ul></>}
      </Panel>
      <TeamPanel notify={notify}/>
      <WorkflowPanel key={project.id} project={project} onUpdate={mark} notify={notify}/>
      <ActionsPanel notify={notify}/>
      <NotesPanel projectId={notesKey}/>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2"><button className={secondaryButton} onClick={() => navigate(isNew ? '/projects/new' : '/projects')}>← Back</button><div className="flex flex-wrap gap-3">{!review && !isNew && <button className={primaryButton} onClick={() => navigate(`/projects/${project.id}/done`)}>Review Project</button>}{!review && <button className={secondaryButton} onClick={() => notify('Your draft is saved in this browser.')}>Save As Draft</button>}{isNew && <button onClick={saveNew} className={primaryButton}>Create Project <AppIcon name="arrow" size={18}/></button>}{review && <button className={primaryButton} onClick={() => { updateProject(project.id, { status: 'Completed', progress: 100 }); navigate('/projects'); }}>Mark Completed <AppIcon name="check" size={17}/></button>}{review && <button className={secondaryButton} onClick={() => navigate(`/projects/${project.id}`)}>Edit Project</button>}</div></div>
  </div>;
}
