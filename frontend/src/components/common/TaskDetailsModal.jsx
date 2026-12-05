import { useEffect, useState } from 'react'
import { MdClose, MdPlayCircleOutline } from 'react-icons/md'

import {
    getTaskDetails,
    updateTaskStatus
} from '../../services/taskService'

import TaskProjectDetails from './TaskProjectDetails'
import BlockedTaskDetails from './BlockedTaskDetails'
import OngoingTaskDetails from './OngoingTaskDetails'

export default function TaskDetailsModal({
    taskId,
    onClose,
    onUpdated
}) {
    const [details, setDetails] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [updating, setUpdating] = useState(false)

    useEffect(() => {
        let ignore = false

        setLoading(true)
        setDetails(null)
        setError('')

        getTaskDetails(taskId)
            .then(data => {
                if (!ignore) setDetails(data)
            })
            .catch(err => {
                if (!ignore) {
                    setError(
                        err.message || 'Could not load task details.'
                    )
                }
            })
            .finally(() => {
                if (!ignore) setLoading(false)
            })

        return () => {
            ignore = true
        }
    }, [taskId])

    const task = details?.task

    const isBlocked =
        task?.isBlocked || task?.status === 'blocked'

    const isOngoing = task?.status === 'in-progress'

    const isPending =
        task?.status === 'not-started' && !isBlocked

    const canUpdate =
        details?.canUpdate && !isBlocked

    const statusLabels = {
        'not-started': 'Pending',
        'in-progress': 'In Progress',
        'completed': 'Completed',
        'blocked': 'Blocked'
    }

    const changeStatus = async status => {
        if (!canUpdate || updating) return

        setUpdating(true)
        setError('')

        try {
            const updatedTask = await updateTaskStatus(
                taskId,
                status
            )

            onUpdated?.(updatedTask)
            onClose()

        } catch (err) {
            setError(
                err.message || 'Could not update task.'
            )
        } finally {
            setUpdating(false)
        }
    }

    const closeModal = () => {
        if (!updating) onClose()
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={closeModal}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="task-details-title"
                onClick={e => e.stopPropagation()}
                className="relative max-h-[90vh] w-full max-w-[750px] overflow-y-auto rounded-lg bg-white p-7 text-black shadow-xl"
            >
                <button
                    type="button"
                    onClick={closeModal}
                    disabled={updating}
                    aria-label="Close task details"
                    className="absolute right-5 top-5 cursor-pointer text-2xl text-black"
                >
                    <MdClose />
                </button>

                {loading && (
                    <p className="py-10 text-center text-sm text-gray-500">
                        Loading task details...
                    </p>
                )}

                {error && (
                    <p className="my-4 text-center text-sm text-red-600">
                        {error}
                    </p>
                )}

                {!loading && task && (
                    <>
                        <div className="mb-4 pr-8">
                            <h2
                                id="task-details-title"
                                className="text-3xl font-bold"
                            >
                                {task.title || task.taskType}
                            </h2>

                            <p className="mt-2 text-sm font-semibold text-gray-500">
                                Task {details.taskPosition} of {details.totalTasks}
                            </p>

                            <p className="mt-2 text-sm text-[#3B3A63]">
                                Status: {isBlocked
                                    ? 'Blocked'
                                    : statusLabels[task.status]}
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                Assigned to: {task.assigneeName || 'Not assigned'}
                            </p>
                        </div>

                        <TaskProjectDetails
                            task={task}
                            previousTask={details.previousTask}
                        />

                        {isBlocked && (
                            <BlockedTaskDetails
                                task={task}
                                previousTask={details.previousTask}
                            />
                        )}
                        <div className="my-6 rounded-lg border border-[#C8C6D7] bg-[#FAF8F3] p-5">

    <h3 className="mb-4 text-lg font-bold text-[#3B3A63]">
        Package Details
    </h3>

    <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm font-semibold text-[#3B3A63]">
            Selected Package:
        </span>

        <span className="rounded-md bg-[#D4D1DF] px-3 py-1 text-sm font-semibold text-[#3B3A63]">
            {task.packageName || 'Package not available'}
        </span>
    </div>

    {task.packageDescription && (
        <p className="mt-3 text-sm text-[#6B6E86]">
            {task.packageDescription}
        </p>
    )}

    {task.packageItems?.length > 0 && (
        <div className="mt-4">
            <h4 className="mb-2 text-sm font-semibold text-[#3B3A63]">
                Package Inclusions
            </h4>

            <ul className="space-y-2">
                {task.packageItems.map((item, index) => (
                    <li
                        key={index}
                        className="flex items-start gap-2 text-sm text-[#3B3A63]"
                    >
                        <span className="font-bold text-green-600">
                            ✓
                        </span>

                        <span className="whitespace-pre-line">
                            {item}
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    )}

</div>
                        <OngoingTaskDetails
                            workflow={details.workflow}
                            progress={details.progress}
                        />

                        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={updating}
                                className="cursor-pointer rounded-xl border border-[#7D79A5] px-6 py-2 text-sm font-semibold text-[#7D79A5]"
                            >
                                Close
                            </button>

                            {canUpdate && isPending && (
                                <button
                                    type="button"
                                    disabled={updating}
                                    onClick={() => changeStatus('in-progress')}
                                    className="flex cursor-pointer items-center gap-2 rounded-xl bg-[#7D79A5] px-6 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    <MdPlayCircleOutline className="text-xl" />

                                    {updating ? 'Updating...' : 'Start Task'}
                                </button>
                            )}

                            {canUpdate && isOngoing && (
                                <button
                                    type="button"
                                    disabled={updating}
                                    onClick={() => changeStatus('completed')}
                                    className="cursor-pointer rounded-xl bg-[#7D79A5] px-8 py-2 text-sm font-semibold text-white disabled:opacity-50"
                                >
                                    {updating ? 'Updating...' : 'Mark as Completed'}
                                </button>
                            )}

                            {isBlocked && (
                                <button
                                    type="button"
                                    disabled
                                    className="flex cursor-not-allowed items-center gap-2 rounded-xl bg-[#C4C7CC] px-6 py-2 text-sm font-semibold text-[#6B7280]"
                                >
                                    <MdPlayCircleOutline className="text-xl" />
                                    Start Task
                                </button>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}