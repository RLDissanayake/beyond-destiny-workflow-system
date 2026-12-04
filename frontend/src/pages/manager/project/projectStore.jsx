import { createContext, useContext, useEffect, useState } from 'react';
import { initialClients, initialNotes, initialProjects } from './projectData';

const ProjectContext = createContext(null);
const KEY = 'beyond-destiny-project-module-v2';

function readInitial() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Array.isArray(saved.projects) && Array.isArray(saved.clients)) return saved;
  } catch { /* Use demo records if local storage is unavailable. */ }
  return { projects: initialProjects, clients: initialClients, notes: {} };
}

export function ProjectProvider({ children }) {
  const [state, setState] = useState(readInitial);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch { /* Preview still works when storage is disabled. */ }
  }, [state]);

  function updateProject(id, changes) {
    setState((previous) => ({
      ...previous,
      projects: previous.projects.map((project) =>
        project.id === id ? { ...project, ...changes } : project
      ),
    }));
  }

  function addClient(data) {
    const id = String(Math.max(0, ...state.clients.map((client) => Number(client.id) || 0)) + 1).padStart(3, '0');
    setState((previous) => ({ ...previous, clients: [...previous.clients, { id, ...data }] }));
    return id;
  }

  function addProject(data) {
    const id = `P${String(Math.max(0, ...state.projects.map((project) => Number(project.id.replace('P', '')) || 0)) + 1).padStart(3, '0')}`;
    setState((previous) => ({ ...previous, projects: [...previous.projects, { id, ...data }] }));
    return id;
  }

  function addNote(projectId, message) {
    const note = { author: 'Manager', time: new Date().toLocaleString(), message, avatar: '' };
    setState((previous) => ({
      ...previous,
      notes: { ...previous.notes, [projectId]: [note, ...(previous.notes[projectId] || initialNotes)] },
    }));
  }

  const value = { ...state, updateProject, addClient, addProject, addNote, initialNotes };
  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjectStore() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('Project screens must be inside ProjectProvider');
  return context;
}
