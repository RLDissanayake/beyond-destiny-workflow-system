
const BASE_URL = (
  import.meta.env.VITE_API_URL ||
  'http://localhost:3000/api'
).replace(/\/$/, '');

async function request(path, options = {}) {
  const token = localStorage.getItem('token');

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token
        ? { Authorization: `Bearer ${token}` }
        : {}),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message ||
      `Request failed (${response.status}).`
    );
  }

  return data;
}

export async function getProjectClients() {
  const rows = await request('/clients');

  return rows.map(client => ({
    ...client,
    id: String(client.client_id),
    name: [
      client.groom_full_name,
      client.bride_full_name
    ].filter(Boolean).join(' & '),
    phone: client.primary_contact || '',
    email: client.email || '',
    eventType: client.event_type || '',
    functionDate:
      client.function_date?.slice(0, 10) || '',
    venue: client.location || '',
    session: client.session || '',
    packageId: client.package_id,
    packageName: client.selected_package || '—',
    packagePrice: client.package_price,
    additionalDetails: client.additional_details || ''
  }));
}

export function mapProject(row) {
  return {
    dbId: row.project_id,
    id: String(row.project_code),
    clientId: String(row.client_id),
    name: row.project_name,
    clientName: row.client_name,
    phone: row.primary_contact,
    email: row.email,
    event: row.event_type || '—',
    date: row.event_date?.slice(0, 10) || '',
    location: row.location || '—',
    deliveryDate: row.deadline?.slice(0, 10) || '',
    status: row.current_stage || 'Filtering',
    progress: Number(row.task_progress || 0),
    package: row.selected_package || '—',
    packagePrice: row.package_price,
    notes: row.notes || '',
    createdAt: row.created_at || '',
    photo: '',
    services: row.selected_package
      ? [row.selected_package]
      : []
  };
}

const projectPath = id =>
  `/projects/${encodeURIComponent(id)}`;

export const getProjects = () =>
  request('/projects');

export const getProject = id =>
  request(projectPath(id));

export const createProject = data =>
  request('/projects', {
    method: 'POST',
    body: JSON.stringify(data)
  });

export const updateProject = (id, data) =>
  request(projectPath(id), {
    method: 'PUT',
    body: JSON.stringify(data)
  });

export const getProjectWorkflow = id =>
  request(`${projectPath(id)}/workflow`);

export const getProjectTasks = id =>
  request(`${projectPath(id)}/tasks`);

export const verifyProjectStage = (id, data) =>
  request(`${projectPath(id)}/verify-stage`, {
    method: 'PATCH',
    body: JSON.stringify(data)
  });

export const getStaff = () =>
  request('/staff');

export const getTaskTypes = () =>
  request('/task-types');

export const getTasks = () =>
  request('/tasks');

export const assignTask = data =>
  request('/tasks', {
    method: 'POST',
    body: JSON.stringify(data)
  });
