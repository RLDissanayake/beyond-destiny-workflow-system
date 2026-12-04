// TEMPORARY MOCK STORAGE.
//
// This behaves like a tiny fake database while
// the real backend/database is not ready.
//
// Delete this file when the real backend is ready.

const TASK_STATUS_KEY =
  'bd_mock_task_statuses'

const CHECKLIST_KEY =
  'bd_mock_client_checklists'

export const WORKFLOW_EVENT =
  'bd-mock-workflow-changed'

function readJson(key, fallback = {}) {
  try {
    const value =
      localStorage.getItem(key)

    return value
      ? JSON.parse(value)
      : fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  localStorage.setItem(
    key,
    JSON.stringify(value)
  )

  // Lets other frontend components know
  // that mock workflow data changed.
  window.dispatchEvent(
    new Event(WORKFLOW_EVENT)
  )
}

/* ======================================================
   STAFF TASK STATUS
====================================================== */

export function getMockTaskStatus(
  task
) {
  const statuses =
    readJson(TASK_STATUS_KEY)

  const id =
    String(
      task?.id ?? ''
    )

  if (
    id &&
    statuses[id]
  ) {
    return statuses[id]
  }

  return (
    task?.status ??
    'not-started'
  )
}

export function saveMockTaskStatus(
  taskId,
  status
) {
  const statuses =
    readJson(TASK_STATUS_KEY)

  statuses[String(taskId)] =
    status

  writeJson(
    TASK_STATUS_KEY,
    statuses
  )
}

/* ======================================================
   PROJECT WORKFLOW CALCULATION
====================================================== */

export function buildStageTasks(
  projectId,
  tasks = []
) {
  const stages = {
    filtering: {
      done: 0,
      total: 0,
      started: 0,
    },

    selecting: {
      done: 0,
      total: 0,
      started: 0,
    },

    editing: {
      done: 0,
      total: 0,
      started: 0,
    },

    retouching: {
      done: 0,
      total: 0,
      started: 0,
    },

    video: {
      done: 0,
      total: 0,
      started: 0,
    },
  }

  tasks
    .filter(
      (task) =>
        String(task.projectId) ===
          String(projectId) &&
        task.workflowStage &&
        stages[
          task.workflowStage
        ]
    )
    .forEach((task) => {
      const stage =
        stages[
          task.workflowStage
        ]

      stage.total += 1

      const status =
        getMockTaskStatus(task)

      if (
        status === 'completed'
      ) {
        stage.done += 1
      }

      if (
        status ===
        'in-progress'
      ) {
        stage.started += 1
      }
    })

  return stages
}

/* ======================================================
   MANAGER CHECKLISTS
====================================================== */

export function getSavedMockChecklists(
  clientId,
  fallback
) {
  const all =
    readJson(CHECKLIST_KEY)

  const saved =
    all[String(clientId)]

  if (saved) {
    return JSON.parse(
      JSON.stringify(saved)
    )
  }

  return JSON.parse(
    JSON.stringify(fallback)
  )
}

export function saveMockChecklists(
  clientId,
  checklists
) {
  const all =
    readJson(CHECKLIST_KEY)

  all[String(clientId)] =
    JSON.parse(
      JSON.stringify(
        checklists
      )
    )

  writeJson(
    CHECKLIST_KEY,
    all
  )

  return JSON.parse(
    JSON.stringify(
      all[String(clientId)]
    )
  )
}