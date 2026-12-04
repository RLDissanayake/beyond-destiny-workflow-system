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
    const query =
      search
        .trim()
        .toLowerCase()

    const filtered =
      query
        ? mockClients.filter(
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
        : mockClients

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