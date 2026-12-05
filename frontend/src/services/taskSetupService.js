import { api } from './managerApi.js'

function mapTaskType(task) {
    return {
        id: String(task.task_type_id),
        title: task.type_name,
        description: task.description || '',
        isActive: task.is_active
    }
}

export async function getTaskTypes() {
    const data = await api(
        '/task-types?includeInactive=true'
    )

    const tasks = data.map(mapTaskType)

    return {
        tasks,
        total: tasks.length
    }
}

export async function createTaskType(data) {
    const result = await api(
        '/task-types',
        'POST',
        {
            title: data.title,
            description: data.description || ''
        }
    )

    return mapTaskType(result)
}

export async function updateTaskType(id, data) {
    const result = await api(
        `/task-types/${id}`,
        'PUT',
        {
            title: data.title,
            description: data.description || ''
        }
    )

    return mapTaskType(result)
}

export async function updateTaskTypeActive(id, isActive) {
    const result = await api(
        `/task-types/${id}/active`,
        'PATCH',
        { isActive }
    )

    return mapTaskType(result)
}

export async function deleteTaskType(id) {
    return api(
        `/task-types/${id}`,
        'DELETE'
    )
}