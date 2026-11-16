// TODO (when the backend is ready):
//   1. Set USE_MOCK = false
//   2. Delete the lines marked MOCK, and src/data/tasks.js

import { mockTasks, PREREQUISITES } from '../data/tasks' // MOCK: remove later

const USE_MOCK = true // MOCK: remove later
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

function authHeaders() {
    const token = localStorage.getItem('token')
    return token ? { Authorization: `Bearer ${token}` } : {}
}

// ---- MOCK START ----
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
// ---- MOCK END ----


export async function getMyTasks() {
  // ---- MOCK START ----
    if (USE_MOCK) {
    const me = getMockStaffId()
    return mockTasks.filter((t) => t.assigneeId === me).map(withLockState)
}
  // ---- MOCK END ----

    const res = await fetch(`${BASE_URL}/tasks/my`, { headers: authHeaders() })
        if (!res.ok) throw new Error('Could not load your tasks.')
        return res.json() // array of tasks
}


export async function updateTaskStatus(taskId, status) {
  // ---- MOCK START ----
    if (USE_MOCK) {
    const task = mockTasks.find((t) => t.id === taskId)
    if (withLockState(task).status === 'blocked') {
        throw new Error('This task is locked until the previous stage is completed.')
    }
    task.status = status
    if (status === 'completed') task.completedAt = new Date().toISOString().slice(0, 10)
    return withLockState(task)
    }
  // ---- MOCK END ----

    const res = await fetch(`${BASE_URL}/tasks/${taskId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ status }),
    })
    const data = await res.json().catch(() => null)
    if (!res.ok) throw new Error(data?.message || 'Could not update the task.')
  return data // the updated task
}