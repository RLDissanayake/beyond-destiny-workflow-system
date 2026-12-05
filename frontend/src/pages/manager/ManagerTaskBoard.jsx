import { useEffect, useState } from 'react'
import {
    MdCalendarMonth,
    MdLock,
    MdPlayCircleOutline,
    MdAutorenew,
    MdKeyboardArrowDown
} from 'react-icons/md'

import { getAllTasks, getStaffList } from '../../services/taskService'
import TaskDetailsModal from '../../components/common/TaskDetailsModal'

const PREVIEW_COUNT = 4

const PRIORITY_STYLES = {
    Urgent: 'bg-[#D34646]/30 text-[#b3261e]',
    High: 'bg-[#D34646]/20 text-[#D34646]',
    Medium: 'bg-[#555197]/20 text-[#555197]',
    Low: 'bg-[#75C9C9]/20 text-[#00C3D0]',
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
    },
]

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
    return (
        task.status !== 'completed' &&
        Boolean(task.deadline) &&
        new Date(task.deadline) < new Date()
    )
}

function sortTasks(key, list) {
    if (key === 'completed') {
        return [...list].sort((a, b) =>
            (b.completedAt || '').localeCompare(a.completedAt || '')
        )
    }

    return [...list].sort((a, b) =>
        (a.dueDate || '').localeCompare(b.dueDate || '')
    )
}

function Thumb({ photo, name }) {
    if (photo) {
        return (
            <img
                src={photo}
                alt={name}
                className="h-11 w-11 shrink-0 rounded-lg object-cover"
            />
        )
    }

    return (
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#b9b6c6] text-sm font-bold text-[#3d3b66]">
            {(name || 'Project').charAt(0)}
        </div>
    )
}

function TaskCard({ task, position, total, onClick }) {
    const overdue = isOverdue(task)
    const done = task.status === 'completed'
    const blocked = task.isBlocked || task.status === 'blocked'

    return (
        <article
            role="button"
            tabIndex={0}
            onClick={onClick}
            onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onClick()
                }
            }}
            title={
                task.assigneeName
                    ? `Assigned to ${task.assigneeName}`
                    : 'View task details'
            }
            className="cursor-pointer rounded-md bg-[#fcfaf5] p-4 shadow-[0_4px_8px_rgba(0,0,0,0.18)] transition hover:shadow-lg focus-visible:outline-2 focus-visible:outline-[#3B3A63]"
        >
            <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-bold text-black">
                    {task.taskType}
                </h4>

                {done ? (
                    <span className="rounded-full bg-[#76D23D]/20 px-3 py-0.5 text-[10px] font-bold text-[#2d8a38]">
                        Completed
                    </span>
                ) : (
                    <span
                        className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${
                            PRIORITY_STYLES[task.priority] ||
                            PRIORITY_STYLES.Medium
                        }`}
                    >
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

                    <p className="text-[10px] text-[#6b6e86]">
                        {task.assigneeName || 'Unassigned'}
                    </p>

                    <p className="text-[10px] font-semibold text-[#8a8a99]">
                        Task {position} of {total}
                    </p>
                </div>
            </div>

            <p
                className={`mt-3 flex items-center gap-2 text-[11px] font-semibold ${
                    overdue
                        ? 'text-[#b3261e]'
                        : 'text-[#6b6e86]'
                }`}
            >
                <MdCalendarMonth
                    className={`text-base ${
                        overdue ? '' : 'text-[#7a7d96]'
                    }`}
                />

                {done && !task.completedAt
                    ? 'Completion date unavailable'
                    : formatDate(
                        done ? task.completedAt : task.dueDate
                    )}

                {overdue && ' · Overdue'}
            </p>

            {task.status === 'in-progress' &&
                task.progress != null && (
                    <div className="mt-3 h-1.5 w-full rounded-full bg-[#3d3b66]/15">
                        <div
                            className="h-full rounded-full bg-[#3971B2]"
                            style={{ width: `${task.progress}%` }}
                        />
                    </div>
                )}

            {blocked && (
                <div className="mt-3 flex items-center gap-3 rounded-md bg-[#dcd9d4] px-3 py-2">
                    <MdLock className="shrink-0 text-lg text-[#6b7090]" />

                    <span className="text-xs font-bold text-black">
                        Blocked
                    </span>

                    <span className="h-5 w-px bg-[#7b7d8c]/50" />

                    <span className="text-[10px] font-semibold text-[#7b7d8c]">
                        {task.blockedReason ||
                            'Waiting for prerequisite'}
                    </span>
                </div>
            )}

            {task.status === 'not-started' && !blocked && (
                <div className="mt-3 flex h-8 w-fit items-center gap-2 rounded-md bg-[#ddd3e8] px-3 text-xs font-bold text-[#5b3a9d]">
                    <MdPlayCircleOutline className="text-lg" />
                    Pending
                </div>
            )}

            {task.status === 'in-progress' && (
                <div className="mt-3 flex h-8 w-fit items-center gap-2 rounded-md bg-[#3971B2]/20 px-3 text-xs font-bold text-[#3971B2]">
                    <MdAutorenew className="text-lg" />
                    In Progress
                </div>
            )}
        </article>
    )
}

export default function ManagerTaskBoard() {
    const [tasks, setTasks] = useState([])
    const [staff, setStaff] = useState([])
    const [assigneeId, setAssigneeId] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [expanded, setExpanded] = useState({})
    const [staffError, setStaffError] = useState('')
    const [selectedTaskId, setSelectedTaskId] = useState(null)

    useEffect(() => {
        let ignore = false

        getStaffList()
            .then(data => {
                if (!ignore) setStaff(data)
            })
            .catch(err => {
                if (!ignore) setStaffError(err.message)
            })

        return () => {
            ignore = true
        }
    }, [])

    useEffect(() => {
        let ignore = false
        let busy = false

        async function load() {
            if (busy) return

            busy = true

            try {
                const data = await getAllTasks({ assigneeId })

                if (!ignore) {
                    setTasks(data)
                    setError('')
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message)
                }
            } finally {
                busy = false

                if (!ignore) {
                    setLoading(false)
                }
            }
        }

        load()

        const timer = setInterval(load, 10000)

        window.addEventListener('focus', load)

        return () => {
            ignore = true
            clearInterval(timer)
            window.removeEventListener('focus', load)
        }
    }, [assigneeId])

    const changeFilter = value => {
        if (value === assigneeId) return

        setTasks([])
        setLoading(true)
        setAssigneeId(value)
    }

    const toggleExpanded = key => {
        setExpanded(prev => ({
            ...prev,
            [key]: !prev[key]
        }))
    }

    return (
        <div>
            <div className="mb-6 flex items-center gap-3">
                <label className="relative">
                    <select
                        value={assigneeId}
                        onChange={e => changeFilter(e.target.value)}
                        className="h-10 w-72 cursor-pointer appearance-none rounded-md border border-[#3B3A63]/60 bg-white px-4 pr-10 text-sm text-[#3B3A63] outline-none focus:border-[#3B3A63]"
                    >
                        <option value="">All Staff</option>

                        {staff.map(s => (
                            <option key={s.id} value={s.id}>
                                {s.name} ({s.staffType})
                            </option>
                        ))}
                    </select>

                    <MdKeyboardArrowDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xl text-[#3B3A63]" />
                </label>

                <button
                    type="button"
                    onClick={() => changeFilter('')}
                    disabled={!assigneeId}
                    className="h-10 cursor-pointer rounded-md bg-[#bdb9d1] px-5 text-sm font-semibold text-[#3B3A63] hover:bg-[#aaa6c3] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    Clear Filter
                </button>
            </div>

            {(error || staffError) && (
                <p className="mb-3 text-sm text-[#b00020]">
                    {[error, staffError].filter(Boolean).join(' — ')}
                </p>
            )}

            {loading ? (
                <p className="text-sm text-[#3d3b66]/70">
                    Loading tasks…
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

                        const isOpen = Boolean(expanded[col.key])

                        const visible = isOpen
                            ? items
                            : items.slice(0, PREVIEW_COUNT)

                        return (
                            <section
                                key={col.key}
                                className="flex min-h-[460px] flex-col rounded-[2.5rem] border border-[#3B3A63] p-5"
                            >
                                <header className="mb-5 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span
                                            className={`h-2 w-2 rounded-full ${col.dot}`}
                                        />

                                        <h3 className="text-lg font-bold text-black">
                                            {col.title}
                                        </h3>
                                    </div>

                                    <span
                                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${col.chip}`}
                                    >
                                        {items.length} Task
                                    </span>
                                </header>

                                <div className="flex flex-col gap-6">
                                    {items.length === 0 && (
                                        <p className="py-6 text-center text-xs text-[#3d3b66]/60">
                                            No tasks here.
                                        </p>
                                    )}

                                    {visible.map((task, i) => (
                                        <TaskCard
                                            key={task.id}
                                            task={task}
                                            position={i + 1}
                                            total={items.length}
                                            onClick={() =>
                                                setSelectedTaskId(task.id)
                                            }
                                        />
                                    ))}
                                </div>

                                {items.length > PREVIEW_COUNT && (
                                    <div className="mt-auto flex justify-center pt-6">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                toggleExpanded(col.key)
                                            }
                                            className="h-6 cursor-pointer rounded-full border border-[#3B3A63] px-5 text-[10px] font-semibold text-[#3B3A63] hover:bg-[#ece9e3]"
                                        >
                                            {isOpen
                                                ? 'Show Less'
                                                : 'View All'}
                                        </button>
                                    </div>
                                )}
                            </section>
                        )
                    })}
                </div>
            )}

            {selectedTaskId !== null && (
                <TaskDetailsModal
                    taskId={selectedTaskId}
                    onClose={() => setSelectedTaskId(null)}
                />
            )}
        </div>
    )
}