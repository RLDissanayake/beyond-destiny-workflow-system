
const API_URL = (
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000/api'
).replace(/\/$/, '')

async function request(path, options = {}) {

    const token = localStorage.getItem('token')

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
            ...options.headers
        }
    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {
        throw new Error(
            data?.message || 'Role request failed.'
        )
    }

    return data
}

export async function getRoles() {

    const data = await request('/admin/roles')

    const roles = Array.isArray(data)
        ? data
        : data?.roles

    if (!Array.isArray(roles)) {
        throw new Error('Invalid roles response.')
    }

    return { roles }
}

export async function getRoleById(roleId) {

    return request(
        `/admin/roles/${encodeURIComponent(roleId)}`
    )
}

export async function createRole(data) {

    return request('/admin/roles', {
        method: 'POST',
        body: JSON.stringify(data)
    })
}

export async function updateRole(roleId, data) {

    return request(
        `/admin/roles/${encodeURIComponent(roleId)}`,
        {
            method: 'PUT',
            body: JSON.stringify(data)
        }
    )
}
