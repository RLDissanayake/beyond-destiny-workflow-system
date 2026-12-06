const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000/api').replace(/\/$/, '')

async function request(path, options = {}) {
  const token = localStorage.getItem('token')
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.message || `Task request failed (${res.status}).`)
  return data
}

function dateOnly(value) {
  if (!value) return ''
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Colombo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(date)
  const part = type => parts.find(p => p.type === type)?.value
  return `${part('year')}-${part('month')}-${part('day')}`
}

export function mapTask(row) {
  const members = Array.isArray(row.assigned_staff) ? row.assigned_staff : []
  const status = ({ 'Not Started': 'not-started', 'In Progress': 'in-progress', Completed: 'completed', Blocked: 'blocked' })[row.status] || 'unknown'
  const type = row.task_type || row.title || 'Task'
  const stage = ({ filter: 'filtering', filtering: 'filtering', 'photo filtering': 'filtering', selector: 'selecting', selecting: 'selecting', selection: 'selecting', 'photo selection': 'selecting', editor: 'editing', editing: 'editing', 'photo editing': 'editing', retoucher: 'retouching', retouch: 'retouching', retouching: 'retouching', 'photo retouching': 'retouching' })[type.toLowerCase()] || ''
  return {
    ...row,
    id: String(row.task_id),
    projectId: String(row.project_code || row.project_id),
    projectName: row.project_name || 'Project',
    taskType: type,
    workflowStage: stage,
    assigneeId: members.length ? String(members[0].staff_id) : '',
    assigneeName: members.map(m => m.staff_name).filter(Boolean).join(', '),
    assignedStaff: members,
    clientPhoto: null,
    priority: row.priority || (row.is_urgent ? 'Urgent' : 'Medium'),
    dueDate: dateOnly(row.deadline),
    completedAt: dateOnly(row.completed_at),
    status,
    blockedReason: row.blocked_reason || '',
    progress: status === 'completed' ? 100 : null,
  }
}

export async function getAllTasks({ assigneeId = '' } = {}) {
  const rows = await request('/tasks')
  if (!Array.isArray(rows)) throw new Error('Unexpected task response.')
  return rows.filter(row => !assigneeId || (row.assigned_staff || []).some(member => String(member.staff_id) === String(assigneeId))).map(mapTask)
}

export async function getStaffList() {
  const rows = await request('/staff')
  if (!Array.isArray(rows)) throw new Error('Unexpected staff response.')
  return rows.map(row => ({ ...row, id: String(row.staff_id), name: row.user_name, staffType: row.job_role }))
}

export async function getMyTasks() {
  const rows = await request('/tasks/my')
  if (!Array.isArray(rows)) throw new Error('Unexpected task response.')
  return rows.map(mapTask)
}

export async function updateTaskStatus(taskId, status) {
  const updated = await request(`/tasks/${encodeURIComponent(taskId)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
  const result = mapTask(updated)
  try {
    const tasks = await getMyTasks()
    return tasks.find(task => task.id === String(taskId)) || result
  } catch {
    return result
  }
}

export function getMockStaffId() {
  try { return String(JSON.parse(localStorage.getItem('user') || '{}')?.user_id || '') } catch { return '' }
}

export function setMockStaffId() {
  return getMockStaffId()
}
