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

// Figma "Assign User" frame (1121:5034): Assign Task modal.
function AssignTaskModal({ project, projects, onClose, onAssign }) {
  const [employee, setEmployee] = useState(teamMembers[0]?.name || '');
  const [task, setTask] = useState('Editing');
  const [selectedProject, setSelectedProject] = useState(project.id);
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('2026-06-20');
  const [description, setDescription] = useState('Edit and colour-correct the selected wedding photographs.');
  const [files, setFiles] = useState([]);
  const member = teamMembers.find((item) => item.name === employee);
  const field = 'mt-2 h-[42px] w-full rounded-[8px] border border-[#D6D2CA] bg-[#EDEBE6] px-3 text-[13px] text-[#27272A] outline-[#3B3A63]';
  const label = 'block text-[13px] font-bold text-[#2D2C38]';

  function submit(event) {
    event.preventDefault();
    onAssign({
      employee,
      role: member?.role || '',
      task,
      projectId: selectedProject,
      priority,
      dueDate,
      description: description.trim(),
      fileNames: files.map((file) => file.name),
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-3 py-5"
      onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-task-title"
        className="flex max-h-[calc(100vh-24px)] w-full max-w-[401px] flex-col overflow-hidden rounded-[4px] bg-[#FAF7F1] font-['Inter',Arial,sans-serif] shadow-2xl"
      >
        <div className="flex h-[53px] shrink-0 items-center justify-between border-b-2 border-[#2696E8] bg-[#E2DFEC] px-5">
          <h2 id="assign-task-title" className="text-[17px] font-bold text-[#353457]">Assign Task</h2>
          <button type="button" onClick={onClose} aria-label="Close Assign Task" className="cursor-pointer p-1 text-[21px] text-[#57536A]">×</button>
        </div>
        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-[33px] pb-[22px] pt-[20px]">
          <div className="space-y-[16px]">
            <label className={label}>
              Employee
              <div className="relative mt-3 flex h-[54px] items-center gap-3 rounded-[8px] border border-[#D6D2CA] bg-[#EDEBE6] px-3">
                <Avatar src={member?.avatar} label={employee} size="size-[45px]" />
                <div className="pointer-events-none min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-[#1E1D2E]">{employee}</p>
                  <p className="text-[11px] font-normal text-[#6B6875]">{member?.role}</p>
                </div>
                <span aria-hidden="true" className="pointer-events-none text-[#6B6875]">⌄</span>
                <select
                  aria-label="Employee"
                  required
                  value={employee}
                  onChange={(event) => setEmployee(event.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                >
                  {teamMembers.map((item) => <option key={item.name} value={item.name}>{item.name} — {item.role}</option>)}
                </select>
              </div>
            </label>
            <label className={label}>
              Task
              <select required value={task} onChange={(event) => setTask(event.target.value)} className={field}>
                {['Editing', 'Filtering', 'Photo Selection', 'Retouch', 'Album Design', 'Video Trailer Creating', 'Client Review Feedback', 'Full Video Creating', 'Layout Finalizing', 'Ready for Print'].map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label className={label}>
              Project / Client
              <select required value={selectedProject} onChange={(event) => setSelectedProject(event.target.value)} className={field}>
                {projects.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.id})</option>)}
                {project.id === 'DRAFT' && <option value="DRAFT">{project.name} (Draft)</option>}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className={label}>
                Priority
                <select value={priority} onChange={(event) => setPriority(event.target.value)} className={field}>
                  <option>Low</option><option>Medium</option><option>High</option><option>Urgent</option>
                </select>
              </label>
              <label className={label}>
                Due Date
                <input required type="date" value={dueDate} onChange={(event) => setDueDate(event.target.value)} className={`${field} min-w-0 px-2 text-[12px]`} />
              </label>
            </div>
            <label className={label}>
              Description / Instructions
              <div className="relative mt-2">
                <textarea
                  value={description}
                  maxLength={500}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={4}
                  className="block h-[120px] w-full resize-none rounded-[8px] border border-[#D6D2CA] bg-[#EDEBE6] px-3 py-3 pb-7 text-[13px] font-normal leading-6 text-[#27272A] outline-[#3B3A63]"
                />
                <span className="absolute bottom-3 right-3 text-[10px] font-normal text-[#8B8996]">{description.length}/500</span>
              </div>
            </label>
            <div>
              <label htmlFor="assign-task-files" className={label}>Related Files (Optional)</label>
              <label htmlFor="assign-task-files" className="mt-3 flex min-h-[62px] cursor-pointer flex-col items-center justify-center rounded-[8px] border border-dashed border-[#D6D2CA] text-center text-[12px] font-normal text-[#3F3F46]">
                <span>📎 &nbsp;Click to upload files</span>
                <span className="text-[10px] text-[#8B8996]">PNG, JPG, PDF (Max 10MB each)</span>
              </label>
              <input
                id="assign-task-files"
                type="file"
                multiple
                accept=".png,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
                className="sr-only"
                onChange={(event) => {
                  const selected = Array.from(event.target.files || []);
                  if (selected.some((file) => file.size > 10 * 1024 * 1024)) {
                    window.alert('Each file must be 10 MB or smaller.');
                    event.target.value = '';
                    setFiles([]);
                    return;
                  }
                  setFiles(selected);
                }}
              />
              {files.length > 0 && <p className="mt-2 break-words text-[11px] text-[#3B3A63]">{files.map((file) => file.name).join(', ')}</p>}
            </div>
          </div>
          <div className="mt-12 flex justify-end gap-6">
            <button type="button" onClick={onClose} className="h-[30px] min-w-[100px] cursor-pointer rounded-[8px] bg-[#DFD9E3] px-4 text-[12px] font-bold text-[#3B3A63]">Cancel</button>
            <button type="submit" className="h-[30px] min-w-[100px] cursor-pointer rounded-[8px] bg-[#3B3A63] px-3 text-[12px] font-bold text-white">Assign Task</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function TeamPanel({ project, projects, onTaskAssigned, notify }) {
  const [open, setOpen] = useState(false);
  return <>
    <Panel title="Assigned Team" action={<button onClick={() => setOpen(true)} className="cursor-pointer rounded-sm bg-[#DFD9E3] px-2 py-1 text-[9px]">+ Add Team Member</button>}>
      <div className="space-y-3">{teamMembers.map((member) => <div key={member.name} className="flex items-center gap-3"><Avatar src={member.avatar} label={member.name}/><div className="min-w-0 flex-1"><p className="text-[12px] font-semibold">{member.name}</p><p className="text-[10px] text-[#525464]">{member.role}</p></div><span className="rounded-sm bg-[#DFD9E3] px-2 py-1 text-[9px]">{member.role}</span></div>)}</div>
    </Panel>
    {open && <AssignTaskModal project={project} projects={projects} onClose={() => setOpen(false)} onAssign={(assignment) => { onTaskAssigned(assignment); setOpen(false); notify(`Task assigned to ${assignment.employee}.`); }}/>} 
  </>;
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

function QuickActionIcon({ kind }) {
  const common = { width: 25, height: 25, viewBox: '0 0 32 32', fill: 'none', 'aria-hidden': true };
  if (kind === 'request') return <svg {...common}>
    <rect x="2" y="3" width="28" height="25" rx="12" fill="#AA2628"/>
    <path d="M9 26l3-7h7" fill="#AA2628"/>
    <circle cx="11" cy="15" r="1.5" fill="white"/><circle cx="16" cy="15" r="1.5" fill="white"/><circle cx="21" cy="15" r="1.5" fill="white"/>
  </svg>;
  if (kind === 'excel') return <svg {...common}>
    <rect x="9" y="2" width="20" height="28" rx="2" fill="#1FAD54"/>
    <path d="M15 8h10M15 13h10M15 18h10M15 23h10M20 8v15" stroke="#BDEED0" strokeWidth="1.4"/>
    <path d="M3 7l16-3v24L3 25V7Z" fill="#087A39"/>
    <path d="M8 12l6 8m0-8l-6 8" stroke="white" strokeWidth="2.3" strokeLinecap="round"/>
  </svg>;
  if (kind === 'pdf') return <svg {...common}>
    <path d="M6 2h15l6 7v21H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" fill="#F7B900"/>
    <path d="M21 2v7h6" fill="#FFE7A4"/>
    <path d="M9 23c5-6 8-12 7-14-2 0-1 9 7 12-2 2-8-1-14 2Z" stroke="white" strokeWidth="1.7" strokeLinejoin="round"/>
  </svg>;
  return <svg {...common}>
    <path d="M8 2h13l7 7v20H8a3 3 0 0 1-3-3V5a3 3 0 0 1 3-3Z" fill="#454367"/>
    <path d="M21 2v7h7" fill="#C5C4D3"/>
    <path d="M17 13v11M11.5 18.5h11" stroke="white" strokeWidth="2.4" strokeLinecap="round"/>
  </svg>;
}

function ActionsPanel({ notify }) {
  const entries = [
    { title: 'Add Client Change Request', subtitle: 'Track client change request', kind: 'request', tile: 'bg-[#FFCBCF]' },
    { title: 'Upload Excel Sheet', subtitle: 'Upload Excel files for client changes request', kind: 'excel', tile: 'bg-[#CEFFCF]' },
    { title: 'Upload PDF', subtitle: 'Upload PDF files or reference files', kind: 'pdf', tile: 'bg-[#FFE6B1]' },
    { title: 'Add Internal Note', subtitle: 'Add private Notes and updates', kind: 'note', tile: 'bg-[#DAD9E7]' },
  ];
  return (
    <section className={`${cardClass} min-h-[470px]`} aria-labelledby="quick-actions-heading">
      <h3 id="quick-actions-heading" className="mb-[31px] text-center text-[16px] font-bold text-[#3B3A63]">Quick Actions</h3>
      <div className="flex flex-col gap-[37px]">
        {entries.map((entry) => (
          <button
            key={entry.title}
            type="button"
            onClick={() => notify(`${entry.title} will be connected to file storage and the backend.`)}
            className="flex min-h-[65px] w-full cursor-pointer items-center gap-[10px] rounded-[5px] border border-[#C7C6D6] bg-white px-[12px] py-[8px] text-left transition-colors hover:bg-[#FAF7F1]"
          >
            <span className={`grid size-[43px] shrink-0 place-items-center rounded-[8px] ${entry.tile}`}>
              <QuickActionIcon kind={entry.kind} />
            </span>
            <span className="min-w-0 flex-1 text-[#3B3A63]">
              <span className="block text-[13px] font-semibold leading-[1.35]">{entry.title}</span>
              <span className="block text-[10px] leading-[1.3] text-[#676582]">{entry.subtitle}</span>
            </span>
            <AppIcon name="chevron" size={21} className="shrink-0 text-[#3B3A63]" />
          </button>
        ))}
      </div>
    </section>
  );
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

  if (!project) return <div role="alert" className="py-20 text-center"><h2 className="mb-4 text-xl">Project not found</h2><button className={primaryButton} onClick={() => navigate('/manager/projects')}>Back to Project</button></div>;
  const linkedClient = clients.find((c) => c.id === project.clientId) || client;
  const notesKey = isNew ? `draft-${client.id}` : project.id;
  const mark = (changes) => { if (!isNew) updateProject(project.id, changes); };

  const saveNew = () => {
    const id = addProject({
        clientId: client.id,
        name: client.name,
        event: form.event,
        date: form.date,
        location: form.location,
        package: form.package,
        progress: 0,
        status: 'In Progress',
        photo: photos[`P${client.id}`] || '',
        services: ['Photography', 'Videography']
    });

    navigate(`/manager/projects/${id}`);
};

  return <div className="space-y-5">
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"><SummaryCard project={project} client={linkedClient} onViewClient={() => notify('Client view will be connected to the team’s Client Management module.')}/><DeliveryCard project={project}/></div>
    {isNew && !review && <section className={cardClass}><h3 className="mb-3 text-[14px] font-bold">New Project Information</h3><div className="grid gap-3 sm:grid-cols-2">{[['event','Event Type'],['date','Event Date'],['location','Location'],['package','Package']].map(([key,label]) => <label key={key} className="text-[11px]">{label}<input type={key === 'date' ? 'date' : 'text'} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="mt-1 block w-full rounded-md border border-[#aaa5b6] p-2 text-[13px]"/></label>)}</div></section>}
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel title="Client Information" action={<button onClick={() => notify('Client view will be connected to Client Management.')} className="rounded-sm border border-[#aaa5b6] px-2 py-1 text-[9px]">View Client +</button>}><dl className="grid grid-cols-[110px_1fr] gap-y-3 text-[11px]"><dt>Client ID</dt><dd className="font-semibold">C{linkedClient.id}</dd><dt>Couple Name</dt><dd className="font-semibold">{linkedClient.name}</dd><dt>Contact Number</dt><dd>{linkedClient.phone}</dd><dt>Email</dt><dd className="break-all">{linkedClient.email}</dd><dt>Address</dt><dd>Colombo, Sri Lanka</dd></dl></Panel>
      <Panel title={review ? 'Package & Deliverables' : 'Package Details'} action={<button onClick={() => notify('Package information is demo data.')} className="rounded-sm border border-[#aaa5b6] px-2 py-1 text-[9px]">View Details ›</button>}>
        {review ? <><h4 className="mb-2 text-[11px] font-semibold">{project.package}</h4><ul className="space-y-2">{deliverables.map((item) => <li key={item} className="flex gap-2 text-[11px]"><span className="text-[#47B557]">●</span>{item}</li>)}</ul></> : <><h4 className="text-[12px] font-semibold">PHOTOGRAPHY / VIDEOGRAPHY</h4><p className="my-3 text-[11px]">{project.package} — Photography and Videography</p><ul className="space-y-2">{deliverables.slice(0,5).map((item) => <li key={item} className="text-[11px]"><span className="mr-2 text-green-600">●</span>{item}</li>)}</ul></>}
      </Panel>
      <TeamPanel
        project={project}
        projects={projects}
        notify={notify}
        onTaskAssigned={(assignment) => {
          const target = projects.find((item) => item.id === assignment.projectId);
          if (target) updateProject(target.id, { assignedTasks: [...(target.assignedTasks || []), assignment] });
          else notify('Create the project first to save task assignments.');
        }}
      />
      <WorkflowPanel key={project.id} project={project} onUpdate={mark} notify={notify}/>
      <ActionsPanel notify={notify}/>
      <NotesPanel projectId={notesKey}/>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2"><button className={secondaryButton} onClick={() => navigate(isNew ? '/manager/projects/new' : '/manager/projects')}>← Back</button><div className="flex flex-wrap gap-3">{!review && !isNew && <button className={primaryButton} onClick={() => navigate(`/manager/projects/${project.id}/done`)}>Review Project</button>}{!review && <button className={secondaryButton} onClick={() => notify('Your draft is saved in this browser.')}>Save As Draft</button>}{isNew && <button onClick={saveNew} className={primaryButton}>Create Project <AppIcon name="arrow" size={18}/></button>}{review && <button className={primaryButton} onClick={() => { updateProject(project.id, { status: 'Completed', progress: 100 }); navigate('/manager/projects'); }}>Mark Completed <AppIcon name="check" size={17}/></button>}{review && <button className={secondaryButton} onClick={() => navigate(`/manager/projects/${project.id}`)}>Edit Project</button>}</div></div>
  </div>;
}
