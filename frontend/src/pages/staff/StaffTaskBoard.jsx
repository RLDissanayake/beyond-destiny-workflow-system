
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
    MdCalendarMonth,
    MdLock,
    MdPlayCircleOutline,
    MdAutorenew
} from 'react-icons/md'

import {
    getMyTasks,
    updateTaskStatus
} from '../../services/taskService'

import TaskDetailsModal from '../../components/common/TaskDetailsModal'

const PRIORITY_STYLES = {
    Urgent: 'bg-[#D34646]/30 text-[#b3261e]',
    High: 'bg-[#D34646]/20 text-[#D34646]',
    Medium: 'bg-[#555197]/20 text-[#555197]',
    Low: 'bg-[#75C9C9]/20 text-[#00C3D0]'
}

const COLUMNS = [
    {
        key: 'pending',
        title: 'Pending',
        statuses: ['not-started', 'blocked'],
        dot: 'bg-[#DC9A36]',
        chip: 'bg-[#DC9A36]/20 text-[#DC9A36]'
    },
    {
        key: 'in-progress',
        title: 'In Progress',
        statuses: ['in-progress'],
        dot: 'bg-[#3971B2]',
        chip: 'bg-[#3971B2]/20 text-[#3971B2]'
    },
    {
        key: 'completed',
        title: 'Completed',
        statuses: ['completed'],
        dot: 'bg-[#76D23D]',
        chip: 'bg-[#76D23D]/20 text-[#76D23D]'
    }
]

const MOVES = {
    'not-started': {
        to: 'in-progress',
        column: 'in-progress'
    },
    'in-progress': {
        to: 'completed',
        column: 'completed'
    }
}

function formatDate(value) {
    if (!value) return 'Not available'

    const date = new Date(value)

    if (Number.isNaN(date.getTime())) {
        return 'Not available'
    }

    return date.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Colombo'
    })
}

function isOverdue(task) {
    if (task.status === 'completed' || !task.deadline) {
        return false
    }

    const value = /^\d{4}-\d{2}-\d{2}$/.test(task.deadline)
        ? `${task.deadline}T23:59:59+05:30`
        : task.deadline

    const deadline = new Date(value).getTime()

    return Number.isFinite(deadline) && deadline < Date.now()
}

function sortTasks(key, list) {
    if (key === 'completed') {
        return [...list].sort((a, b) =>
            (b.completedAt || '').localeCompare(a.completedAt || '')
        )
    }

    return [...list].sort((a, b) => {
        const first = a.deadline
            ? new Date(a.deadline).getTime()
            : Infinity

        const second = b.deadline
            ? new Date(b.deadline).getTime()
            : Infinity

        return first === second ? 0 : first - second
    })
}

function Thumb({ photo, name }) {
    if (photo) {
        return (
            <img
                src={photo}
                alt={name}
                draggable={false}
                className="h-11 w-11 shrink-0 rounded-lg object-cover"
            />
        )
    }

    return (
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#b9b6c6] text-sm font-bold text-[#3d3b66]">
            {(name || '?').charAt(0).toUpperCase()}
        </div>
    )
}

function TaskCard({
    task,
    position,
    total,
    busy,
    dragging,
    onDragStart,
    onDragEnd,
    onClick
}) {
    const overdue = isOverdue(task)
    const done = task.status === 'completed'

    const blocked =
        task.isBlocked || task.status === 'blocked'

    const draggable =
        Boolean(MOVES[task.status]) &&
        !blocked &&
        !busy

    return (
        <article
            role="button"
            tabIndex={busy ? -1 : 0}
            aria-label={`View ${task.title || task.taskType} details`}
            aria-disabled={busy}
            draggable={draggable}
            onClick={() => {
                if (!busy && !dragging) {
                    onClick()
                }
            }}
            onKeyDown={e => {
                if (
                    !busy &&
                    (e.key === 'Enter' || e.key === ' ')
                ) {
                    e.preventDefault()
                    onClick()
                }
            }}
            onDragStart={e => {
                if (!draggable) {
                    e.preventDefault()
                    return
                }

                e.dataTransfer.effectAllowed = 'move'
                e.dataTransfer.setData('text/plain', task.id)

                onDragStart()
            }}
            onDragEnd={onDragEnd}
            className={`rounded-md bg-[#fcfaf5] p-4 shadow-[0_4px_8px_rgba(0,0,0,0.18)] transition hover:shadow-lg ${
                draggable
                    ? 'cursor-grab active:cursor-grabbing'
                    : 'cursor-pointer'
            } ${
                dragging || busy ? 'opacity-40' : ''
            }`}
        >
            <div className="flex items-start justify-between gap-2">

                <h4 className="text-sm font-bold text-black">
                    {task.title || task.taskType}
                </h4>

                {done ? (
                    <span className="rounded-full bg-[#d4efcf] px-3 py-0.5 text-[10px] font-bold text-[#2d8a38]">
                        Completed
                    </span>
                ) : (
                    <span className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${
                        PRIORITY_STYLES[task.priority] ||
                        PRIORITY_STYLES.Medium
                    }`}>
                        {task.priority}
                    </span>
                )}

            </div>

            <div className="mt-3 flex items-center gap-3">

                <Thumb
                    photo={task.clientPhoto}
                    name={task.projectName}
                />

                <div>
                    <p className="text-xs font-bold text-[#3d3b66]">
                        {task.projectName}
                    </p>

                    <p className="text-[10px] font-semibold text-[#6b6e86]">
                        {task.projectCode}
                    </p>

                    <p className="text-[10px] font-semibold text-[#8a8a99]">
                        Task {position} of {total}
                    </p>
                </div>

            </div>

            <p className={`mt-3 flex items-center gap-2 text-[11px] font-semibold ${
                overdue ? 'text-[#b3261e]' : 'text-[#6b6e86]'
            }`}>

                <MdCalendarMonth
                    className={`text-base ${
                        overdue ? '' : 'text-[#7a7d96]'
                    }`}
                />

                {done
                    ? task.completedAt
                        ? formatDate(task.completedAt)
                        : 'Completion date unavailable'
                    : formatDate(task.deadline)
                }

                {overdue && ' · Overdue'}

            </p>

            {blocked && (
                <div className="mt-3 flex items-center gap-3 rounded-md bg-[#dcd9d4] px-3 py-2">

                    <MdLock className="shrink-0 text-lg text-[#6b7090]" />

                    <span className="text-xs font-bold text-black">
                        Blocked
                    </span>

                    <span className="h-5 w-px bg-[#7b7d8c]/50" />

                    <span className="text-[10px] font-semibold text-[#7b7d8c]">
                        {task.blockedReason ||
                            'Waiting for the previous workflow stage'}
                    </span>

                </div>
            )}

            {task.status === 'not-started' && !blocked && (
                <div className="mt-3 flex h-8 w-fit items-center gap-2 rounded-md bg-[#ddd3e8] px-3 text-xs font-bold text-[#5b3a9d]">

                    <MdPlayCircleOutline className="text-lg" />

                    Ready to start

                </div>
            )}

            {task.status === 'in-progress' && (
                <div className="mt-3 flex h-8 w-fit items-center gap-2 rounded-md bg-[#e0daf5] px-3 text-xs font-bold text-[#5b4fc0]">

                    <MdAutorenew className="text-lg" />

                    In progress

                </div>
            )}

        </article>
    )
}

export default function TaskBoard() {
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [updateError, setUpdateError] = useState('')
    const [busyId, setBusyId] = useState(null)
    const [dragging, setDragging] = useState(null)
    const [overCol, setOverCol] = useState(null)
    const [selectedTaskId, setSelectedTaskId] = useState(null)
    const [refreshKey, setRefreshKey] = useState(0)

    useEffect(() => {
        if (busyId !== null) return

        let ignore = false
        let busy = false

        async function loadTasks() {
            if (busy) return

            busy = true

            try {
                const data = await getMyTasks()

                if (!ignore) {
                    setTasks(data)
                    setError('')
                }
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.message || 'Could not load your tasks.'
                    )
                }
            } finally {
                busy = false

                if (!ignore) {
                    setLoading(false)
                }
            }
        }

        loadTasks()

        const timer = setInterval(loadTasks, 10000)

        window.addEventListener('focus', loadTasks)

        return () => {
            ignore = true

            clearInterval(timer)

            window.removeEventListener('focus', loadTasks)
        }

    }, [busyId, refreshKey])

    const changeStatus = async (task, status) => {
        if (busyId !== null) return

        setUpdateError('')

        if (task.isBlocked || task.status === 'blocked') {
            setUpdateError(
                task.blockedReason ||
                'Complete the previous workflow stage first.'
            )

            return
        }

        if (MOVES[task.status]?.to !== status) {
            return
        }

        setBusyId(task.id)

        try {
            const updated = await updateTaskStatus(
                task.id,
                status
            )

            setTasks(prev =>
                prev.map(item =>
                    item.id === updated.id
                        ? updated
                        : item
                )
            )

        } catch (err) {
            setUpdateError(
                err.message || 'Could not update the task.'
            )

        } finally {
            setBusyId(null)
        }
    }

    const canDrop = col => {
        if (
            !dragging ||
            busyId !== null ||
            selectedTaskId !== null
        ) {
            return false
        }

        const task = tasks.find(
            item => item.id === dragging.id
        )

        return Boolean(
            task &&
            !task.isBlocked &&
            task.status !== 'blocked' &&
            MOVES[task.status]?.column === col.key
        )
    }

    const endDrag = () => {
        setDragging(null)
        setOverCol(null)
    }

    const handleDrop = (e, col) => {
        e.preventDefault()

        if (canDrop(col)) {
            const task = tasks.find(
                item => item.id === dragging.id
            )

            changeStatus(
                task,
                MOVES[task.status].to
            )
        }

        endDrag()
    }

    const openTaskDetails = taskId => {
        if (busyId !== null) return

        setSelectedTaskId(taskId)
    }

    const closeTaskDetails = () => {
        setSelectedTaskId(null)
        setRefreshKey(prev => prev + 1)
    }

    return (
        <div>

            {error && (
                <div className="mb-4 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() =>
                            setRefreshKey(prev => prev + 1)
                        }
                        className="cursor-pointer underline"
                    >
                        Retry
                    </button>

                </div>
            )}

            {updateError && (
                <p className="mb-3 text-sm text-[#b00020]">
                    {updateError}
                </p>
            )}

            {loading ? (
                <p className="text-sm text-[#3d3b66]/70">
                    Loading your tasks...
                </p>
            ) : (
                <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">

                    {COLUMNS.map(col => {
                        const items = sortTasks(
                            col.key,
                            tasks.filter(task =>
                                col.statuses.includes(task.status)
                            )
                        )

                        const droppable = canDrop(col)

                        const hovering =
                            droppable && overCol === col.key

                        return (
                            <section
                                key={col.key}
                                onDragOver={e => {
                                    if (droppable) {
                                        e.preventDefault()
                                        e.dataTransfer.dropEffect = 'move'
                                    }
                                }}
                                onDragEnter={() => {
                                    if (droppable) {
                                        setOverCol(col.key)
                                    }
                                }}
                                onDragLeave={e => {
                                    if (
                                        !(e.relatedTarget instanceof Node) ||
                                        !e.currentTarget.contains(e.relatedTarget)
                                    ) {
                                        setOverCol(null)
                                    }
                                }}
                                onDrop={e => handleDrop(e, col)}
                                className={`min-h-[460px] rounded-[2.5rem] border p-5 transition ${
                                    hovering
                                        ? 'border-[#6a5acd] bg-[#6a5acd]/10'
                                        : droppable
                                            ? 'border-dashed border-[#6a5acd]'
                                            : 'border-[#3B3A63]'
                                }`}
                            >

                                <header className="mb-5 flex items-center justify-between">

                                    <div className="flex items-center gap-2">

                                        <span className={`h-2 w-2 rounded-full ${col.dot}`} />

                                        <h3 className="text-lg font-bold text-black">
                                            {col.title}
                                        </h3>

                                    </div>

                                    <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${col.chip}`}>
                                        {items.length} {items.length === 1 ? 'Task' : 'Tasks'}
                                    </span>

                                </header>

                                <div className="flex flex-col gap-6">

                                    {items.length === 0 && (
                                        <p className="py-6 text-center text-xs text-[#3d3b66]/60">
                                            No tasks here.
                                        </p>
                                    )}

                                    {items.map((task, index) => (
                                        <TaskCard
                                            key={task.id}
                                            task={task}
                                            position={index + 1}
                                            total={items.length}
                                            busy={busyId === task.id}
                                            dragging={dragging?.id === task.id}
                                            onDragStart={() => setDragging(task)}
                                            onDragEnd={endDrag}
                                            onClick={() => openTaskDetails(task.id)}
                                        />
                                    ))}

                                </div>

                            </section>
                        )
                    })}

                </div>
            )}

            {selectedTaskId !== null &&
                createPortal(
                    <TaskDetailsModal
                        key={selectedTaskId}
                        taskId={selectedTaskId}
                        onClose={closeTaskDetails}
                    />,
                    document.body
                )
            }

        </div>
    )
}
