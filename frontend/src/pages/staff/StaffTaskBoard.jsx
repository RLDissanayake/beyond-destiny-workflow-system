import { useEffect, useState } from 'react'
import { MdCalendarMonth, MdLock, MdPlayCircleOutline, MdAutorenew } from 'react-icons/md'
import {
    getMyTasks,
    updateTaskStatus,
    getMockStaffId, // MOCK: remove later
    setMockStaffId, // MOCK: remove later
} from '../../services/taskService'
import { MOCK_STAFF } from '../../data/tasks' // MOCK: remove later
import TaskDetailsModal from '../../components/common/TaskDetailsModal'

const PRIORITY_STYLES = {
    High: 'bg-[#D34646]/20 text-[#D34646]',
    Medium: 'bg-[#555197]/20 text-[#555197]',
    Low: 'bg-[#75C9C9]/20 text-[#00C3D0]',
}

const COLUMNS = [
    { key: 'pending', title: 'Pending', statuses: ['not-started', 'blocked'], dot: 'bg-[#DC9A36]', chip: 'bg-[#DC9A36]/20 text-[#DC9A36]' },
    { key: 'in-progress', title: 'In Progress', statuses: ['in-progress'], dot: 'bg-[#3971B2]', chip: 'bg-[#3971B2]/20 text-[#3971B2]' },
    { key: 'completed', title: 'Completed', statuses: ['completed'], dot: 'bg-[#76D23D]', chip: 'bg-[#76D23D]/20 text-[#76D23D]' },
]


const MOVES = {
    'not-started': { to: 'in-progress', column: 'in-progress' },
    'in-progress': { to: 'completed', column: 'completed' },
}

function formatDate(iso) {
    return new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })
}

function isOverdue(task) {
    return task.status !== 'completed' && new Date(`${task.dueDate}T23:59:59`) < new Date()
}

function sortTasks(key, list) {

    if (key === 'completed') {
        return [...list].sort((a, b) =>
            (b.completedAt || '').localeCompare(a.completedAt || '')
        )
    }

    return [...list].sort((a, b) =>
        (a.dueDate || '9999-12-31').localeCompare(
            b.dueDate || '9999-12-31'
        )
    )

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
        {name.charAt(0)}
    </div>
    )
}

function TaskCard({ task, position, total, busy, dragging, onDragStart, onDragEnd,onClick }) {
    const overdue = isOverdue(task)
    const done = task.status === 'completed'
    const draggable = Boolean(MOVES[task.status]) && !busy
    const canOpenDetails =
    task.status === 'blocked' ||
    task.status === 'in-progress'

    return (
        <article
    draggable={draggable}

    role={canOpenDetails ? 'button' : undefined}

    tabIndex={canOpenDetails ? 0 : undefined}

    onClick={() => {
        if (canOpenDetails && !dragging && !busy) {
            onClick(task)
        }
    }}

    onKeyDown={(e) => {
        if (
            canOpenDetails &&
            !dragging &&
            !busy &&
            (e.key === 'Enter' || e.key === ' ')
        ) {
            e.preventDefault()
            onClick(task)
        }
    }}

    onDragStart={(e) => {
        e.dataTransfer.effectAllowed = 'move'
        e.dataTransfer.setData('text/plain', task.id)
        onDragStart()
    }}

    onDragEnd={onDragEnd}

    className={`rounded-md bg-[#fcfaf5] p-4 shadow-[0_4px_8px_rgba(0,0,0,0.18)] transition ${
        canOpenDetails
            ? 'cursor-pointer'
            : draggable
                ? 'cursor-grab active:cursor-grabbing'
                : ''
    } ${
        dragging || busy ? 'opacity-40' : ''
    }`}
>
        <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-bold text-black">{task.taskType}</h4>
        {done ? (
            <span className="rounded-full bg-[#d4efcf] px-3 py-0.5 text-[10px] font-bold text-[#2d8a38]">
            Completed
            </span>
        ) : (
            <span className={`rounded-full px-3 py-0.5 text-[10px] font-bold ${PRIORITY_STYLES[task.priority]}`}>
            {task.priority}
            </span>
        )}
        </div>

        <div className="mt-3 flex items-center gap-3">
        <Thumb photo={task.clientPhoto} name={task.projectName} />
        <div>
            <p className="text-xs font-bold text-[#3d3b66]">{task.projectName}</p>
            <p className="text-[10px] font-semibold text-[#8a8a99]">
            Task {position} of {total}
            </p>
        </div>
        </div>
        
        <p
        className={`mt-3 flex items-center gap-2 text-[11px] font-semibold ${
            overdue ? 'text-[#b3261e]' : 'text-[#6b6e86]'
        }`}
        >
        <MdCalendarMonth className={`text-base ${overdue ? '' : 'text-[#7a7d96]'}`} />
        {formatDate(done ? task.completedAt || task.dueDate : task.dueDate)}
        {overdue && ' · Overdue'}
        </p>

        {task.status === 'in-progress' && task.progress != null && (
            <div className="mt-3 h-1.5 w-full rounded-full bg-[#3d3b66]/15">
            <div className="h-full rounded-full bg-[#4a7bd8]" style={{ width: `${task.progress}%` }} />
        </div>
        )}
        
        {task.status === 'blocked' && (
        <div className="mt-3 flex items-center gap-3 rounded-md bg-[#dcd9d4] px-3 py-2">
            <MdLock className="shrink-0 text-lg text-[#6b7090]" />
            <span className="text-xs font-bold text-black">Blocked</span>
            <span className="h-5 w-px bg-[#7b7d8c]/50" />
            <span className="text-[10px] font-semibold text-[#7b7d8c]">{task.blockedReason}</span>
        </div>
        )}
        
        {task.status === 'not-started' && (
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
    const [selectedTask, setSelectedTask] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [busyId, setBusyId] = useState(null)
    const [dragging, setDragging] = useState(null) 
    const [overCol, setOverCol] = useState(null) 
    const [mockId, setMockId] = useState(getMockStaffId()) // MOCK: remove later
    
    useEffect(() => {
    let ignore = false
    getMyTasks()
        .then((data) => {
            if (ignore) return
            setTasks(data)
            setError('')
        })
        .catch((err) => {
            if (!ignore) setError(err.message)
        })
        .finally(() => {
            if (!ignore) setLoading(false)
        })
        return () => {
            ignore = true
    }
  }, [mockId]) // MOCK: change to [] when the mock switcher is removed

    const changeStatus = async (task, status) => {
        setBusyId(task.id)
        try {
            const updated = await updateTaskStatus(task.id, status)
            setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
            setError('')
    } catch (err) {
        setError(err.message)
    } finally {
        setBusyId(null)
    }
    }

    const canDrop = (col) => Boolean(dragging && MOVES[dragging.status]?.column === col.key)

    const endDrag = () => {
        setDragging(null)
        setOverCol(null)
    }

    const handleDrop = (e, col) => {
        e.preventDefault()
            if (dragging && canDrop(col)) {
            changeStatus(dragging, MOVES[dragging.status].to)
    }
    endDrag()
    }

    return (
    <div>
      {/* MOCK START: delete this block when the backend is ready */}
        <div className="mb-4 flex items-center gap-2 text-xs text-[#3d3b66]">
        <span>Viewing as (mock):</span>
        <select
        value={mockId}
        onChange={(e) => {
            setMockStaffId(e.target.value)
            setLoading(true)
            setMockId(e.target.value)
        }}
            className="h-7 rounded border border-[#3d3b66]/50 bg-white px-2 text-xs"
        >
            {MOCK_STAFF.map((emp) => (
            <option key={emp.id} value={emp.id}>
                {emp.name} ({emp.staffType})
            </option>
        ))}
        </select>
        </div>
      {/* MOCK END */}


        {error && <p className="mb-3 text-sm text-[#b00020]">{error}</p>}

        {loading ? (
        <p className="text-sm text-[#3d3b66]/70">Loading your tasks…</p>
    ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {COLUMNS.map((col) => {
            const items = sortTasks(col.key, tasks.filter((t) => col.statuses.includes(t.status)))
            const droppable = canDrop(col)
            const hovering = droppable && overCol === col.key

            return (
                <section
                key={col.key}
                onDragOver={(e) => {
                    if (droppable) {
                    e.preventDefault()
                    e.dataTransfer.dropEffect = 'move'
                    }
                }}
                onDragEnter={() => droppable && setOverCol(col.key)}
                onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setOverCol(null)
                }}
                onDrop={(e) => handleDrop(e, col)}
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
                    <h3 className="text-lg font-bold text-black">{col.title}</h3>
                </div>
                    <span className={`rounded-full px-3 py-1 text-[11px] font-bold ${col.chip}`}>
                    {items.length} Task
                    </span>
                </header>

                <div className="flex flex-col gap-6">
                    {items.length === 0 && (
                    <p className="py-6 text-center text-xs text-[#3d3b66]/60">No tasks here.</p>
                    )}
                    {items.map((task, i) => (
                    <TaskCard
                    key={task.id}
                    task={task}
                    position={i + 1}
                    total={items.length}
                    busy={busyId === task.id}
                    dragging={dragging?.id === task.id}
                    onDragStart={() => setDragging(task)}
                    onDragEnd={endDrag}
                    onClick={(task) => setSelectedTask(task)}
                    />
                    ))}
                </div>
            </section>
            )
        })}
        </div>
    )}

    {selectedTask && (
        <TaskDetailsModal
            key={selectedTask.id}
            taskId={selectedTask.id}
            onClose={() => setSelectedTask(null)}
        />
    )}

    </div>
)
}