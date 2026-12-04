// TODO WHEN BACKEND IS READY:
//
// 1. Set USE_MOCK = false
// 2. Verify backend endpoints
// 3. Remove mock import and mock logic if no longer needed
//
// Keep this categoryService.js file.

import { mockCategories } from '../data/mockCategories'
import { mockPackages } from '../data/mockPackages'
import { mockAddOns } from '../data/mockAddOns'

const USE_MOCK = true

const BASE_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'


const STORAGE_KEY = 'beyond_destiny_package_categories'

function loadCategories() {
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

    return [...mockCategories]
}

let categories = USE_MOCK ? loadCategories() : []

function saveCategories() {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(categories)
    )
}

function authHeaders() {
    const token = localStorage.getItem('token')

    return token
        ? { Authorization: `Bearer ${token}` }
        : {}
}


export async function getCategories({
    search = '',
    page = 1,
    limit = 10,
} = {}) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const query = search.trim().toLowerCase()

        const filtered = categories.filter(
            (category) =>
                category.name.toLowerCase().includes(query) ||
                (category.description || '').toLowerCase().includes(query)
        )

        const start = (page - 1) * limit

        return {
            categories: filtered.slice(start, start + limit),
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
        `${BASE_URL}/categories?${params}`,
        {
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not load package categories.')
    }

    return res.json()
}


export async function createCategory(data) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const newCategory = {
            id: Math.max(0, ...categories.map((c) => c.id)) + 1,
            name: data.name.trim(),
            typeCode: data.typeCode?.trim() || '',
            description: data.description?.trim() || '',
            displayOrder: Number(data.displayOrder),
            isActive: true,
            createdAt: new Date().toISOString().split('T')[0],
        }

        categories = [...categories, newCategory]
        saveCategories()

        return newCategory
    }

    // ---- MOCK END ----

    const res = await fetch(`${BASE_URL}/categories`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
        },
        body: JSON.stringify(data),
    })

    if (!res.ok) {
        throw new Error('Could not create package category.')
    }

    return res.json()
}



export async function updateCategory(id, data) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const existing = categories.find(
            (category) => category.id === id
        )

        if (!existing) {
            throw new Error('Category not found.')
        }

        const updatedCategory = {
            ...existing,
            name: data.name.trim(),
            typeCode: data.typeCode?.trim() || '',
            description: data.description?.trim() || '',
            displayOrder: Number(data.displayOrder),
            isActive: data.isActive ?? existing.isActive,
        }

        categories = categories.map((category) =>
            category.id === id
                ? updatedCategory
                : category
        )
        saveCategories()

        return updatedCategory
    }

    // ---- MOCK END ----

    const res = await fetch(`${BASE_URL}/categories/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
        },
        body: JSON.stringify(data),
    })

    if (!res.ok) {
        throw new Error('Could not update package category.')
    }

    return res.status === 204 ? null : res.json()
}


export async function deleteCategory(id) {

    // ---- MOCK START ----

    if (USE_MOCK) {

        const existing = categories.find(
            (category) => category.id === id
        )

        if (!existing) {
            throw new Error('Category not found.')
        }


        const storedPackages = localStorage.getItem(
            'beyond_destiny_packages'
        )


        const storedAddOns = localStorage.getItem(
            'beyond_destiny_addons'
        )

        let packages
        let addOns

        try {
            packages = storedPackages
                ? JSON.parse(storedPackages)
                : mockPackages

            addOns = storedAddOns
                ? JSON.parse(storedAddOns)
                : mockAddOns

            if (
                !Array.isArray(packages) ||
                !Array.isArray(addOns)
            ) {
                throw new Error('Invalid stored data.')
            }

        } catch {
            throw new Error(
                'Unable to verify category relationships. Please check the stored data.'
            )
        }


        const hasPackages = packages.some(
            (pkg) =>
                Number(pkg.categoryId) === Number(id)
        )


        const hasAddOns = addOns.some(
            (addOn) =>
                Number(addOn.categoryId) === Number(id)
        )


        if (hasPackages && hasAddOns) {
            throw new Error(
                'Cannot delete this category because it is associated with existing packages and add-ons. You can deactivate it instead.'
            )
        }


        if (hasPackages) {
            throw new Error(
                'Cannot delete this category because it is associated with existing packages. You can deactivate it instead.'
            )
        }


        if (hasAddOns) {
            throw new Error(
                'Cannot delete this category because it is associated with existing add-ons. You can deactivate it instead.'
            )
        }


        categories = categories.filter(
            (category) => category.id !== id
        )

        saveCategories()

        return { success: true }
    }

    // ---- MOCK END ----

    const res = await fetch(
        `${BASE_URL}/categories/${id}`,
        {
            method: 'DELETE',
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error(
            'Could not delete package category.'
        )
    }

    return { success: true }
}