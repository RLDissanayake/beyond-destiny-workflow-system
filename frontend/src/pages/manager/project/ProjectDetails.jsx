import { useEffect, useRef, useState } from 'react';
import { useNavigate, useOutletContext, useParams, useSearchParams } from 'react-router-dom';
import { getProject, getProjectTasks, getProjectWorkflow, getStaff, getTaskTypes, assignTask, verifyProjectStage, createProject, updateProject, mapProject } from '../../../services/projectService';
import { useProjectStore } from './projectStore';
import { AppIcon, cardClass, primaryButton, secondaryButton } from './ProjectLayout';

function Avatar({ src, label, size = 'size-9' }) {
  return <span className={`grid ${size} shrink-0 place-items-center overflow-hidden rounded-full bg-[#D9D9D9] text-base`}>{src ? <img className="size-full object-cover" src={src} alt={label}/> : '👤'}</span>;
}

function Panel({ title, icon = 'person', action, children, className = '' }) {
  return <section className={`${cardClass} ${className}`}><div className="mb-4 flex items-center justify-between gap-2"><h3 className="flex items-center gap-2 text-[14px] font-bold"><AppIcon name={icon} size={17}/>{title}</h3>{action}</div>{children}</section>;
}

function AssignTaskModal({ project, staff, taskTypes, onClose, onAssign }) {
  const [employee, setEmployee] = useState('');
  const [task, setTask] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState(project.deliveryDate || '');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const member = staff.find(item => String(item.staff_id) === employee);
  const field = 'mt-2 h-[42px] w-full rounded-[8px] border border-[#D6D2CA] bg-[#EDEBE6] px-3 text-[13px] text-[#27272A] outline-[#3B3A63]';
  const label = 'block text-[13px] font-bold text-[#2D2C38]';

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');
    try {
      await onAssign({
        project_id: project.dbId,
        staff_id: Number(employee),
        task_type_id: Number(task),
        priority,
        deadline: dueDate,
        description: description.trim()
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 px-3 py-5"
      onMouseDown={(event) => { if (!saving && event.target === event.currentTarget) onClose(); }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="assign-task-title"
        className="flex max-h-[calc(100vh-24px)] w-full max-w-[401px] flex-col overflow-hidden rounded-[4px] bg-[#FAF7F1] font-['Inter',Arial,sans-serif] shadow-2xl"
      >
        <div className="flex h-[53px] shrink-0 items-center justify-between border-b-2 border-[#2696E8] bg-[#E2DFEC] px-5">
          <h2 id="assign-task-title" className="text-[17px] font-bold text-[#353457]">Assign Task</h2>
          <button type="button" disabled={saving} onClick={onClose} aria-label="Close Assign Task" className="cursor-pointer p-1 text-[21px] text-[#57536A]">×</button>
        </div>
        <form onSubmit={submit} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-[33px] pb-[22px] pt-[20px]">
          <div className="space-y-[16px]">
            <label className={label}>
              Staff Member
              <div className="relative mt-3 flex h-[54px] items-center gap-3 rounded-[8px] border border-[#D6D2CA] bg-[#EDEBE6] px-3">
                <Avatar label={member?.user_name} size="size-[45px]" />
                <div className="pointer-events-none min-w-0 flex-1">
                  <p className="truncate text-[13px] font-bold text-[#1E1D2E]">{member?.user_name || 'Select staff member'}</p>
                  <p className="text-[11px] font-normal text-[#6B6875]">{member?.job_role}</p>
                </div>
                <span aria-hidden="true" className="pointer-events-none text-[#6B6875]">⌄</span>
                <select
                  aria-label="Staff Member"
                  required
                  value={employee}
                  onChange={(event) => setEmployee(event.target.value)}
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                >
                  <option value="">Select staff member</option>{staff.map(item => <option key={item.staff_id} value={item.staff_id}>{item.user_name} — {item.job_role}</option>)}
                </select>
              </div>
            </label>
            <label className={label}>
              Task
              <select required value={task} onChange={(event) => setTask(event.target.value)} className={field}>
                <option value="">Select task type</option>{taskTypes.map(item => <option key={item.task_type_id} value={item.task_type_id}>{item.type_name}</option>)}
              </select>
            </label>
            <label className={label}>
              Project / Client
              <input readOnly value={`${project.name} (${project.id})`} className={field}/>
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
              <span className={label}>Related Files (Optional)</span>
              <p className="mt-3 rounded-[8px] border border-dashed border-[#D6D2CA] p-3 text-center text-[11px] text-[#6B6875]">File storage is not connected.</p>
            </div>
            {error && <p role="alert" className="text-[12px] text-red-600">{error}</p>}
          </div>
          <div className="mt-12 flex justify-end gap-6">
            <button type="button" disabled={saving} onClick={onClose} className="h-[30px] min-w-[100px] cursor-pointer rounded-[8px] bg-[#DFD9E3] px-4 text-[12px] font-bold text-[#3B3A63]">Cancel</button>
            <button disabled={saving || !employee || !task} type="submit" className="h-[30px] min-w-[100px] cursor-pointer rounded-[8px] bg-[#3B3A63] px-3 text-[12px] font-bold text-white">{saving ? 'Assigning...' : project.id === 'DRAFT' ? 'Add Task' : 'Assign Task'}</button>
          </div>
        </form>
      </section>
    </div>
  );
}

function TeamPanel({ project, tasks, staff, taskTypes, disabled, onTaskAssigned, notify, isNew, onRemove, readOnly = false }) {
  const [open, setOpen] = useState(false);
  const members = [...new Map(tasks.flatMap(task => task.assigned_staff || []).map(member => [member.staff_id, member])).values()];
  return <>
    <Panel title="Assigned Team" action={!readOnly && <button disabled={disabled || !staff.length || !taskTypes.length} onClick={() => setOpen(true)} className="cursor-pointer rounded-sm bg-[#DFD9E3] px-2 py-1 text-[9px] disabled:opacity-50">+ Add Team Member</button>}>
      <div className="space-y-3">{members.map(member => <div key={member.staff_id} className="flex items-center gap-3"><Avatar label={member.staff_name}/><div className="min-w-0 flex-1"><p className="text-[12px] font-semibold">{member.staff_name}</p><p className="text-[10px] text-[#525464]">{member.job_role}</p></div><span className="rounded-sm bg-[#DFD9E3] px-2 py-1 text-[9px]">{member.job_role}</span></div>)}</div>
      {!members.length && <p className="text-[11px]">No staff assigned.</p>}
      {!disabled && (!staff.length || !taskTypes.length) && <p className="mt-2 text-[10px]">Active staff and task types are required.</p>}
      <div className="mt-3 space-y-2">{tasks.map(task => <div key={task.task_id} className="rounded border border-[#D9D9D9] p-2 text-[11px]"><b>{task.title}</b><p>{task.status} · {task.priority || 'Medium'}</p><p>{(task.assigned_staff || []).map(member => member.staff_name).join(', ')}</p>{isNew && <><p>Due: {task.deadline}</p>{task.description && <p className="whitespace-pre-wrap">{task.description}</p>}<button type="button" disabled={disabled} onClick={() => onRemove(task.task_id)} className="mt-2 text-red-600 underline disabled:opacity-50">Remove</button></>}</div>)}</div>
    </Panel>
    {!readOnly && open && <AssignTaskModal project={project} staff={staff} taskTypes={taskTypes} onClose={() => setOpen(false)} onAssign={async assignment => { await onTaskAssigned(assignment); setOpen(false); notify(isNew ? 'Task added to project draft.' : 'Task assigned successfully.'); }}/>} 
  </>;
}

function NotesPanel({ project, disabled, onSave, readOnly = false }) {
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  async function submit(e) {
    e.preventDefault();
    if (readOnly || !message.trim() || saving) return;
    setSaving(true);
    setError('');
    try {
      await onSave(message.trim());
      setMessage('');
      setEditing(false);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <Panel title="Project Notes" icon="note" action={!readOnly && <button disabled={disabled || saving} onClick={() => setEditing(!editing)} className="rounded-sm bg-[#DFD9E3] px-2 py-1 text-[10px] disabled:opacity-50">+ Add Note</button>}>
    {!readOnly && editing && <form onSubmit={submit} className="mb-4 space-y-2"><textarea required aria-label="New note" value={message} onChange={e => setMessage(e.target.value)} className="min-h-20 w-full rounded-md border border-[#aaa5b6] p-2 text-[12px]"/><button disabled={saving} className={primaryButton}>{saving ? 'Saving...' : 'Save Note'}</button></form>}
    {error && <p role="alert" className="text-[11px] text-red-600">{error}</p>}
    <p className="whitespace-pre-wrap text-[11px]">{project.notes || 'No project notes.'}</p>
  </Panel>;
}

function WorkflowPanel({ workflow, onVerify, onViewClient, disabled }) {
  const [status, setStatus] = useState('Completed');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const stages = workflow?.stages || [];
  const next = stages.find(stage => stage.controlled_by === 'Manager' && stage.status === 'Awaiting Verification');
  const skippable = ['Album', 'Enlargement', 'Video'].includes(next?.stage);
  useEffect(() => { setStatus('Completed'); setNotes(''); setError(''); }, [next?.stage]);
  async function submit(e) {
    e.preventDefault();
    if (!next || saving) return;
    setSaving(true);
    setError('');
    try { await onVerify({ stage: next.stage, status, notes: notes.trim() }); }
    catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }
  return <Panel title="Project Workflow Status" className="h-full"><div className="space-y-2">{stages.map(step => {
    const done = ['Completed', 'Not Applicable'].includes(step.status);
    const current = step.stage === workflow.current_stage || step.status === 'Awaiting Verification';
    return <div key={step.stage} className="flex items-center justify-between gap-2 text-[11px]"><span className="flex items-center gap-2"><span className={`size-2 rounded-full ${done ? 'bg-[#69B76B]' : current ? 'bg-[#242590]' : 'bg-[#8B8996]'}`}/>{step.stage}</span><span className={`rounded-sm px-2 py-0.5 text-[9px] ${done ? 'bg-[#DDF5DB] text-[#45874B]' : current ? 'bg-[#C7C4E1] text-[#242590]' : 'bg-[#E5E5E5] text-[#777]'}`}>{step.status}</span></div>;
  })}</div>
  {!stages.length && <p className="text-[11px]">Create the project to start its workflow.</p>}
  {next && !disabled && <form onSubmit={submit} className="mt-4 space-y-2 text-[11px]"><label className="block font-bold">Verify {next.stage}<select value={status} onChange={e => setStatus(e.target.value)} className="mt-1 block w-full rounded border p-2"><option>Completed</option>{skippable && <option>Not Applicable</option>}</select></label><textarea required={status === 'Not Applicable'} placeholder="Verification notes / reason" value={notes} onChange={e => setNotes(e.target.value)} className="w-full rounded border p-2"/>{error && <p role="alert" className="text-red-600">{error}</p>}<button disabled={saving} className={primaryButton}>{saving ? 'Verifying...' : 'Update Status ›'}</button></form>}
  <div className="mt-5 flex flex-wrap justify-end gap-2"><button className={secondaryButton} onClick={onViewClient}>View Client</button></div></Panel>;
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

function ActionsPanel({ notify, onInternalNote }) {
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
            onClick={() => entry.kind === 'note' ? onInternalNote() : notify(`${entry.title} is not connected.`)}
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
    <div className="min-w-0 flex-1 text-[11px]"><div className="flex items-center justify-between gap-2"><span>Project ID - {project.id}</span><span className="rounded bg-[#C7C4E1] px-2 py-1 text-[9px]">{project.status}</span></div><h2 className="my-1 text-[17px] font-bold">{project.name}</h2><div className="my-2 flex flex-wrap gap-x-4 gap-y-1"><span>{project.event}</span><span>{project.date}</span><span>{project.location}</span></div><div className="my-2 flex items-center justify-between rounded border border-[#3B3A63] px-2 py-1"><span><b>▣ {project.package || '—'}</b><span className="block text-[9px]">Selected client package</span></span><button onClick={onViewClient} className="rounded-sm border border-[#3B3A63] px-2 py-1 text-[9px]">View Client ›</button></div><div className="flex items-center gap-3"><span className="whitespace-nowrap font-bold">Overall Progress</span><div className="h-1 flex-1 bg-[#D9D9D9]"><div className="h-full bg-[#69BA51]" style={{ width: `${project.progress}%` }}/></div><span>{project.progress}%</span></div><p className="mt-1 text-[8px] text-[#777185]">{project.createdAt ? `Created ${project.createdAt.slice(0, 10)}` : 'New project'}</p></div>
  </div>;
}

function DeliveryCard({ project }) {
  return <div className={`${cardClass} flex min-h-[177px] flex-col justify-center divide-y divide-[#E6DADA] border-[#B86666] px-6`}><div className="flex items-center gap-5 py-3"><span className="text-3xl text-[#C72727]">▣</span><div><p className="text-[11px]">Delivery Date</p><p className="text-[14px] font-medium">{project.deliveryDate || 'Not set'}</p></div></div><div className="flex items-center gap-5 py-3"><span className="text-3xl text-[#C72727]">▤</span><div><p className="text-[11px]">Days Remaining</p><p className="text-[22px] text-[#C72727]">{project.deliveryDate ? `${Math.ceil((new Date(`${project.deliveryDate}T23:59:59+05:30`).getTime() - Date.now()) / 86400000)} Days` : '—'}</p></div></div></div>;
}

export default function ProjectDetails({ review = false, readOnly = false }) {
  const { projectId } = useParams();
  const [query] = useSearchParams();
  const navigate = useNavigate();
  const basePath = readOnly ? '/owner' : '/manager';
  const { notify } = useOutletContext();
  const { clients, clientsLoading, clientsError, refresh } = useProjectStore();
  const isNew = projectId === undefined;
  const client = clients.find(c => c.id === query.get('client'));
  const [record, setRecord] = useState(null);
  const [workflow, setWorkflow] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [draftTasks, setDraftTasks] = useState([]);
  const nextDraftId = useRef(0);
  const [staff, setStaff] = useState([]);
  const [taskTypes, setTaskTypes] = useState([]);
  const [loading, setLoading] = useState(!isNew);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [revision, setRevision] = useState(0);
  const [form, setForm] = useState({ name: '', date: '', deadline: '', notes: '' });
  useEffect(() => {
    if (!isNew || !client) return;
    setForm({ name: client.name, date: client.functionDate, deadline: '', notes: '' });
    setDraftTasks([]);
  }, [isNew, client?.id]);
  useEffect(() => {
    if (isNew) return;
    let ignore = false;
    setLoading(true);
    setError('');
    setRecord(null);
    Promise.all([getProject(projectId), getProjectWorkflow(projectId), getProjectTasks(projectId)])
      .then(([row, flow, assigned]) => {
        if (ignore) return;
        setRecord(mapProject(row));
        setWorkflow(flow);
        setTasks(assigned);
      })
      .catch(err => { if (!ignore) setError(err.message); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, [projectId, isNew, revision]);
  useEffect(() => {
    let ignore = false;
    if (readOnly) return;
    Promise.all([getStaff(), getTaskTypes()])
      .then(([members, types]) => { if (!ignore) { setStaff(members); setTaskTypes(types); } })
      .catch(err => { if (!ignore) notify(err.message); });
    return () => { ignore = true; };
  }, [isNew, readOnly]);

  if (readOnly && isNew) return <p className="py-20 text-center">Select an existing project.</p>;
  if ((isNew && clientsLoading) || (!isNew && loading)) return <p className="py-20 text-center">Loading project information...</p>;
  if (isNew && (clientsError || !client)) return <div role="alert" className="py-20 text-center"><p>{clientsError || 'Select an existing client first.'}</p><button className={primaryButton} onClick={() => navigate('/manager/projects/new')}>Select Client</button></div>;
  if (!isNew && (!record || record.id !== projectId)) return <div role="alert" className="py-20 text-center"><p>{error || 'Project not found.'}</p><button className={primaryButton} onClick={() => setRevision(n => n + 1)}>Retry</button><button className={secondaryButton} onClick={() => navigate(`${basePath}/projects`)}>Back to Project</button></div>;

  const stages = workflow?.stages || [];
  const progress = stages.length ? Math.round(stages.filter(stage => ['Completed', 'Not Applicable'].includes(stage.status)).length * 100 / stages.length) : 0;
  const project = isNew ? { id: 'DRAFT', clientId: client.id, name: form.name || client.name, date: form.date, event: client.eventType, location: client.venue, package: client.packageName, packagePrice: client.packagePrice, deliveryDate: form.deadline, notes: form.notes, progress: 0, status: 'Draft' } : { ...record, progress };
  const linkedClient = isNew ? client : clients.find(c => c.id === project.clientId) || { id: project.clientId, name: record.clientName, phone: record.phone, email: record.email, address: '' };
  const viewClient = () => navigate(`${basePath}/clients/${project.clientId}`);
  const completed = project.status === 'Done & Dusted';
  const reload = () => { refresh(); setRevision(n => n + 1); };

  async function addDraftTask(data) {
    const member = staff.find(item => Number(item.staff_id) === data.staff_id);
    const type = taskTypes.find(item => Number(item.task_type_id) === data.task_type_id);
    if (!member || !type) throw new Error('Select a valid staff member and task type.');
    if (!data.deadline) throw new Error('Task deadline is required.');
    const draftId = `draft-${++nextDraftId.current}`;
    setDraftTasks(previous => [...previous, {
      task_id: draftId,
      staff_id: data.staff_id,
      task_type_id: data.task_type_id,
      title: type.type_name,
      description: data.description,
      priority: data.priority,
      deadline: data.deadline,
      status: 'Pending save',
      assigned_staff: [{
        staff_id: member.staff_id,
        staff_name: member.user_name,
        job_role: member.job_role
      }]
    }]);
  }

  async function saveNew(e) {
    e.preventDefault();
    if (readOnly || saving) return;
    setSaving(true);
    setError('');
    try {
      const response = await createProject({
        client_id: Number(client.id),
        project_name: form.name.trim(),
        event_date: form.date,
        deadline: form.deadline || null,
        notes: form.notes.trim() || null,
        assignments: draftTasks.map(({ staff_id, task_type_id, priority, deadline, description }) => ({ staff_id, task_type_id, priority, deadline, description }))
      });
      refresh();
      navigate(`/manager/projects/${response.project.project_code}`, { replace: true });
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  async function saveNote(message) {
    if (readOnly) return;
    const latest = await getProject(project.id);
    const stamp = new Date().toLocaleString();
    await updateProject(project.id, { notes: [latest.notes, `${stamp} — ${message}`].filter(Boolean).join('\n\n') });
    reload();
  }

  async function verify(data) {
    if (readOnly) return;
    await verifyProjectStage(project.id, data);
    reload();
    notify(`${data.stage} verified successfully.`);
  }

  async function finish() {
    if (readOnly || saving) return;
    const next = stages.find(stage => stage.stage === 'Done & Dusted');
    if (next?.status !== 'Awaiting Verification') { notify('Verify all preceding stages first.'); return; }
    if (!window.confirm('Confirm all deliverables have been handed over to the client?')) return;
    setSaving(true);
    setError('');
    try {
      await verifyProjectStage(project.id, { stage: 'Done & Dusted', status: 'Completed', notes: 'Final delivery confirmed by Manager.' });
      refresh();
      navigate(`${basePath}/projects`);
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  }

  return <div className="space-y-5">
    {error && <p role="alert" className="rounded border border-red-400 p-3 text-red-600">{error}</p>}
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]"><SummaryCard project={project} client={linkedClient} onViewClient={viewClient}/><DeliveryCard project={project}/></div>
    {isNew && !review && <form id="new-project-form" onSubmit={saveNew} className={cardClass}><h3 className="mb-3 text-[14px] font-bold">New Project Information</h3><div className="grid gap-3 sm:grid-cols-2">{[['name','Project Name'],['date','Event Date'],['deadline','Delivery Deadline']].map(([key,label]) => <label key={key} className="text-[11px]">{label}<input required={key !== 'deadline'} type={key === 'name' ? 'text' : 'date'} value={form[key]} onChange={e => setForm(previous => ({ ...previous, [key]: e.target.value }))} className="mt-1 block w-full rounded-md border border-[#aaa5b6] p-2 text-[13px]"/></label>)}<label className="text-[11px]">Project Notes<textarea value={form.notes} onChange={e => setForm(previous => ({ ...previous, notes: e.target.value }))} className="mt-1 block w-full rounded-md border border-[#aaa5b6] p-2 text-[13px]"/></label></div></form>}
    <div className="grid gap-4 lg:grid-cols-3">
      <Panel title="Client Information" action={<button onClick={viewClient} className="rounded-sm border border-[#aaa5b6] px-2 py-1 text-[9px]">View Client +</button>}><dl className="grid grid-cols-[110px_1fr] gap-y-3 text-[11px]"><dt>Client ID</dt><dd className="font-semibold">{linkedClient.id}</dd><dt>Couple Name</dt><dd className="font-semibold">{linkedClient.name}</dd><dt>Contact Number</dt><dd>{linkedClient.phone || '—'}</dd><dt>Email</dt><dd className="break-all">{linkedClient.email || '—'}</dd><dt>Address</dt><dd>{linkedClient.address || '—'}</dd></dl></Panel>
      <Panel title={review ? 'Package & Deliverables' : 'Package Details'} action={<button onClick={viewClient} className="rounded-sm border border-[#aaa5b6] px-2 py-1 text-[9px]">View Client ›</button>}><h4 className="text-[12px] font-semibold">{project.package || 'No selected package'}</h4><p className="my-3 text-[11px]">{project.packagePrice == null ? 'Package price not recorded' : `LKR ${Number(project.packagePrice).toLocaleString('en-LK', { minimumFractionDigits: 2 })}`}</p><p className="text-[10px]">Individual package inclusions are not connected here.</p></Panel>
      <TeamPanel readOnly={readOnly} key={project.id} project={project} tasks={isNew ? draftTasks : tasks} staff={staff} taskTypes={taskTypes} disabled={readOnly || saving || completed || project.status === 'Ready to Deliver'} notify={notify} isNew={isNew} onRemove={id => setDraftTasks(previous => previous.filter(task => task.task_id !== id))} onTaskAssigned={async data => { if (readOnly) return; if (isNew) await addDraftTask(data); else { await assignTask(data); reload(); } }}/>
      <WorkflowPanel key={project.id} workflow={isNew ? null : workflow} onVerify={verify} onViewClient={viewClient} disabled={readOnly || isNew || completed}/>
      {!readOnly && <ActionsPanel notify={notify} onInternalNote={() => document.getElementById('project-notes-panel')?.scrollIntoView({ behavior: 'smooth' })}/>}
      <div id="project-notes-panel"><NotesPanel readOnly={readOnly} key={project.id} project={project} disabled={readOnly || isNew || completed} onSave={saveNote}/></div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-3 pt-2"><button className={secondaryButton} onClick={() => navigate(isNew ? '/manager/projects/new' : `${basePath}/projects`)}>← Back</button><div className="flex flex-wrap gap-3">{!isNew && <button className={secondaryButton} onClick={reload}>Refresh</button>}{!readOnly && !review && !isNew && <button className={primaryButton} onClick={() => navigate(`/manager/projects/${project.id}/done`)}>Review Project</button>}{isNew && <button className={secondaryButton} disabled title="Draft storage is not connected">Save As Draft</button>}{isNew && <button type="submit" form="new-project-form" disabled={saving} className={primaryButton}>{saving ? 'Creating...' : 'Create Project'} <AppIcon name="arrow" size={18}/></button>}{!readOnly && review && !completed && <button className={primaryButton} disabled={saving || !stages.some(stage => stage.stage === 'Done & Dusted' && stage.status === 'Awaiting Verification')} onClick={finish}>Mark Completed <AppIcon name="check" size={17}/></button>}{!readOnly && review && <button className={secondaryButton} onClick={() => navigate(`/manager/projects/${project.id}`)}>Back to Project</button>}</div></div>
  </div>;
}
