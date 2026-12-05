import { api } from './managerApi.js'

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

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

function mapTask(task) {
  const assignedStaff = task.assigned_staff || []

  return {
    id: String(task.task_id),
    projectId: String(task.project_id),
    projectCode: task.project_code || '',
    projectName: task.project_name || '',
    clientId: String(task.client_id),
    taskType: task.task_type || task.title,
    title: task.title,
    description: task.description || '',
    priority: task.priority || 'Medium',
    status: String(task.status || 'Not Started')
      .toLowerCase()
      .replace(/\s+/g, '-'),
    deadline: task.deadline || '',
    dueDate: task.deadline || '',
    completedAt: task.completed_at || '',
    createdAt: task.created_at || '',
    assigneeId: String(assignedStaff[0]?.staff_id || ''),
    assigneeName: assignedStaff
      .map(staff => staff.staff_name)
      .filter(Boolean)
      .join(', '),
    assignedStaff,
    clientPhoto: null
  }
}

export async function getAllTasks({ assigneeId = '' } = {}) {
  const data = await api('/tasks')

  const tasks = data.map(mapTask)

  return tasks.filter(task =>
    !assigneeId ||
    task.assignedStaff.some(
      staff => String(staff.staff_id) === String(assigneeId)
    )
  )
}

export async function getStaffList() {
  const data = await api('/staff')

  return data.map(staff => ({
    id: String(staff.staff_id),
    userId: String(staff.user_id),
    name: staff.user_name,
    staffType: staff.job_role,
    email: staff.user_email,
    phone: staff.phone,
    isActive: staff.is_active
  }))
}

function normalizeStatus(status) {
    const value = String(status || '')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-')

    return value === 'pending'
        ? 'not-started'
        : value
}

export async function getTaskDetails(taskId) {
    const data = await api(`/tasks/${taskId}/details`)

    const task = mapTask(data.task)

    const packageItems = Array.isArray(data.task.package_items)
        ? data.task.package_items
            .map(item =>
                typeof item === 'string'
                    ? item
                    : item?.description || item?.name || item?.title || ''
            )
            .filter(Boolean)
        : []

    if (!packageItems.length && data.task.package_inclusions) {
        packageItems.push(data.task.package_inclusions)
    }

    return {
        task: {
            ...task,
            coupleName: data.task.couple_name || task.projectName,
            eventDate: data.task.event_date || '',
            packageName: data.task.package_name || '',
            packageDescription: data.task.package_description || '',
            packageItems
        },

        previousTask: data.previous_task
            ? {
                title: data.previous_task.title,
                taskType: data.previous_task.task_type,
                status: normalizeStatus(data.previous_task.status),
                assigneeName: data.previous_task.assignee_name
            }
            : null,

        workflow: (data.workflow || []).map(stage => ({
            id: stage.stage,
            title: stage.stage,
            taskType: stage.stage,
            status: normalizeStatus(stage.status),
            totalTasks: stage.total_tasks,
            completedTasks: stage.completed_tasks
        })),

        progress: Number(data.progress || 0),
        taskPosition: data.task_position,
        totalTasks: data.total_tasks,
        canUpdate: Boolean(data.can_update)
    }
}