import { api } from './managerApi.js'

import { mockTasks, PREREQUISITES, MOCK_STAFF } from '../data/tasks' // MOCK: remove later

const USE_MOCK = true // MOCK: remove later
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

function authHeaders() {
  const token = localStorage.getItem('token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function getMockStaffId() {
  return localStorage.getItem('mockStaffId') || 'e1'
}
export function setMockStaffId(id) {
  localStorage.setItem('mockStaffId', id)
}


function withLockState(task) {
  if (task.status !== 'not-started') return { ...task }

  const rule = PREREQUISITES[task.taskType]
  if (!rule) return { ...task }

  const previous = mockTasks.find(
    (t) => t.projectId === task.projectId && t.taskType === rule.type
  )
  if (previous && previous.status !== 'completed') {
    return { ...task, status: 'blocked', blockedReason: `Waiting for ${rule.label}` }
  }
  return { ...task }
}

function withAssigneeName(task) {
  const person = MOCK_STAFF.find((s) => s.id === task.assigneeId)
  return { ...task, assigneeName: person ? person.name : '' }
}
// ---- MOCK END ----

export async function getMyTasks() {
  const data = await api('/tasks/my')

  return data.map(mapTask)
}

export async function updateTaskStatus(taskId, status) {
  await api(`/tasks/${taskId}`, 'PATCH', { status })

  const tasks = await getMyTasks()

  const updatedTask = tasks.find(
    task => task.id === String(taskId)
  )

  if (!updatedTask) {
    throw new Error('Updated task could not be loaded.')
  }

  return updatedTask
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
    isBlocked: Boolean(task.is_blocked),
    blockedReason: task.blocked_reason || '',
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