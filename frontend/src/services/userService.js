import { mockUsers } from '../data/mockUsers'
import { getRoles } from './roleService'

const USE_MOCK = true

const BASE_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'

const STORAGE_KEY = 'beyond_destiny_users'

function loadUsers() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)

        if (stored) {
            const parsed = JSON.parse(stored)

            if (Array.isArray(parsed)) {
                return parsed
            }
        }
    } catch {
        return structuredClone(mockUsers)
    }

    return structuredClone(mockUsers)
}

function saveUsers(users) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(users)
    )
}

function authHeaders() {
    const token = localStorage.getItem('token')

    return token
        ? { Authorization: `Bearer ${token}` }
        : {}
}

async function validateUser(data, users, excludeId = null) {

    const name = data.name?.trim()
    const email = data.email?.trim().toLowerCase()

    if (!name) {
        throw new Error('Name is required.')
    }

    if (!email) {
        throw new Error('Email address is required.')
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(email)) {
        throw new Error('Enter a valid email address.')
    }

    const duplicateEmail = users.some(
        (user) =>
            String(user.id) !== String(excludeId) &&
            user.email.toLowerCase() === email
    )

    if (duplicateEmail) {
        throw new Error(
            'A user with this email already exists.'
        )
    }

    const { roles } = await getRoles()
    const selectedRole = roles.find(
        (role) => role.id === data.role
    )

    if (!selectedRole) {
        throw new Error('Please select a valid role.')
    }

    if (!['owner', 'manager', 'staff', 'admin'].includes(data.role)) {
        throw new Error(
            'Custom role assignment is not supported yet.'
        )
    }

    if (
        data.role === 'staff' &&
        !data.jobType?.trim()
    ) {
        throw new Error(
            'Job type is required for staff members.'
        )
    }
}

export async function getUsers({
    search = '',
    page = 1,
    limit = 10,
} = {}) {

    if (USE_MOCK) {

        const users = loadUsers()
        const { roles } = await getRoles()
        const usersWithRoles = users.map((user) => ({
            ...user,

            roleName:
                roles.find(
                    (role) => role.id === user.role
                )?.name || 'Unknown Role',
        }))

        const query = search.trim().toLowerCase()

        const filtered = query
            ? usersWithRoles.filter((user) =>
                [
                    user.staffId,
                    user.name,
                    user.email,
                    user.roleName,
                    user.jobType,
                ].some((value) =>
                    String(value ?? '')
                        .toLowerCase()
                        .includes(query)
                )
            )
            : usersWithRoles

        const start = (page - 1) * limit

        return {
            users: filtered.slice(
                start,
                start + limit
            ),
            total: filtered.length,
        }
    }

    const params = new URLSearchParams({
        search,
        page: String(page),
        limit: String(limit),
    })

    const response = await fetch(
        `${BASE_URL}/users?${params}`,
        {
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not retrieve users.')
    }

    return response.json()
}

export async function getUserById(id) {

    if (USE_MOCK) {
        const users = loadUsers()
        const user = users.find(
            (item) =>
                String(item.id) === String(id)
        )

        if (!user) {
            throw new Error('User not found.')
        }

        const { roles } = await getRoles()

        return {
            ...user,
            roleName:
                roles.find(
                    (role) => role.id === user.role
                )?.name || 'Unknown Role',
        }
    }

    const response = await fetch(
        `${BASE_URL}/users/${encodeURIComponent(id)}`,
        {
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not retrieve user details.')
    }

    return response.json()
}

export async function createUser(data) {

    if (USE_MOCK) {

        const users = loadUsers()

        await validateUser(data, users)

        if (data.role === 'admin') {
            throw new Error(
                'Administrator accounts cannot be created here.'
            )
        }

        const nextId = Math.max(
            0,
            ...users.map(
                (user) => Number(user.id) || 0
            )
        ) + 1

        const highestStaffNumber = Math.max(
            0,
            ...users.map((user) => {
                const match = user.staffId?.match(/\d+$/)

                return match ? Number(match[0]) : 0
            })
        )

        const staffId =
            `BD - ${String(highestStaffNumber + 1).padStart(3, '0')}`

        const newUser = {
            id: nextId,
            staffId,
            name: data.name.trim(),
            email: data.email.trim().toLowerCase(),
            phone: data.phone?.trim() || '',
            photo: null,
            role: data.role,
            jobType: data.jobType?.trim() || '',
            isActive: true,
            attendanceStatus: 'not_recorded',
            createdAt: new Date().toISOString(),
        }

        saveUsers([
            ...users,
            newUser,
        ])

        return newUser
    }

    const response = await fetch(
        `${BASE_URL}/users`,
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
        throw new Error('Could not create user.')
    }

    return response.json()
}

export async function updateUser(id, data) {

    if (USE_MOCK) {

        const users = loadUsers()
        const index = users.findIndex(
            (user) =>
                String(user.id) === String(id)
        )

        if (index === -1) {
            throw new Error('User not found.')
        }

        const existingUser = users[index]

        if (existingUser.role === 'admin') {
            throw new Error(
                'Administrator details cannot be updated here.'
            )
        }

        const mergedData = {
            ...existingUser,
            ...data,
        }

        if (mergedData.role === 'admin') {
            throw new Error(
                'Users cannot be assigned the Administrator role here.'
            )
        }

        await validateUser(
            mergedData,
            users,
            id
        )

        const updatedUser = {
            ...existingUser,

            name: mergedData.name.trim(),
            email:mergedData.email.trim().toLowerCase(),
            phone: mergedData.phone?.trim() || '',
            photo: mergedData.photo ?? null,
            role: mergedData.role,
            jobType: mergedData.jobType?.trim() || '',
            updatedAt: new Date().toISOString(),
        }

        users[index] = updatedUser
        saveUsers(users)
        return updatedUser
    }

    const response = await fetch(
        `${BASE_URL}/users/${encodeURIComponent(id)}`,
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
        throw new Error('Could not update user.')
    }

    if (response.status === 204) {
        return null
    }

    return response.json()
}

export async function updateUserAccountStatus(id, isActive) {

    if (typeof isActive !== 'boolean') {
        throw new Error('Invalid account status.')
    }

    if (USE_MOCK) {

        const users = loadUsers()
        const index = users.findIndex(
            (user) =>
                String(user.id) === String(id)
        )

        if (index === -1) {
            throw new Error('User not found.')
        }

        if (users[index].role === 'admin') {
            throw new Error(
                'Administrator accounts cannot be deactivated.'
            )
        }

        const updatedUser = {
            ...users[index],
            isActive,
        }

        users[index] = updatedUser
        saveUsers(users)
        return updatedUser
    }

    const response = await fetch(
        `${BASE_URL}/users/${encodeURIComponent(id)}/active`,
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
        throw new Error('Could not update account status.')
    }

    if (response.status === 204) {
        return null
    }

    return response.json()
}

export async function deleteUser(id) {

    if (USE_MOCK) {

        const users = loadUsers()
        const user = users.find(
            (item) =>
                String(item.id) === String(id)
        )

        if (!user) {
            throw new Error('User not found.')
        }

        if (user.role === 'admin') {
            throw new Error(
                'Administrator accounts cannot be deleted.'
            )
        }

        throw new Error(
            'User deletion is unavailable until task and project relationship checks are implemented.'
        )
    }

    const response = await fetch(
        `${BASE_URL}/users/${encodeURIComponent(id)}`,
        {
            method: 'DELETE',
            headers: authHeaders(),
        }
    )

    if (!response.ok) {
        throw new Error('Could not delete user.')
    }

    if (response.status === 204) {
        return null
    }

    return response.json()
}
