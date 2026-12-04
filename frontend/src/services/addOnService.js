// TODO WHEN BACKEND IS READY:
//
// 1. Set USE_MOCK = false
// 2. Verify backend endpoints and response formats
// 3. Remove mock logic if no longer needed
//
// Keep this addOnService.js file.

import { mockAddOns } from '../data/mockAddOns'
import { getCategories } from './categoryService'

const USE_MOCK = true

const BASE_URL =
    import.meta.env.VITE_API_URL ||
    'http://localhost:5000/api'

const STORAGE_KEY = 'beyond_destiny_addons'



function authHeaders() {
    const token = localStorage.getItem('token')

    return token
        ? { Authorization: `Bearer ${token}` }
        : {}
}


function loadAddOns() {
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

    return structuredClone(mockAddOns)
}

function saveAddOns(addOns) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(addOns)
    )
}

function normalizePrice(pricingModel, basePrice) {

    if (pricingModel === 'on_request') {
        return null
    }

    if (pricingModel !== 'fixed') {
        throw new Error('Invalid pricing model.')
    }

    const price = Number(basePrice)

    if (
        basePrice === '' ||
        basePrice === null ||
        basePrice === undefined ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        throw new Error('Enter a valid base price.')
    }

    return price
}


export async function getAddOns({
    search = '',
    page = 1,
    limit = 10,
} = {}) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const addOns = loadAddOns()


        const categoryData = await getCategories({
            page: 1,
            limit: 1000,
        })

        const categories = categoryData.categories


        const addOnRows = addOns.map((addOn) => {

            const category = categories.find(
                (c) =>
                    String(c.id) ===
                    String(addOn.categoryId)
            )

            return {
                ...addOn,
                categoryName:
                    category?.name || 'Unknown Category',
            }
        })

        const query = search.trim().toLowerCase()


        const filtered = addOnRows.filter((addOn) =>
            addOn.name.toLowerCase().includes(query) ||
            addOn.categoryName.toLowerCase().includes(query) ||
            (addOn.description || '')
                .toLowerCase()
                .includes(query)
        )


        filtered.sort(
            (a, b) => a.displayOrder - b.displayOrder
        )

        const start = (page - 1) * limit

        return {
            addOns: filtered.slice(start, start + limit),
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
        `${BASE_URL}/addons?${params}`,
        {
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not load add-ons.')
    }

    return res.json()
}


export async function createAddOn(data) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const addOns = loadAddOns()

        const newAddOn = {

            id: Math.max(
                0,
                ...addOns.map((addOn) => addOn.id)
            ) + 1,

            name: data.name.trim(),

            categoryId: Number(data.categoryId),

            pricingModel: data.pricingModel,

            basePrice: normalizePrice(
                data.pricingModel,
                data.basePrice
            ),

            description: data.description?.trim() || '',

            displayOrder: Number(data.displayOrder),

            isActive: data.isActive ?? true,

            createdAt: new Date()
                .toISOString()
                .split('T')[0],
        }

        saveAddOns([...addOns, newAddOn])

        return newAddOn
    }

    // ---- MOCK END ----

    const res = await fetch(`${BASE_URL}/addons`, {
        method: 'POST',

        headers: {
            'Content-Type': 'application/json',
            ...authHeaders(),
        },

        body: JSON.stringify(data),
    })

    if (!res.ok) {
        throw new Error('Could not create add-on.')
    }

    return res.json()
}


export async function updateAddOn(id, data) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const addOns = loadAddOns()

        const existing = addOns.find(
            (addOn) => addOn.id === id
        )

        if (!existing) {
            throw new Error('Add-on not found.')
        }

        const updatedAddOn = {
            ...existing,

            name: data.name.trim(),

            categoryId: Number(data.categoryId),

            pricingModel: data.pricingModel,

            basePrice: normalizePrice(
                data.pricingModel,
                data.basePrice
            ),

            description: data.description?.trim() || '',

            displayOrder: Number(data.displayOrder),

            isActive: data.isActive ?? existing.isActive,
        }

        const updatedAddOns = addOns.map((addOn) =>
            addOn.id === id
                ? updatedAddOn
                : addOn
        )

        saveAddOns(updatedAddOns)

        return updatedAddOn
    }

    // ---- MOCK END ----

    const res = await fetch(
        `${BASE_URL}/addons/${id}`,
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
        throw new Error('Could not update add-on.')
    }

    return res.status === 204
        ? null
        : res.json()
}



export async function deleteAddOn(id) {

    // ---- MOCK START ----

    if (USE_MOCK) {
        const addOns = loadAddOns()

        const existing = addOns.find(
            (addOn) => addOn.id === id
        )

        if (!existing) {
            throw new Error('Add-on not found.')
        }

        const updatedAddOns = addOns.filter(
            (addOn) => addOn.id !== id
        )

        saveAddOns(updatedAddOns)

        return { success: true }
    }

    // ---- MOCK END ----

    const res = await fetch(
        `${BASE_URL}/addons/${id}`,
        {
            method: 'DELETE',
            headers: authHeaders(),
        }
    )

    if (!res.ok) {
        throw new Error('Could not delete add-on.')
    }

    return { success: true }
}