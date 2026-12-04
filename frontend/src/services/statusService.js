// TODO WHEN BACKEND IS READY:
//
// 1. Set USE_MOCK = false
// 2. Verify backend endpoints and response formats
// 3. Remove mock logic if no longer needed
//
// Keep this statusService.js file.

import { mockStatuses } from '../data/mockStatuses'

const USE_MOCK = true

const BASE_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'

    const STORAGE_KEY = 'beyond_destiny_statuses'


function authHeaders() {
    const token = localStorage.getItem('token')

    return token
        ? { Authorization: `Bearer ${token}` }
        : {}
}

function loadStatuses() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)

        if (stored) {
            const parsed = JSON.parse(stored)

            if (Array.isArray(parsed)) {
                return parsed
            }
        }
    } catch {
        // Use original mock data if stored data is invalid
    }

    return structuredClone(mockStatuses)
}

function saveStatuses(statuses) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(statuses)
    )
}

function validateStatus(data, statuses, excludeId = null) {

    const name = data.name?.trim() || ''
    const description = data.description?.trim() || ''

    if (!name) {
        throw new Error('Status name is required.')
    }

    if (!data.color || !/^#[0-9A-Fa-f]{6}$/.test(data.color)) {
        throw new Error('Please select a valid color.')
    }

    if (!description) {
        throw new Error('Description is required.')
    }

    if (description.length > 100) {
        throw new Error(
            'Description cannot exceed 100 characters.'
        )
    }

    const duplicate = statuses.some(
        (status) =>
            status.id !== excludeId &&
            status.name.toLowerCase() === name.toLowerCase()
    )

    if (duplicate) {
        throw new Error(
            'A status with this name already exists.'
        )
    }
}

export async function getStatuses() {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const statuses = loadStatuses()

        statuses.sort(
            (a, b) => a.displayOrder - b.displayOrder
        )

        return {
            statuses,
            total: statuses.length,
        }
    }

    const res = await fetch(
        `${BASE_URL}/statuses`,
        {
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not load statuses.')
    }

    return res.json()
}

export async function createStatus(data) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const statuses = loadStatuses()

        validateStatus(data, statuses)

        const newStatus = {

            id: Math.max(
                0,
                ...statuses.map((status) => status.id)
            ) + 1,

            name: data.name.trim(),

            color: data.color,

            description: data.description.trim(),

            defaultTaskState:
                data.defaultTaskState || null,

            displayOrder: Math.max(
                0,
                ...statuses.map(
                    (status) => status.displayOrder
                )
            ) + 1,

            isActive: data.isActive ?? true,

            createdAt: new Date()
                .toISOString()
                .split('T')[0],
        }

        saveStatuses([...statuses, newStatus])

        return newStatus
    }

    const res = await fetch(`${BASE_URL}/statuses`, {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
        },

        body: JSON.stringify(data),
    })

    if (!res.ok) {
        throw new Error('Could not create status.')
    }

    return res.json()
}

export async function updateStatus(id, data) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const statuses = loadStatuses()

        const existing = statuses.find(
            (status) => status.id === id
        )

        if (!existing) {
            throw new Error('Status not found.')
        }

        validateStatus(data, statuses, id)

        const updatedStatus = {
            ...existing,

            name: data.name.trim(),

            color: data.color,

            description: data.description.trim(),

            defaultTaskState:
                data.defaultTaskState || null,

            isActive: data.isActive ?? existing.isActive,
        }

        const updatedStatuses = statuses.map((status) =>
            status.id === id
                ? updatedStatus
                : status
        )

        saveStatuses(updatedStatuses)

        return updatedStatus
    }

    const res = await fetch(
        `${BASE_URL}/statuses/${id}`,
        {
            method: 'PUT',

            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },

            body: JSON.stringify(data),
        }
    )

    if (!res.ok) {
        throw new Error('Could not update status.')
    }

    return res.status === 204
        ? null
        : res.json()
}

export async function updateStatusActive(id, isActive) {

    if (typeof isActive !== 'boolean') {
        throw new Error('Invalid active status.')
    }

    if (USE_MOCK) {
        const statuses = loadStatuses()

        const existing = statuses.find(
            (status) => status.id === id
        )

        if (!existing) {
            throw new Error('Status not found.')
        }

        const updatedStatus = {
            ...existing,
            isActive,
        }

        const updatedStatuses = statuses.map((status) =>
            status.id === id
                ? updatedStatus
                : status
        )

        saveStatuses(updatedStatuses)

        return updatedStatus
    }

    const res = await fetch(
        `${BASE_URL}/statuses/${id}/active`,
        {
            method: 'PATCH',

            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },

            body: JSON.stringify({
                isActive,
            }),
        }
    )

    if (!res.ok) {
        throw new Error(
            'Could not change active status.'
        )
    }

    return res.status === 204
        ? null
        : res.json()
}

export async function deleteStatus(id) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const statuses = loadStatuses()

        const existing = statuses.find(
            (status) => status.id === id
        )

        if (!existing) {
            throw new Error('Status not found.')
        }

        const updatedStatuses = statuses.filter(
            (status) => status.id !== id
        )

        saveStatuses(updatedStatuses)

        return { success: true }
    }

    const res = await fetch(
        `${BASE_URL}/statuses/${id}`,
        {
            method: 'DELETE',
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not delete status.')
    }

    return { success: true }
}

        
        



