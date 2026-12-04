// TODO WHEN BACKEND IS READY:
//
// 1. Set USE_MOCK = false
// 2. Remove mock imports
// 3. Delete:
//      src/data/clients.js
//      src/data/clientProfiles.js
//      src/data/tasks.js
//      src/services/mockWorkflowStore.js
//
// Keep this clientService.js file.
// The frontend will still use it to call the real backend.

import {
  clients as mockClients,
} from '../data/clients'

import { getPackages } from './packageService'

import {
  buildMockProfile,
} from '../data/clientProfiles'

import {
  mockTasks,
} from '../data/tasks'

import {
  buildStageTasks,
  getSavedMockChecklists,
  saveMockChecklists,
} from './mockWorkflowStore'

const USE_MOCK = true

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api'

  const STORAGE_KEY = 'beyond_destiny_clients'

// Retrieve saved clients

function loadClients() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY)

        if (stored) {
            const parsed = JSON.parse(stored)

            if (Array.isArray(parsed)) {
                return parsed
            }
        }
    } catch {
        // Use original mock data
    }

    return structuredClone(mockClients)
}

// Save clients

function saveClients(clients) {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(clients)
    )
}

// ---- CREATE CLIENT ----

export async function createClient(data) {

    if (
        !data.name?.trim() ||
        !data.phone?.trim() ||
        !data.email?.trim()
    ) {
        throw new Error(
            'Client name, contact number and email are required.'
        )
    }

    // ---- MOCK START ----

    if (USE_MOCK) {

        const clients = loadClients()

        // Generate next client ID

        const nextId = Math.max(
            0,
            ...clients.map(
                (client) => Number(client.id) || 0
            )
        ) + 1

        // Retrieve selected package

        let selectedPackage = null

        if (data.packageId) {

            const packageData = await getPackages({
                page: 1,
                limit: 1000,
            })

            selectedPackage = packageData.packages.find(
                (pkg) =>
                    String(pkg.id) ===
                    String(data.packageId) &&
                    pkg.isActive &&
                    pkg.eventType === data.eventType
            )

            if (!selectedPackage) {
                throw new Error(
                    'Please select a valid active package.'
                )
            }
        }

        // Identify package category

        const categoryName =
            selectedPackage?.categoryName || ''

        const category = categoryName.toLowerCase()

        const packageName =
            selectedPackage?.name || ''

        // Create new client

        const newClient = {

            id: String(nextId).padStart(3, '0'),

            name: data.name.trim(),

            phone: data.phone.trim(),

            email: data.email.trim(),

            photo: null,

            eventType: data.eventType || '',

            functionDate: data.functionDate || '',

            session: data.session || '',

            venue: data.venue?.trim() || '',

            packageId: selectedPackage?.id ?? null,

            packageName,

            packageCategory: categoryName,

            photography:
                category.includes('photography')
                    ? packageName
                    : '—',

            videography:
                category.includes('videography')
                    ? packageName
                    : '—',

            additionalDetails:
                data.additionalDetails?.trim() || '',

            createdAt: new Date().toISOString(),
        }

        // Save new client at the top of the list

        saveClients([
            newClient,
            ...clients,
        ])

        return newClient
    }

    // ---- MOCK END ----

    const response = await fetch(
        `${BASE_URL}/clients`,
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
        throw new Error(
            'Could not create client.'
        )
    }

    return response.json()
}


function authHeaders() {
  const token =
    localStorage.getItem(
      'token'
    )

  return token
    ? {
        Authorization:
          `Bearer ${token}`,
      }
    : {}
}

export async function getClients({
  search = '',
  page = 1,
  limit = 5,
} = {}) {


  if (USE_MOCK) {
    const clients = loadClients()
    const query =
      search
        .trim()
        .toLowerCase()

    const filtered =
      query
        ? clients.filter(
            (client) =>
              [
                client.id,
                client.name,
                client.email,
                client.phone,
              ].some(
                (value) =>
                  String(value)
                    .toLowerCase()
                    .includes(
                      query
                    )
              )
          )
        : clients

    const start =
      (page - 1) *
      limit

    return {
      clients:
        filtered.slice(
          start,
          start + limit
        ),

      total:
        filtered.length,
    }
  }


  const params =
    new URLSearchParams({
      search,
      page,
      limit,
    })

  const response =
    await fetch(
      `${BASE_URL}/clients?${params}`,
      {
        headers:
          authHeaders(),
      }
    )

  if (!response.ok) {
    throw new Error(
      'Could not load clients.'
    )
  }

  return response.json()
}



export async function getClientProfile(
  id
) {

  if (USE_MOCK) {
    const client =
      mockClients.find(
        (item) =>
          String(item.id) ===
          String(id)
      )

    if (!client) {
      return null
    }

    const profile =
      buildMockProfile(
        client
      )

    if (!profile) {
      return null
    }


    profile.stageTasks =
      buildStageTasks(
        profile.projectId,
        mockTasks
      )


    profile.checklists =
      getSavedMockChecklists(
        id,
        profile.checklists
      )

    return profile
  }


  const response =
    await fetch(
      `${BASE_URL}/clients/${id}/profile`,
      {
        headers:
          authHeaders(),
      }
    )

  if (
    response.status === 404
  ) {
    return null
  }

  if (!response.ok) {
    throw new Error(
      'Could not load the client profile.'
    )
  }

  return response.json()
}

export async function saveClientProfile(
  id,
  checklists
) {

  if (USE_MOCK) {
    saveMockChecklists(
      id,
      checklists
    )

    return getClientProfile(
      id
    )
  }


  const toPayload = (
    list
  ) =>
    list.map(
      ({
        id: itemId,
        done,
      }) => ({
        id: itemId,
        done,
      })
    )

  const response =
    await fetch(
      `${BASE_URL}/clients/${id}/checklists`,
      {
        method: 'PUT',

        headers: {
          'Content-Type':
            'application/json',

          ...authHeaders(),
        },

        body:
          JSON.stringify({
            checklists: {
              album:
                toPayload(
                  checklists.album
                ),

              enlargement:
                toPayload(
                  checklists.enlargement
                ),

              doneAndDusted:
                toPayload(
                  checklists.doneAndDusted
                ),
            },
          }),
      }
    )

  const data =
    await response
      .json()
      .catch(
        () => null
      )

  if (!response.ok) {
    throw new Error(
      data?.message ||
        'Could not save the changes.'
    )
  }

  return data
}