
const API_URL = (
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000/api'
).replace(/\/$/, '')

function authHeaders() {

    const token = localStorage.getItem('token')

    return {
        'Content-Type': 'application/json',
        ...(token ? {
            Authorization: `Bearer ${token}`
        } : {})
    }
}

async function request(path, options = {}) {

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            ...authHeaders(),
            ...options.headers
        }
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
        throw new Error(
            data?.message || 'User request failed.'
        )
    }

    return data
}


// Get all users

export async function getUsers({
    search = '',
    page = 1,
    limit = 10
} = {}) {

    const params = new URLSearchParams({
        search,
        page: String(page),
        limit: String(limit)
    })

    return request(
        `/admin/users?${params.toString()}`
    )
}


// Get individual user details

export async function getUserById(id) {

    return request(
        `/admin/users/${encodeURIComponent(id)}`
    )
}


// Create a new user

export async function createUser(data) {

    return request('/admin/users', {
        method: 'POST',
        body: JSON.stringify(data)
    })
}


// Update user information

export async function updateUser(id, data) {

    return request(
        `/admin/users/${encodeURIComponent(id)}`,
        {
            method: 'PUT',
            body: JSON.stringify(data)
        }
    )
}


// Activate or deactivate user account

export async function updateUserAccountStatus(id, isActive) {

    if (typeof isActive !== 'boolean') {
        throw new Error('Invalid account status.')
    }

    return request(
        `/admin/users/${encodeURIComponent(id)}/active`,
        {
            method: 'PATCH',
            body: JSON.stringify({ isActive })
        }
    )
}


// Prevent permanent deletion of user records

export async function deleteUser(id) {

    throw new Error(
        'User deletion is unavailable. Please deactivate the account instead.'
    )
}
