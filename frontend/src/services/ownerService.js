
const API_URL = (
    import.meta.env.VITE_API_URL ||
    'http://localhost:3000/api'
).replace(/\/$/, '')

async function request(path) {

    const token = localStorage.getItem('token')

    const response = await fetch(`${API_URL}${path}`, {

        headers: {
            Authorization: `Bearer ${token}`
        }

    })

    const data = await response.json().catch(() => null)

    if (!response.ok) {

        throw new Error(
            data?.message || 'Failed to retrieve information.'
        )

    }

    return data
}


// Get Owner clients or projects

export async function getOwnerRecords(type, id) {

    if (!['clients', 'projects'].includes(type)) {

        throw new Error('Invalid record type.')

    }

    const path = id
        ? `/owner/${type}/${encodeURIComponent(id)}`
        : `/owner/${type}`

    return request(path)
}


// Get currently logged-in Owner profile

export async function getOwnerProfile() {

    return request('/auth/owner-profile')

}
