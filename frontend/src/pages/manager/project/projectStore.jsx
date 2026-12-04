import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { getProjectClients, getProjects, getTasks, mapProject } from '../../../services/projectService';

const ProjectContext = createContext(null);

export function ProjectProvider({ children }) {
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [clientsLoading, setClientsLoading] = useState(true);
  const [projectsLoading, setProjectsLoading] = useState(true);
  const [clientsError, setClientsError] = useState('');
  const [projectsError, setProjectsError] = useState('');
  const [teamError, setTeamError] = useState('');
  const [revision, setRevision] = useState(0);
  const refresh = useCallback(() => setRevision(n => n + 1), []);

  useEffect(() => {
    let ignore = false;
    setClientsLoading(true);
    setProjectsLoading(true);
    setClientsError('');
    setProjectsError('');
    setTeamError('');
    getProjectClients()
      .then(rows => { if (!ignore) setClients(rows); })
      .catch(error => { if (!ignore) { setClients([]); setClientsError(error.message); } })
      .finally(() => { if (!ignore) setClientsLoading(false); });
    getProjects()
      .then(rows => { if (!ignore) setProjects(rows.map(mapProject)); })
      .catch(error => { if (!ignore) { setProjects([]); setProjectsError(error.message); } })
      .finally(() => { if (!ignore) setProjectsLoading(false); });
    getTasks()
      .then(rows => { if (!ignore) setTasks(rows); })
      .catch(error => { if (!ignore) { setTasks([]); setTeamError(error.message); } });
    return () => { ignore = true; };
  }, [revision]);

  useEffect(() => {
    const onFocus = () => refresh();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refresh]);

  const projectRows = projects.map(project => ({
    ...project,
    assignedStaff: [...new Map(tasks.filter(task => Number(task.project_id) === Number(project.dbId)).flatMap(task => task.assigned_staff || []).map(member => [member.staff_id, member])).values()]
  }));

  const value = { clients, projects: projectRows, clientsLoading, clientsError, projectsLoading, projectsError, teamError, refresh };
  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}

export function useProjectStore() {
  const context = useContext(ProjectContext);
  if (!context) throw new Error('Project screens must be inside ProjectProvider');
  return context;
}
