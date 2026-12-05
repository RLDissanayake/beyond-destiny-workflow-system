
import { mockTasksSetup } from '../data/mockTasksSetup'

const USE_MOCK = true

const BASE_URL =
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const STORAGE_KEY = 'beyond_destiny_task_types'

function loadTasks() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)

        if (stored) {
            const parsed = JSON.parse(stored)

            if (Array.isArray(parsed)) {
                return parsed
            }
        }
    } catch {
        return structuredClone(mockTasksSetup)
    }

    return structuredClone(mockTasksSetup)
}

function saveTasks(tasks) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(tasks)
    )
}

function authHeaders() {
    const token = localStorage.getItem('token')

    return token
        ? { Authorization: `Bearer ${token}` }
        : {}
}

function validateTask(data, tasks, currentId = null) {

    if (!data.title?.trim()) {
        throw new Error('Task title is required.')
    }

    const duplicate = tasks.some(
        (task) =>
            task.title.toLowerCase() ===
                data.title.trim().toLowerCase() &&
            String(task.id) !== String(currentId)
    )

    if (duplicate) {
        throw new Error('A task type with this title already exists.')
    }
}

export async function getTaskTypes() {

    if (USE_MOCK) {

        const tasks = loadTasks()

        return {
            tasks,
            total: tasks.length,
        }
    }

    const response = await fetch(
        `${BASE_URL}/task-types`,
        {
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not retrieve task types.')
    }

    return response.json()
}

export async function createTaskType(data) {

    if (USE_MOCK) {

        const tasks = loadTasks()

        validateTask(data, tasks)

        const newTask = {
            id: crypto.randomUUID(),
            title: data.title.trim(),
            description: data.description?.trim() || '',
            isActive: true,
        }

        saveTasks([...tasks, newTask])

        return newTask
    }

    const response = await fetch(
        `${BASE_URL}/task-types`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },
            body: JSON.stringify(data),
        }
    )

    if (!response.ok) {
        throw new Error('Could not create task type.')
    }

    return response.json()
}

export async function updateTaskType(id, data) {

    if (USE_MOCK) {

        const tasks = loadTasks()

        const existingTask = tasks.find(
            (task) => String(task.id) === String(id)
        )

        if (!existingTask) {
            throw new Error('Task type not found.')
        }

        const updatedTask = {
            ...existingTask,
            title: data.title?.trim() ?? existingTask.title,
            description:
                data.description?.trim() ??
                existingTask.description,
        }

        validateTask(updatedTask, tasks, id)

        const updatedTasks = tasks.map(
            (task) =>
                String(task.id) === String(id)
                    ? updatedTask
                    : task
        )

        saveTasks(updatedTasks)

        return updatedTask
    }

    const response = await fetch(
        `${BASE_URL}/task-types/${encodeURIComponent(id)}`,
        {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },
            body: JSON.stringify(data),
        }
    )

    if (!response.ok) {
        throw new Error('Could not update task type.')
    }

    return response.json()
}

export async function updateTaskTypeActive(id, isActive) {

    if (typeof isActive !== 'boolean') {
        throw new Error('Invalid active status.')
    }

    if (USE_MOCK) {

        const tasks = loadTasks()

        const existingTask = tasks.find(
            (task) => String(task.id) === String(id)
        )

        if (!existingTask) {
            throw new Error('Task type not found.')
        }

        const updatedTask = {
            ...existingTask,
            isActive,
        }

        const updatedTasks = tasks.map(
            (task) =>
                String(task.id) === String(id)
                    ? updatedTask
                    : task
        )

        saveTasks(updatedTasks)

        return updatedTask
    }

    const response = await fetch(
        `${BASE_URL}/task-types/${encodeURIComponent(id)}/active`,
        {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },
            body: JSON.stringify({ isActive }),
        }
    )

    if (!response.ok) {
        throw new Error('Could not update active status.')
    }

    return response.json()
}

export async function deleteTaskType(id) {

    if (USE_MOCK) {

        const tasks = loadTasks()

        const existingTask = tasks.find(
            (task) => String(task.id) === String(id)
        )

        if (!existingTask) {
            throw new Error('Task type not found.')
        }

        const updatedTasks = tasks.filter(
            (task) => String(task.id) !== String(id)
        )

        saveTasks(updatedTasks)

        return { success: true }
    }

    const response = await fetch(
        `${BASE_URL}/task-types/${encodeURIComponent(id)}`,
        {
            method: 'DELETE',
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not delete task type.')
    }

    return { success: true }
}
