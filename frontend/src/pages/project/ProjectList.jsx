import photoP001 from './assets/P001.png';
import photoP002 from './assets/P002.png';
import photoP003 from './assets/P003.png';
import photoP004 from './assets/P004.png';
import photoP005 from './assets/P005.png';
import team1 from './assets/team1.png';
import team2 from './assets/team2.png';
import team3 from './assets/team3.png';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { initialProjects, initialClients, statuses, workflow, fmtDate } from './projectData';
import './project.css';
const STORAGE_KEY = 'beyond-destiny-projects-demo-v1';
function loadProjects() { try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const data = raw ? JSON.parse(raw) : null;
    return Array.isArray(data) ? data : initialProjects;
}
catch {
    return initialProjects;
} }
function useProjects() {
    const [projects, setProjects] = useState(loadProjects);
    useEffect(() => { try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    }
    catch { } }, [projects]);
    return [projects, setProjects];
}
const projectPhotos = { P001: photoP001, P002: photoP002, P003: photoP003, P004: photoP004, P005: photoP005 };
const teamPhotos = [team1, team2, team3];
// Shared sidebar and header used by all Project Management screens.
const navigation = [
  { title: 'OVERVIEW', items: [['▦', 'Dashboard', '/manager']] },
  {
    title: 'MANAGEMENT',
    items: [
      ['♧', 'Clients', null],
      ['♧', 'Project', '/projects'],
      ['♧', 'Staff', null],
      ['▣', 'Task Board', null],
    ],
  },
  {
    title: 'WORKFLOW SETUP',
    items: [
      ['▣', 'Task Type', null],
      ['◉', 'Status', null],
      ['♧', 'Packages', null],
      ['▣', 'Categories', null],
      ['⊞', 'Add-ons', null],
    ],
  },
  { title: 'MONITORING', items: [['▤', 'Reports', null]] },
  {
    title: 'PROFILE',
    items: [
      ['♙', 'Profile', null],
      ['⚙', 'Setting', null],
      ['⇥', 'Logout', '/login'],
    ],
  },
];

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
      <path d="M10 21h4" />
    </svg>
  );
}

function AccountIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="9" r="3" />
      <path d="M6.5 18c1-4.5 10-4.5 11 0" />
    </svg>
  );
}

function Shell({ title, subtitle, children }) {
  return (
    <div className="bd-app">
      <aside className="bd-sidebar">
        <div className="bd-brand">
          <span>BEYOND<br />DESTINY</span>
        </div>

        <nav className="bd-sidebar-links" aria-label="Project navigation">
          {navigation.map((group) => (
            <div className="bd-nav-group" key={group.title}>
              <div className="bd-sidebar-group">{group.title}</div>
              {group.items.map(([symbol, label, url]) => {
                const content = (
                  <>
                    <span className="bd-nav-icon">{symbol}</span>
                    <span>{label}</span>
                  </>
                );

                return url ? (
                  <Link
                    key={label}
                    className={`bd-nav ${label === 'Project' ? 'bd-nav-selected' : ''}`}
                    to={url}
                  >
                    {content}
                  </Link>
                ) : (
                  <span key={label} className="bd-nav bd-disabled">
                    {content}
                  </span>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      <div className="bd-main">
        <header className="bd-header">
          <div>
            <h1>{title}</h1>
            <p>{subtitle}</p>
          </div>
          <div className="bd-account">
            <span className="bd-header-icon" aria-label="Notifications">
              <BellIcon />
            </span>
            <span className="bd-header-icon" aria-label="Account">
              <AccountIcon />
            </span>
          </div>
        </header>
        <main className="bd-content">{children}</main>
      </div>

      <footer className="bd-global-footer">© 2026 Beyond Destiny (Pvt) Ltd</footer>
    </div>
  );
}

function Status({ value }) { return <span className={'bd-status ' + value.toLowerCase().replace(/\s+/g, '-')}>{value}</span>; }
function Progress({ value }) {
    return <div className="bd-progress-wrap">
    <div className="bd-progress">
    <span style={{ width: `${Math.min(100, Math.max(0, Number(value) || 0))}%` }}/>
    </div>
    <small>{value}%</small>
    </div>;
}
function ActionButton({ children, ...props }) { return <button className="bd-button" {...props}>{children}</button>; }
export default function ProjectList() {
    const [projects] = useProjects();
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('All');
    const [page, setPage] = useState(1);
    const navigate = useNavigate();
    const filtered = useMemo(() => projects.filter(p => (filter === 'All' || p.status === filter) && [p.id, p.name, p.clientId, p.event, p.location].join(' ').toLowerCase().includes(query.toLowerCase())), [projects, query, filter]);
    const pages = Math.max(1, Math.ceil(filtered.length / 5));
    const items = filtered.slice((Math.min(page, pages) - 1) * 5, Math.min(page, pages) * 5);
    return <Shell title="Projects" subtitle="Manage clients projects, track progress">
    <div className="bd-top-actions">
    <div className="bd-search">
    <span className="bd-magnifier">⌕</span> <input aria-label="Search projects" placeholder="Search Bar" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }}/>
    </div>
    <select aria-label="Filter project status" value={filter} onChange={e => { setFilter(e.target.value); setPage(1); }}>
    <option>All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select>
    <ActionButton onClick={() => navigate('/projects/new')}>+ New Project</ActionButton>
    </div>
    <div className="bd-table-card">
    <div className="bd-table-scroll">
    <table className="bd-table">
    <thead>
    <tr>
    <th>Project</th>
    <th>Client</th>
    <th>Event Details</th>
    <th>Progress</th>
    <th>Assigned Team</th>
    <th>Status</th>
    <th>Actions</th>
    </tr>
    </thead>
    <tbody>{items.map(p => <tr key={p.id}>
        <td>
        <div className="bd-project-cell">
        <div className="bd-project-thumb">{projectPhotos[p.id] ? <img src={projectPhotos[p.id]} alt={`${p.name} wedding`}/> : <span>✦</span>}</div>
        <div>
        <span className="bd-id">Project ID – {p.id}</span>
        <strong>{p.name}</strong>
        <div className="bd-tags">{p.services.map(s => <span key={s}>{s}</span>)}</div>
        </div>
        </div>
        </td>
        <td>
        <span className="bd-id">Client ID – {p.clientId.replace('C', '')}</span>
        <Link className="bd-mini-link" to={`/projects/${p.id}`}>View Client →</Link>
        </td>
        <td>
        <strong className="bd-light-strong">{p.event}</strong>
        <div>{fmtDate(p.date)}</div>
        <div className="bd-muted">{p.location}</div>
        </td>
        <td>
        <Progress value={p.progress}/>
        </td>
        <td>
        <div className="bd-team">{[0, 1, 2].map(i => <span title={p.team[i] || `Team member ${i + 1}`} key={i} style={{ zIndex: 3 - i }}>
            <img src={teamPhotos[i]} alt=""/>
            </span>)}<span>+2</span>
        </div>
        </td>
        <td>
        <Status value={p.status}/>
        </td>
        <td>
        <Link className="bd-action" to={`/projects/${p.id}`} title="View project details" aria-label={`View ${p.id}`}>⋮</Link>
        </td>
        </tr>)}</tbody>
    </table>{items.length === 0 && <p className="bd-empty">No projects match your search.</p>}</div>
    <div className="bd-pager">
    <span>Showing {filtered.length ? ((Math.min(page, pages) - 1) * 5 + 1) : 0}–{Math.min(Math.min(page, pages) * 5, filtered.length)} of {filtered.length} projects</span>
    <div>
    <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}>‹</button>{Array.from({ length: pages }, (_, i) => <button key={i} className={page === i + 1 ? 'active' : ''} onClick={() => setPage(i + 1)}>{i + 1}</button>)}<button disabled={page >= pages} onClick={() => setPage(p => p + 1)}>›</button>
    </div>
    </div>
    </div>
    </Shell>;
}
export function NewProject() {
    const [projects, setProjects] = useProjects();
    const [search, setSearch] = useState('');
    const [selected, setSelected] = useState(null);
    const [form, setForm] = useState({ event: 'Wedding', date: '', location: '', package: 'Basic Package', services: ['Photography', 'Videography'] });
    const navigate = useNavigate();
    const clients = initialClients.filter(c => [c.id, c.name, c.email].join(' ').toLowerCase().includes(search.toLowerCase()));
    function create(e) { e.preventDefault(); if (!selected)
        return; const id = 'P' + String(Math.max(0, ...projects.map(p => Number(p.id.replace('P', '')) || 0)) + 1).padStart(3, '0'); const p = { id, clientId: selected.id, name: selected.name, email: selected.email, phone: selected.phone, event: form.event, date: form.date, location: form.location, progress: 0, status: 'Pending', services: form.services, package: form.package, team: [], notes: [] }; setProjects(old => [...old, p]); navigate(`/projects/${id}`); }
    return <Shell title="New Project" subtitle="Set up a new project for an existing client">
    <div className="bd-panel">
    <div className="bd-panel-heading">
    <h2>Select Client</h2>
    <p>Search for an existing client or create a new client if they are not in the system.</p>
    </div>
    <div className="bd-top-actions">
    <div className="bd-search">
    <span className="bd-magnifier">⌕</span> <input aria-label="Search clients" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search client name, ID or email"/>
    </div>
    </div>
    <div className="bd-table-scroll">
    <table className="bd-table">
    <thead>
    <tr>
    <th>Client ID</th>
    <th>Client Name</th>
    <th>Contact</th>
    <th>Package Type</th>
    <th>Action</th>
    </tr>
    </thead>
    <tbody>{clients.map(c => <tr key={c.id}>
        <td>{c.id}</td>
        <td>
        <strong>{c.name}</strong>
        </td>
        <td>{c.email}<div className="bd-muted">{c.phone}</div>
        </td>
        <td>{c.package}</td>
        <td>
        <button className={'bd-outline ' + (selected?.id === c.id ? 'bd-chosen' : '')} onClick={() => setSelected(c)}>{selected?.id === c.id ? 'Selected ✓' : 'Select'}</button>
        </td>
        </tr>)}</tbody>
    </table>{!clients.length && <p className="bd-empty">No matching clients. Ask your team how new clients should be created.</p>}</div>{selected && <form className="bd-project-form" onSubmit={create}>
        <h3>Project details for {selected.name}</h3>
        <div className="bd-form-grid">
        <label>Event Type<input required value={form.event} onChange={e => setForm({ ...form, event: e.target.value })}/>
        </label>
        <label>Event Date<input type="date" required value={form.date} onChange={e => setForm({ ...form, date: e.target.value })}/>
        </label>
        <label>Location<input required value={form.location} onChange={e => setForm({ ...form, location: e.target.value })}/>
        </label>
        <label>Package<select value={form.package} onChange={e => setForm({ ...form, package: e.target.value })}>
        <option>Basic Package</option>
        <option>Standard Package</option>
        <option>Luxury Package</option>
        </select>
        </label>
        </div>
        <div className="bd-form-buttons">
        <button type="button" className="bd-outline" onClick={() => navigate('/projects')}>Cancel</button>
        <ActionButton type="submit">Create Project</ActionButton>
        </div>
        </form>}<div className="bd-form-buttons">
    <button className="bd-outline" onClick={() => navigate('/projects')}>← Back to Projects</button>
    </div>
    </div>
    </Shell>;
}
export function ProjectDetails() {
    const { id } = useParams();
    const [projects, setProjects] = useProjects();
    const [note, setNote] = useState('');
    const project = projects.find(p => p.id === id);
    const navigate = useNavigate();
    function patch(patchData) { setProjects(old => old.map(p => p.id === id ? { ...p, ...patchData } : p)); }
    if (!project)
        return <Shell title="Project not found" subtitle="The requested project is not available">
        <div className="bd-panel">
        <Link to="/projects">← Back to Projects</Link>
        </div>
        </Shell>;
    return <Shell title="Project Details" subtitle="Manage client projects and track progress">
    <div className="bd-detail-top">
    <Link to="/projects" className="bd-back">← All Projects</Link>
    <Status value={project.status}/>
    </div>
    <div className="bd-panel">
    <div className="bd-detail-heading">
    <div>
    <span className="bd-id">Project ID – {project.id}</span>
    <h2>{project.name}</h2>
    <p>{project.event} · {fmtDate(project.date)} · {project.location}</p>
    <div className="bd-tags">{project.services.map(s => <span key={s}>{s}</span>)}<span>{project.package}</span>
    </div>
    </div>
    <div className="bd-overall">
    <span>Overall Progress</span>
    <strong>{project.progress}%</strong>
    <Progress value={project.progress}/>
    </div>
    </div>
    </div>
    <div className="bd-detail-grid">
    <section className="bd-panel">
    <h3>Client Information</h3>
    <dl className="bd-facts">
    <dt>Client ID</dt>
    <dd>{project.clientId}</dd>
    <dt>Couple Name</dt>
    <dd>{project.name}</dd>
    <dt>Contact Number</dt>
    <dd>{project.phone}</dd>
    <dt>Email</dt>
    <dd>{project.email}</dd>
    <dt>Location</dt>
    <dd>{project.location}</dd>
    </dl>
    </section>
    <section className="bd-panel">
    <h3>Assigned Team</h3>{project.team.length ? project.team.map((member, i) => <div className="bd-person" key={member}>
        <span className="bd-avatar">{member[0]}</span>
        <div>
        <strong>{member}</strong>
        <p>{['Album Designer', 'Retoucher', 'Editor'][i % 3]}</p>
        </div>
        </div>) : <p className="bd-muted">No team members assigned yet.</p>}</section>
    <section className="bd-panel">
    <h3>Package & Deliverables</h3>
    <p>{project.package}</p>
    <ul className="bd-checks">{['Main event coverage', 'Edited high-resolution photos', 'Highlight video / album as applicable', 'Final delivery files'].map(s => <li key={s}>✓ {s}</li>)}</ul>
    </section>
    <section className="bd-panel">
    <h3>Quick Actions</h3>
    <div className="bd-action-list">
    <button onClick={() => alert('Client change requests require backend integration.')}>＋ Add Client Change Request</button>
    <button onClick={() => alert('File uploads require backend integration.')}>⇧ Upload Excel Sheet</button>
    <button onClick={() => document.getElementById('bd-note-input')?.focus()}>✎ Add Internal Note</button>
    <button onClick={() => alert('PDF uploads require backend integration.')}>⇧ Upload PDF</button>
    </div>
    </section>
    </div>
    <section className="bd-panel">
    <div className="bd-panel-row">
    <h3>Project Workflow Status</h3>
    <label className="bd-inline-label">Overall status <select value={project.status} onChange={e => patch({ status: e.target.value })}>{statuses.map(s => <option key={s}>{s}</option>)}</select>
    </label>
    </div>
    <div className="bd-workflow">{workflow.map((step, i) => <div className="bd-workflow-step" key={step}>
        <span className={i < Math.round(project.progress / 100 * workflow.length) ? 'done' : ''}>{i + 1}</span>
        <small>{step}</small>
        </div>)}</div>
    <div className="bd-slider-row">
    <label htmlFor="bd-progress-range">Update Progress</label>
    <input id="bd-progress-range" type="range" min="0" max="100" value={project.progress} onChange={e => patch({ progress: Number(e.target.value) })}/>
    <strong>{project.progress}%</strong>
    </div>
    </section>
    <section className="bd-panel">
    <h3>Project Notes</h3>{(project.notes || []).map((n, i) => <div className="bd-note" key={i}>
        <strong>{n.author}</strong>
        <small>{n.date}</small>
        <p>{n.content}</p>
        </div>)}<form onSubmit={e => { e.preventDefault(); if (!note.trim())
        return; patch({ notes: [...(project.notes || []), { author: 'Project Team', date: new Date().toLocaleString(), content: note.trim() }] }); setNote(''); }}>
    <textarea id="bd-note-input" placeholder="Add a private project note" value={note} onChange={e => setNote(e.target.value)} rows="3"/>
    <div className="bd-form-buttons">
    <ActionButton type="submit">+ Add Note</ActionButton>
    </div>
    </form>
    </section>
    <div className="bd-form-buttons">
    <button className="bd-outline" onClick={() => navigate('/projects')}>← Back to Projects</button>
    </div>
    </Shell>;
}
