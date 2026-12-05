import { useEffect, useState } from 'react'

import EditTaskTypeModal from '../../components/manager/EditTaskTypeModal'
import DeleteConfirmModal from '../../components/common/DeleteConfirmModal'

import {
    MdAdd,
    MdEdit,
    MdDeleteOutline
} from 'react-icons/md'

import {
    getTaskTypes,
    createTaskType,
    updateTaskTypeActive,
    updateTaskType,
    deleteTaskType
} from '../../services/taskSetupService'

const COLS = 'grid-cols-[1.2fr_3.5fr_1fr_1fr]'

export default function TaskType() {

    const [rows, setRows] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [updatingId, setUpdatingId] = useState(null)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')
    const [editingTask, setEditingTask] = useState(null)
    const [deletingTask, setDeletingTask] = useState(null)

    useEffect(() => {

        let ignore = false

        getTaskTypes()
            .then(data => {
                if (!ignore) {
                    setRows(data.tasks)
                    setError('')
                }
            })
            .catch(err => {
                if (!ignore) {
                    setError(err.message)
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoading(false)
                }
            })

        return () => {
            ignore = true
        }

    }, [])

    useEffect(() => {

        if (!successMessage) return

        const timer = setTimeout(() => {
            setSuccessMessage('')
        }, 3000)

        return () => clearTimeout(timer)

    }, [successMessage])

    const handleCreateTask = async data => {

        setError('')

        const newTask = await createTaskType(data)

        setRows(prev => [...prev, newTask])

        setShowCreateModal(false)

        setSuccessMessage('Task Type Created Successfully!')

    }

    const handleEditTask = async data => {

        if (!editingTask) return

        setError('')

        const updatedTask = await updateTaskType(
            editingTask.id,
            data
        )

        setRows(prev =>
            prev.map(task =>
                task.id === updatedTask.id
                    ? updatedTask
                    : task
            )
        )

        setEditingTask(null)

        setSuccessMessage('Task Type Updated Successfully!')

    }

    const handleDeleteTask = async () => {

        if (!deletingTask) return

        setError('')

        try {

            await deleteTaskType(deletingTask.id)

            setRows(prev =>
                prev.filter(task =>
                    task.id !== deletingTask.id
                )
            )

            setSuccessMessage('Task Type Deleted Successfully!')

        } catch (err) {

            setError(err.message)

        } finally {

            setDeletingTask(null)

        }

    }

    const handleToggleActive = async task => {

        setUpdatingId(task.id)
        setError('')

        try {

            const updatedTask = await updateTaskTypeActive(
                task.id,
                !task.isActive
            )

            setRows(prev =>
                prev.map(item =>
                    item.id === task.id
                        ? updatedTask
                        : item
                )
            )

            setSuccessMessage(
                updatedTask.isActive
                    ? 'Task Type Activated Successfully!'
                    : 'Task Type Deactivated Successfully!'
            )

        } catch (err) {

            setError(err.message)

        } finally {

            setUpdatingId(null)

        }

    }

    return (

        <section className="min-h-[500px] bg-[#faf7f0] p-6 text-[#3B3A63]">

            {successMessage && (

                <div
                    role="status"
                    className="fixed left-1/2 top-6 z-[60] -translate-x-1/2 rounded-lg bg-[#D5DFE8] px-10 py-4 text-center text-sm font-semibold text-[#3B3A63] shadow-md"
                >
                    {successMessage}
                </div>

            )}

            <div className="flex items-center justify-between">

                <h2 className="text-xl font-bold">
                    Task Types
                </h2>

                <button
                    type="button"
                    disabled={loading}
                    onClick={() => {
                        setError('')
                        setShowCreateModal(true)
                    }}
                    className="flex cursor-pointer items-center gap-1 rounded-md bg-[#3B3A63] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
                >
                    <MdAdd className="text-sm" />

                    Add New

                </button>

            </div>

            {error && (

                <p
                    role="alert"
                    className="mt-4 text-sm text-red-600"
                >
                    {error}
                </p>

            )}

            <div className="mt-16 overflow-x-auto rounded-lg border border-[#3B3A63]/50 shadow-[0_3px_4px_rgba(0,0,0,0.25)]">

                <div className="min-w-[650px]">

                    <div
                        className={`grid ${COLS} items-center border-b border-[#3B3A63]/30 px-6 py-3 text-center text-sm font-bold`}
                    >
                        <div>Task Type</div>
                        <div>Description</div>
                        <div>Active</div>
                        <div>Action</div>
                    </div>

                    {loading && (

                        <p className="py-8 text-center text-sm">
                            Loading task types...
                        </p>

                    )}

                    {!loading && rows.length === 0 && !error && (

                        <p className="py-8 text-center text-sm">
                            No task types found.
                        </p>

                    )}

                    {!loading && rows.map(task => (

                        <div
                            key={task.id}
                            className={`grid ${COLS} min-h-[80px] items-center gap-4 border-b border-[#3B3A63]/20 px-6 py-5 last:border-b-0`}
                        >

                            <div className="break-words text-sm">
                                {task.title}
                            </div>

                           <div className="break-words text-center text-xs tracking-wide">
                            {task.description || '—'}
                            </div>

                            <div className="flex justify-center">

                                <button
                                    type="button"
                                    role="switch"
                                    aria-checked={task.isActive}
                                    aria-label={`Active status for ${task.title}`}
                                    disabled={updatingId !== null}
                                    onClick={() => handleToggleActive(task)}
                                    className={`relative h-[18px] w-[30px] cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed ${
                                        task.isActive
                                            ? 'bg-[#35DC00]'
                                            : 'bg-gray-400'
                                    }`}
                                >

                                    <span
                                        className={`absolute left-[2px] top-[2px] h-[14px] w-[14px] rounded-full bg-white transition-transform ${
                                            task.isActive
                                                ? 'translate-x-[12px]'
                                                : 'translate-x-0'
                                        }`}
                                    />

                                </button>

                            </div>

                            <div className="flex items-center justify-center gap-4">

                                <button
                                    type="button"
                                    onClick={() => setEditingTask(task)}
                                    aria-label={`Edit ${task.title}`}
                                    disabled={updatingId !== null}
                                    className="cursor-pointer text-[#3B3A63]"
                                >
                                    <MdEdit className="text-lg" />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setDeletingTask(task)}
                                    aria-label={`Delete ${task.title}`}
                                    disabled={updatingId !== null}
                                    className="cursor-pointer text-[#990000]"
                                >
                                    <MdDeleteOutline className="text-lg" />
                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            </div>

            {showCreateModal && (

                <EditTaskTypeModal
                    key="create-task-type"
                    mode="create"
                    task={{
                        title: '',
                        description: ''
                    }}
                    onClose={() => setShowCreateModal(false)}
                    onSave={handleCreateTask}
                />

            )}

            {editingTask && (

                <EditTaskTypeModal
                    key={editingTask.id}
                    task={editingTask}
                    onClose={() => setEditingTask(null)}
                    onSave={handleEditTask}
                />

            )}

            {deletingTask && (

                <DeleteConfirmModal
                    title="Delete Task Type"
                    itemName={deletingTask.title}
                    onClose={() => setDeletingTask(null)}
                    onConfirm={handleDeleteTask}
                />

            )}

        </section>

    )

}