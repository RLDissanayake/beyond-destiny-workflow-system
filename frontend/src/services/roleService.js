import { mockRoles } from '../data/mockRoles'

const USE_MOCK = true

const BASE_URL = 
    import.meta.env.VITE_API_URL || 'http:localhost:5000/api'

const STORAGE_KEY = 'beyond_destiny_roles'

const PERMISSION_MODULES = [
    'dashboard',
    'clients',
    'projects',
    'tasks',
    'staff',
    'feedback',
    'deliverables',
    'users',
    'roles',
    'settings',
    'profile',
]

function loadRoles() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)

        if (stored) {
            const parsed = JSON.parse(stored)

            if (Array.isArray(parsed)) {
                return parsed
            }
        }
    } catch {
        return structuredClone(mockRoles)
    }

    return structuredClone(mockRoles)
}

function saveRoles(roles) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(roles)
    )
}

function authHeaders() {
    const token = localStorage.getItem('token')

    return token
        ? { Authorization: `Bearer ${token}` }
        : {}
}

function normalizePermissions(permissions = {}) {
    return Object.fromEntries(
        PERMISSION_MODULES.map((module) => {

            const permission = permissions[module]

            const edit = permission?.edit === true

            const view =
                permission?.view === true || edit

            return [
                module,
                { view, edit },
            ]
        })
    )
}

function validateRole(data, roles) {

    const name = data.name?.trim()

    if (!name) {
        throw new Error('Role name is required.')
    }

    if (!data.description?.trim()) {
        throw new Error('Role description is required.')
    }

    const duplicate = roles.some(
        (role) =>
            role.name.toLowerCase() === name.toLowerCase()
    )

    if (duplicate) {
        throw new Error('A role with this name already exists.')
    }
}

export async function getRoles() {

    //for  Mock

    if (USE_MOCK) {

        const roles = loadRoles()

        return {
            roles,
            total: roles.length,
        }
    }

    //for Backend

    const response = await fetch(
        `${BASE_URL}/roles`,
        {
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not retrieve roles.')
    }

    return response.json()
}

export async function getRoleById(id) {

    // for Mock

    if (USE_MOCK) {

        const roles = loadRoles()

        const role = roles.find(
            (item) => String(item.id) === String(id)
        )

        if (!role) {
            throw new Error('Role not found.')
        }

        return role
    }

    // for Backend 

    const response = await fetch(
        `${BASE_URL}/roles/${encodeURIComponent(id)}`,
        {
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not retrieve role details.')
    }

    return response.json()
}

export async function createRole(data) {

    //for Mock 

    if (USE_MOCK) {

        const roles = loadRoles()

        validateRole(data, roles)

        const roleId = data.name
            .trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')

        if (!roleId) {
            throw new Error(
                'Please enter a valid role name.'
            )
        }

        const duplicateId = roles.some(
            (role) => role.id === roleId
        )

        if (duplicateId) {
            throw new Error(
                'A role with this identifier already exists.'
            )
        }

        const newRole = {

            id: roleId,

            name: data.name.trim(),

            icon: 'custom',

            summary:
                data.summary?.trim() || '',

            description:
                data.description.trim(),

            isSystemRole: false,

            permissions:
                normalizePermissions(data.permissions),

            createdAt: new Date().toISOString(),
        }

        saveRoles([
            ...roles,
            newRole,
        ])

        return newRole
    }

    // for Backend

    const response = await fetch(
        `${BASE_URL}/roles`,
        {
            method: 'POST',

            headers: {
                'Content-Type': 'application/json',
                ...authHeaders(),
            },

            body: JSON.stringify({
                name: data.name,
                summary: data.summary,
                description: data.description,
                permissions:
                    normalizePermissions(data.permissions),
            }),
        }
    )

    if (!response.ok) {
        throw new Error('Could not create role.')
    }

    return response.json()
}

