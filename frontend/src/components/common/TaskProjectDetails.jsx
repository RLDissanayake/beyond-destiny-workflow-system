
import {
    MdLock,
    MdCheckCircle,
    MdPersonOutline,
} from 'react-icons/md'

export default function TaskProjectDetails({
    task,
    previousTask,
}) {

    const isBlocked = task.status === 'blocked'

    const previousCompleted =
        previousTask?.status === 'completed'

    const eventDate = task.eventDate
        ? new Date(task.eventDate).toLocaleDateString(
            'en-GB',
            {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }
        )
        : 'Not available'

    return (

        <div className="mb-7 grid grid-cols-1 items-center gap-5 rounded-lg border border-gray-300 bg-white p-4 shadow-md sm:grid-cols-[120px_1fr_150px]">

            {/* Couple photograph */}

            <div className="flex h-[100px] w-[120px] items-center justify-center overflow-hidden rounded-md bg-[#F5F3EF]">

                {task.clientPhoto ? (

                    <img
                        src={task.clientPhoto}
                        alt="Couple"
                        className="h-full w-full object-cover"
                    />

                ) : (

                    <MdPersonOutline
                        className="text-5xl text-[#9290A5]"
                    />

                )}

            </div>

            {/* Project information */}

            <div className="space-y-3 text-xs">

                <div className="grid grid-cols-[85px_1fr] gap-2">

                    <span>Couple</span>

                    <span>
                        {task.coupleName ||
                            task.projectName ||
                            'Not available'}
                    </span>

                </div>

                <div className="grid grid-cols-[85px_1fr] gap-2">

                    <span>Project ID</span>

                    <span>
                        {task.projectId || '—'}
                    </span>

                </div>

                <div className="grid grid-cols-[85px_1fr] gap-2">

                    <span>Event Date</span>

                    <span className="text-[#3B3A63]">
                        {eventDate}
                    </span>

                </div>

            </div>

            {/* Previous task status */}

            <div className="flex min-h-[100px] flex-col items-center justify-center border-gray-300 sm:border-l sm:pl-4">

                {isBlocked ? (

                    <>

                        <div className="flex items-center gap-1 rounded-xl bg-[#D9D9D9] px-4 py-2 text-xs font-bold">

                            <MdLock className="text-[#6B7280]" />

                            Blocked

                        </div>

                        <p className="mt-4 text-center text-[9px] leading-relaxed text-gray-500">

                            This task will be available after
                            the previous task is completed.

                        </p>

                    </>

                ) : previousCompleted ? (

                    <div className="w-full rounded-lg border border-[#83D475] bg-[#EAF7E3] p-3">

                        <div className="flex items-center justify-center gap-2 text-center text-xs font-bold text-[#287A12]">

                            <MdCheckCircle className="shrink-0 text-xl" />

                            <span>
                                Previous task completed
                            </span>

                        </div>

                        <p className="mt-3 text-center text-[9px] leading-relaxed text-gray-500">

                            {previousTask.taskType} has been
                            completed by{' '}
                            {previousTask.assigneeName ||
                                'Unknown staff member'}.

                        </p>

                    </div>

                ) : (

                    <p className="text-center text-xs text-gray-500">

                        {previousTask
                            ? 'Previous task not completed'
                            : 'No previous task recorded'}

                    </p>

                )}

            </div>

        </div>

    )

}
