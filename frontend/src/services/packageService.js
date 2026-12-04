// TODO WHEN BACKEND IS READY:
//
// 1. Set USE_MOCK = false
// 2. Verify backend endpoints and response formats
// 3. Remove mock import and mock logic if no longer needed
//
// Keep this packageService.js file.

import { mockPackages } from '../data/mockPackages'
import { getCategories } from './categoryService'

const USE_MOCK = true

const BASE_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'

const STORAGE_KEY = 'beyond_destiny_packages'


function authHeaders() {
    const token = localStorage.getItem('token')

    return token
        ? { Authorization: `Bearer ${token}` }
        : {}
}

// ---- MOCK STORAGE ----

function loadPackages() {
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

    return structuredClone(mockPackages)
}

function savePackages(packages) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(packages)
    )
}



export async function getPackages({
    search = '',
    page = 1,
    limit = 10,
} = {}) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const packages = loadPackages()


        const categoryData = await getCategories({
            page: 1,
            limit: 1000,
        })

        const categories = categoryData.categories


        const packageRows = packages.map((pkg) => {
            const category = categories.find(
                (c) => c.id === pkg.categoryId
            )

            return {
                ...pkg,
                categoryName: category?.name || 'Unknown Category',
            }
        })

        const query = search.trim().toLowerCase()

        const filtered = packageRows.filter((pkg) =>
            pkg.name.toLowerCase().includes(query) ||
            pkg.categoryName.toLowerCase().includes(query) ||
            (pkg.eventType || '').toLowerCase().includes(query)
        )

        filtered.sort(
            (a, b) => a.displayOrder - b.displayOrder
        )

        const start = (page - 1) * limit

        return {
            packages: filtered.slice(start, start + limit),
            total: filtered.length,
        }
    }

    // ---- MOCK END ----

    const params = new URLSearchParams({
        search,
        page: String(page),
        limit: String(limit),
    })

    const res = await fetch(
        `${BASE_URL}/packages?${params}`,
        {
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not load packages.')
    }

    return res.json()
}


export async function createPackage(data) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const packages = loadPackages()

        const newPackage = {
            id: Math.max(
                0,
                ...packages.map((pkg) => pkg.id)
            ) + 1,

            categoryId: Number(data.categoryId),
            eventType: data.eventType,
            name: data.name.trim(),
            basePrice: Number(data.basePrice),
            description: data.description?.trim() || '',
            displayOrder: Number(data.displayOrder),
            isRecommended: data.isRecommended ?? false,
            isActive: data.isActive ?? true,
            items: data.items || [],
            variants: data.variants || [],
            createdAt: new Date().toISOString().split('T')[0],
        }

        savePackages([...packages, newPackage])

        return newPackage
    }

    // ---- MOCK END ----

    const res = await fetch(`${BASE_URL}/packages`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
        },
        body: JSON.stringify(data),
    })

    if (!res.ok) {
        throw new Error('Could not create package.')
    }

    return res.json()
}


export async function updatePackage(id, data) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const packages = loadPackages()

        const existing = packages.find(
            (pkg) => pkg.id === id
        )

        if (!existing) {
            throw new Error('Package not found.')
        }

        const updatedPackage = {
            ...existing,
            categoryId: Number(data.categoryId),
            eventType: data.eventType,
            name: data.name.trim(),
            basePrice: Number(data.basePrice),
            description: data.description?.trim() || '',
            displayOrder: Number(data.displayOrder),
            isRecommended: data.isRecommended ?? existing.isRecommended,
            isActive: data.isActive ?? existing.isActive,
            items: data.items ?? existing.items,
            variants: data.variants ?? existing.variants,
        }

        const updatedPackages = packages.map((pkg) =>
            pkg.id === id
                ? updatedPackage
                : pkg
        )

        savePackages(updatedPackages)

        return updatedPackage
    }

    // ---- MOCK END ----

    const res = await fetch(`${BASE_URL}/packages/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
        },
        body: JSON.stringify(data),
    })

    if (!res.ok) {
        throw new Error('Could not update package.')
    }

    return res.status === 204 ? null : res.json()
}


export async function deletePackage(id) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const packages = loadPackages()

        const existing = packages.find(
            (pkg) => pkg.id === id
        )

        if (!existing) {
            throw new Error('Package not found.')
        }

        const updatedPackages = packages.filter(
            (pkg) => pkg.id !== id
        )

        savePackages(updatedPackages)

        return { success: true }
    }

    // ---- MOCK END ----

    const res = await fetch(`${BASE_URL}/packages/${id}`, {
        method: 'DELETE',
        headers: authHeaders(),
    })

    if (!res.ok) {
        throw new Error('Could not delete package.')
    }

    return { success: true }
}