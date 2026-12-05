
import {
    mockTasks,
    PREREQUISITES,
    MOCK_STAFF,
} from '../data/tasks'

import { getTaskTypes } from './taskSetupService'

// TODO WHEN BACKEND IS READY:
// Set USE_MOCK = false after implementing the backend APIs.
// Remove mock data and storage functions when no longer needed.

const USE_MOCK = true

const BASE_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const TASK_STORAGE_KEY = 'beyond_destiny_assigned_tasks'

function loadTasks() {

    try {

        const stored = localStorage.getItem(TASK_STORAGE_KEY)

        if (stored) {

            const parsed = JSON.parse(stored)

            if (Array.isArray(parsed)) {
                return parsed
            }

        }

    } catch {

        return structuredClone(mockTasks)

    }

    return structuredClone(mockTasks)

}

function saveTasks(tasks) {

    localStorage.setItem(
        TASK_STORAGE_KEY,
        JSON.stringify(tasks)
    )

}

// Authentication headers

function authHeaders() {

    const token = localStorage.getItem('token')

    return token
        ? { Authorization: `Bearer ${token}` }
        : {}

}

// ---- MOCK START ----

export function getMockStaffId() {

    return localStorage.getItem('mockStaffId') || 'e1'

}

export function setMockStaffId(id) {

    localStorage.setItem('mockStaffId', id)

}

function withLockState(task, tasks = loadTasks()) {

    if (task.status !== 'not-started') {
        return { ...task }
    }

    if (!task.projectId) {
        return { ...task }
    }

    const rule = PREREQUISITES[task.taskType]

    if (!rule) {
        return { ...task }
    }

    const previous = tasks.find(
        (t) =>
            t.projectId === task.projectId &&
            t.taskType === rule.type
    )

    if (previous && previous.status !== 'completed') {

        return {
            ...task,
            status: 'blocked',
            blockedReason: `Waiting for ${rule.label}`,
        }

    }

    return { ...task }

}

function withAssigneeName(task) {

    const person = MOCK_STAFF.find(
        (s) => s.id === task.assigneeId
    )

    return {
        ...task,
        assigneeName: person ? person.name : '',
    }

}

// ---- MOCK END ----


export async function getMyTasks() {

    // ---- MOCK START ----

    if (USE_MOCK) {

        const me = getMockStaffId()

        const tasks = loadTasks()

        return tasks
            .filter((t) => t.assigneeId === me)
            .map((task) => withLockState(task, tasks))

    }

    // ---- MOCK END ----

    const res = await fetch(
        `${BASE_URL}/tasks/my`,
        {
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not load your tasks.')
    }

    return res.json()

}

export async function updateTaskStatus(taskId, status) {

    // ---- MOCK START ----

    if (USE_MOCK) {

        const tasks = loadTasks()

        const task = tasks.find(
            (t) => String(t.id) === String(taskId)
        )

        if (!task) {
            throw new Error('Task not found.')
        }

        if (withLockState(task, tasks).status === 'blocked') {

            throw new Error(
                'This task is locked until the previous stage is completed.'
            )

        }

        task.status = status

        if (status === 'completed') {

            task.completedAt =
                new Date().toISOString().slice(0, 10)

        } else {

            task.completedAt = null

        }

        saveTasks(tasks)

        return withLockState(task, tasks)

    }

    // ---- MOCK END ----

    const res = await fetch(
        `${BASE_URL}/tasks/${taskId}/status`,
        {
            method: 'PATCH',

            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },

            body: JSON.stringify({ status }),
        }
    )

    const data = await res.json().catch(() => null)

    if (!res.ok) {

        throw new Error(
            data?.message || 'Could not update the task.'
        )

    }

    return data

}


export async function getAllTasks({ assigneeId = '' } = {}) {

    // ---- MOCK START ----

    if (USE_MOCK) {

        const tasks = loadTasks()

        return tasks

            .filter(
                (t) =>
                    !assigneeId ||
                    t.assigneeId === assigneeId
            )

            .map((task) => withLockState(task, tasks))

            .map(withAssigneeName)

    }

    // ---- MOCK END ----

    const params = new URLSearchParams()

    if (assigneeId) {
        params.set('assigneeId', assigneeId)
    }

    const res = await fetch(
        `${BASE_URL}/tasks?${params}`,
        {
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not load tasks.')
    }

    return res.json()

}

export async function getStaffList() {

    // ---- MOCK START ----

    if (USE_MOCK) {

        return MOCK_STAFF.map((s) => ({
            ...s,
        }))

    }

    // ---- MOCK END ----

    const res = await fetch(
        `${BASE_URL}/staff`,
        {
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not load the staff list.')
    }

    return res.json()

}


export async function createTask(data) {

    if (!data.title?.trim()) {
        throw new Error('Task title is required.')
    }

    if (!data.assignedTo) {
        throw new Error('Please select a team member.')
    }

    // ---- MOCK START ----

    if (USE_MOCK) {

        const staff = MOCK_STAFF.find(
            (person) =>
                String(person.id) === String(data.assignedTo)
        )

        if (!staff) {

            throw new Error(
                'Selected staff member was not found.'
            )

        }

        const { tasks } = await getTaskTypes()

        const selectedTaskType = tasks.find(
            (task) =>
                String(task.id) === String(data.taskTypeId) &&
                task.isActive
        )

        if (data.taskTypeId && !selectedTaskType) {

            throw new Error(
                'Selected task type is not available.'
            )

        }

        const newTask = {

            id: crypto.randomUUID(),
            title: data.title.trim(),
            assigneeId: staff.id,
            taskTypeId: selectedTaskType?.id ?? null,
            taskType: selectedTaskType?.title || '',
            workflowStage: '',
            projectId: null,
            projectName: '',
            clientPhoto: null,
            priority: data.priority || 'Medium',
            dueDate: data.dueDate || null,
            description: data.description?.trim() || '',
            deliverableId: data.deliverableId || null,
            isActive: true,
            status: 'not-started',
            progress: 0,
            completedAt: null,
            createdAt: new Date().toISOString(),

        }

        const assignedTasks = loadTasks()

        saveTasks([
            ...assignedTasks,
            newTask,
        ])

        return withAssigneeName(newTask)

    }

    // ---- MOCK END ----

    const response = await fetch(
        `${BASE_URL}/tasks`,
        {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },

            body: JSON.stringify({

                title: data.title.trim(),
                assigneeId: data.assignedTo,
                taskTypeId: data.taskTypeId || null,
                dueDate: data.dueDate || null,
                priority: data.priority || 'Medium',
                description: data.description?.trim() || '',
                deliverableId: data.deliverableId || null,

            }),
        }
    )

    const result = await response.json().catch(() => null)

    if (!response.ok) {

        throw new Error(
            result?.message || 'Could not create task.'
        )

    }

    return result

}


export async function deleteTask(id) {

    // ---- MOCK START ----

    if (USE_MOCK) {

        const tasks = loadTasks()

        const existingTask = tasks.find(
            (task) => String(task.id) === String(id)
        )

        if (!existingTask) {
            throw new Error('Task not found.')
        }

        if (existingTask.projectId) {
            throw new Error(
                'Project workflow tasks cannot be deleted here.'
            )
        }

        const updatedTasks = tasks.filter(
            (task) => String(task.id) !== String(id)
        )

        saveTasks(updatedTasks)

        return { success: true }

    }

    // ---- MOCK END ----

    const response = await fetch(
        `${BASE_URL}/tasks/${encodeURIComponent(id)}`,
        {
            method: 'DELETE',
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not delete task.')
    }

    return { success: true }

}


export async function updateTask(id, data) {

    if (!data.title?.trim()) {
        throw new Error('Task title is required.')
    }

    // ---- MOCK START ----

    if (USE_MOCK) {

        const tasks = loadTasks()

        const existingTask = tasks.find(
            (task) => String(task.id) === String(id)
        )

        if (!existingTask) {
            throw new Error('Task not found.')
        }

        if (existingTask.projectId) {
            throw new Error(
                'Project workflow tasks cannot be edited here.'
            )
        }

        const updatedTask = {
            ...existingTask,
            title: data.title.trim(),
            description: data.description?.trim() || '',
        }

        const updatedTasks = tasks.map(
            (task) =>
                String(task.id) === String(id)
                    ? updatedTask
                    : task
        )

        saveTasks(updatedTasks)

        return withAssigneeName(updatedTask)

    }

    // ---- MOCK END ----

    const response = await fetch(
        `${BASE_URL}/tasks/${encodeURIComponent(id)}`,
        {
            method: 'PUT',

            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },

            body: JSON.stringify({
                title: data.title.trim(),
                description: data.description?.trim() || '',
            }),
        }
    )

    const result = await response.json().catch(() => null)

    if (!response.ok) {
        throw new Error(
            result?.message || 'Could not update task.'
        )
    }

    return result

}

// Get task details and workflow dependencies

export async function getTaskDetails(taskId) {

    // ---- MOCK START ----

    if (USE_MOCK) {

        const tasks = loadTasks()

        const selectedTask = tasks.find(
            (task) => String(task.id) === String(taskId)
        )

        if (!selectedTask) {
            throw new Error('Task not found.')
        }

        const currentTask = withAssigneeName(
            withLockState(selectedTask, tasks)
        )

        const rule = PREREQUISITES[selectedTask.taskType]

        const previousTask =
            selectedTask.projectId && rule
                ? tasks.find(
                    (task) =>
                        task.projectId === selectedTask.projectId &&
                        task.taskType === rule.type
                )
                : null

        const stageOrder = [
            'Filtering',
            'Photo Selection',
            'Editing',
            'Photo Retouching',
            'Album Design',
        ]

        const projectTasks = selectedTask.projectId
            ? tasks.filter(
                (task) =>
                    task.projectId === selectedTask.projectId
            )
            : [selectedTask]

        const workflowTasks = projectTasks
            .filter((task) =>
                stageOrder.includes(task.taskType)
            )
            .sort(
                (a, b) =>
                    stageOrder.indexOf(a.taskType) -
                    stageOrder.indexOf(b.taskType)
            )

        const workflow = (
            workflowTasks.some(
                (task) => task.id === selectedTask.id
            )
                ? workflowTasks
                : projectTasks
        ).map((task) =>
            withAssigneeName(
                withLockState(task, tasks)
            )
        )

        return {
            task: currentTask,

            previousTask: previousTask
                ? withAssigneeName(
                    withLockState(previousTask, tasks)
                )
                : null,

            workflow,

            taskPosition:
                workflow.findIndex(
                    (task) => task.id === selectedTask.id
                ) + 1,

            totalTasks: workflow.length,

            progress:
                currentTask.status === 'completed'
                    ? 100
                    : currentTask.progress ?? 0,
        }

    }

    // ---- MOCK END ----

    const response = await fetch(
        `${BASE_URL}/tasks/${encodeURIComponent(taskId)}/details`,
        {
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not load task details.')
    }

    return response.json()

}


