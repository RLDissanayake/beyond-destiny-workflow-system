// TODO WHEN BACKEND IS READY:
//
// 1. Set USE_MOCK = false
// 2. Remove mockTasks / PREREQUISITES imports
// 3. Remove mockWorkflowStore imports
// 4. Delete src/data/tasks.js
// 5. Delete mockWorkflowStore.js

import {
  MOCK_EMPLOYEES,
  mockTasks,
  PREREQUISITES,
} from '../data/tasks'

import {
  getMockTaskStatus,
  saveMockTaskStatus,
} from './mockWorkflowStore'

const USE_MOCK = true

const BASE_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api'

const MOCK_STAFF_KEY =
  'bd_mock_staff_id'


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


export function getMockStaffId() {
  const saved =
    localStorage.getItem(
      MOCK_STAFF_KEY
    )

  if (
    saved &&
    MOCK_EMPLOYEES.some(
      (employee) =>
        employee.id === saved
    )
  ) {
    return saved
  }

  return (
    MOCK_EMPLOYEES[0]?.id ??
    'e1'
  )
}

export function setMockStaffId(
  employeeId
) {
  localStorage.setItem(
    MOCK_STAFF_KEY,
    employeeId
  )
}


function normalizeStatus(status) {
  const value =
    String(status ?? '')
      .trim()
      .toLowerCase()
      .replace(
        /[\s_]+/g,
        '-'
      )

  if (
    value === 'completed' ||
    value === 'complete' ||
    value === 'done'
  ) {
    return 'completed'
  }

  if (
    value === 'in-progress' ||
    value === 'progress' ||
    value === 'started'
  ) {
    return 'in-progress'
  }

  return 'not-started'
}



function prerequisiteCompleted(
  task
) {
  const rule =
    PREREQUISITES[
      task.taskType
    ]


  if (!rule) {
    return true
  }

  const prerequisiteTask =
    mockTasks.find(
      (candidate) =>
        candidate.projectId ===
          task.projectId &&
        candidate.taskType ===
          rule.type
    )


  if (!prerequisiteTask) {
    return true
  }

  return (
    getMockTaskStatus(
      prerequisiteTask
    ) === 'completed'
  )
}


function prepareMockTask(task) {
  const storedStatus =
    normalizeStatus(
      getMockTaskStatus(task)
    )

  const blocked =
    storedStatus ===
      'not-started' &&
    !prerequisiteCompleted(task)

  return {
    ...task,

    status:
      blocked
        ? 'blocked'
        : storedStatus,
  }
}


export async function getMyTasks(
  staffId = getMockStaffId()
) {
  // Support both:
  // getMyTasks('e1')
  // getMyTasks({ staffId: 'e1' })

  const employeeId =
    typeof staffId ===
    'object'
      ? staffId.staffId ||
        staffId.employeeId ||
        getMockStaffId()
      : staffId


  if (USE_MOCK) {
    return mockTasks
      .filter(
        (task) =>
          task.assigneeId ===
          employeeId
      )
      .map(
        prepareMockTask
      )
  }



  const response =
    await fetch(
      `${BASE_URL}/tasks/my`,
      {
        headers:
          authHeaders(),
      }
    )

  if (!response.ok) {
    throw new Error(
      'Could not load tasks.'
    )
  }

  return response.json()
}


export async function updateTaskStatus(
  taskId,
  newStatus
) {
  const status =
    normalizeStatus(
      newStatus
    )



  if (USE_MOCK) {
    const task =
      mockTasks.find(
        (item) =>
          String(item.id) ===
          String(taskId)
      )

    if (!task) {
      throw new Error(
        'Task not found.'
      )
    }



    if (
      status !==
        'not-started' &&
      !prerequisiteCompleted(task)
    ) {
      const rule =
        PREREQUISITES[
          task.taskType
        ]

      throw new Error(
        `Complete ${rule?.label ?? 'the previous task'} first.`
      )
    }


    task.status = status

    if (
      status ===
      'completed'
    ) {
      task.progress = 100

      task.completedAt =
        new Date()
          .toISOString()
          .slice(0, 10)
    }

    if (
      status ===
      'in-progress'
    ) {
      delete task.completedAt

      if (
        task.progress ==
        null
      ) {
        task.progress = 0
      }
    }

    if (
      status ===
      'not-started'
    ) {
      delete task.progress
      delete task.completedAt
    }



    saveMockTaskStatus(
      task.id,
      status
    )

    return prepareMockTask(
      task
    )
  }


  const response =
    await fetch(
      `${BASE_URL}/tasks/${taskId}`,
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',

          ...authHeaders(),
        },

        body: JSON.stringify({
          status,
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
        'Could not update task.'
    )
  }

  return data
}