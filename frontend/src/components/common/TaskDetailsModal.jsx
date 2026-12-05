
import { useEffect, useState } from 'react'
import { MdClose, MdPlayCircleOutline } from 'react-icons/md'

import { getTaskDetails } from '../../services/taskService'
import TaskProjectDetails from './TaskProjectDetails'
import BlockedTaskDetails from './BlockedTaskDetails'
import OngoingTaskDetails from './OngoingTaskDetails'

export default function TaskDetailsModal({
    taskId,
    onClose,
}) {

    const [details, setDetails] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {

        let ignore = false

        getTaskDetails(taskId)

            .then((data) => {

                if (ignore) return

                setDetails(data)
                setError('')

            })

            .catch((err) => {

                if (ignore) return

                setError(
                    err.message || 'Could not load task details.'
                )

            })

            .finally(() => {

                if (!ignore) {
                    setLoading(false)
                }

            })

        return () => {
            ignore = true
        }

    }, [taskId])

    const task = details?.task

    const isBlocked = task?.status === 'blocked'

    const isOngoing = task?.status === 'in-progress'

    return (

        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="task-details-title"
                onClick={(e) => e.stopPropagation()}
                className="relative max-h-[90vh] w-full max-w-[750px] overflow-y-auto rounded-lg bg-white p-7 text-black shadow-xl"
            >

                {/* Close button */}

                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close task details"
                    className="absolute right-5 top-5 cursor-pointer text-2xl text-black"
                >
                    <MdClose />
                </button>

                {/* Loading */}

                {loading && (
                    <p className="py-10 text-center text-sm text-gray-500">
                        Loading task details...
                    </p>
                )}

                {/* Error */}

                {!loading && error && (
                    <p className="py-10 text-center text-sm text-red-600">
                        {error}
                    </p>
                )}

                {/* Task details */}

                {!loading && !error && task && (

                    <>

                        {/* Task heading */}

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
{/* ONGOING TASK CONTENT */}

{isOngoing && (

    <OngoingTaskDetails
        workflow={details.workflow}
        progress={details.progress}
    />

)}

                       {/* Footer buttons */}


{/* Footer buttons */}

{isOngoing ? (

    <div className="mt-12 flex flex-wrap items-center justify-between gap-4">

        <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#7D79A5] px-5 py-2 text-sm font-semibold text-[#7D79A5]"
        >
            Close
        </button>

        <div className="flex flex-wrap gap-4">

            <button
                type="button"
                disabled
                className="rounded-xl border border-[#7D79A5] px-5 py-2 text-sm font-semibold text-[#7D79A5]"
            >
                Update Progress
            </button>

            <button
                type="button"
                disabled
                className="rounded-xl bg-[#7D79A5] px-8 py-2 text-sm font-semibold text-white"
            >
                Completed
            </button>

        </div>

    </div>

) : (

    <div className="mt-6 flex justify-end gap-4">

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

        <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-[#7D79A5] px-6 py-2 text-sm font-semibold text-[#7D79A5]"
        >
            Close
        </button>

    </div>

)}


                    </>

                )}

            </div>

        </div>

    )

}
