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