
export default function OngoingTaskDetails({
    workflow = [],
    progress = 0,
}) {

    const progressValue = Math.min(
        100,
        Math.max(0, Number(progress) || 0)
    )

    const stageNames = {
        'Filtering': 'Filtering',
        'Photo Selection': 'Selecting',
        'Editing': 'Editing',
        'Photo Retouching': 'Retouching',
        'Album Design': 'Album',
    }

    const statusLabels = {
        'completed': 'Completed',
        'in-progress': 'In Progress',
        'not-started': 'Pending',
        'blocked': 'Blocked',
    }

    const statusStyles = {
        'completed': 'bg-[#E0F2D4] text-[#287A12]',
        'in-progress': 'bg-[#D8E5F8] text-[#306CB5]',
        'not-started': 'bg-[#E8D6FA] text-[#7952A0]',
        'blocked': 'bg-gray-200 text-gray-600',
    }

    const circleStyles = {
        'completed': 'bg-[#ADACBA]',
        'in-progress': 'bg-[#D4D2E2]',
        'not-started': 'bg-[#F7F5EF]',
        'blocked': 'bg-[#F7F5EF]',
    }

    return (

        <div className="mt-7">

            {/* Task progress heading */}

            <div className="mb-6 flex items-center justify-between">

                <h3 className="text-base font-bold">
                    Task Progress
                </h3>

                <span className="text-base font-bold">
                    {progressValue}%
                </span>

            </div>

            {/* Progress bar */}

            <div
                role="progressbar"
                aria-label="Task progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progressValue}
                className="h-3 w-full overflow-hidden rounded-full bg-[#D9D9D9]"
            >

                <div
                    className="h-full rounded-full bg-[#9290A5] transition-all duration-300"
                    style={{
                        width: `${progressValue}%`,
                    }}
                />

            </div>

            {/* Workflow stages */}

            <div className="mt-8 overflow-x-auto pb-4">

                <div
                    className="flex items-start"
                    style={{
                        minWidth: `${workflow.length * 100}px`,
                    }}
                >

                    {workflow.map((stage, index) => {

                        const isCompleted =
                            stage.status === 'completed'

                        return (

                            <div
                                key={stage.id}
                                className="relative flex flex-1 flex-col items-center"
                            >

                                {/* Connecting line */}

                                {index < workflow.length - 1 && (

                                    <div
                                        className={`absolute left-1/2 top-[29px] h-[2px] w-full ${
                                            isCompleted
                                                ? 'bg-[#3B3A63]'
                                                : 'bg-[#D9D9D9]'
                                        }`}
                                    />

                                )}

                                {/* Workflow circle */}

                                <div className="relative z-10 flex h-[60px] w-[60px] items-center justify-center rounded-full border-[3px] border-[#3B3A63] bg-white p-[5px]">

                                    <div
                                        className={`h-full w-full rounded-full border border-[#ADACBA] ${
                                            circleStyles[stage.status] ||
                                            'bg-[#F7F5EF]'
                                        }`}
                                    />

                                </div>

                                {/* Stage name */}

                                <p className="mt-4 px-1 text-center text-[11px] font-semibold text-[#9290A5]">

                                    {index + 1}.{' '}

                                    {stageNames[stage.taskType] ||
                                        stage.title ||
                                        stage.taskType}

                                </p>

                                {/* Stage status */}

                                <span
                                    className={`mt-5 rounded-md px-2 py-1 text-center text-[9px] ${
                                        statusStyles[stage.status] ||
                                        'bg-gray-200 text-gray-600'
                                    }`}
                                >

                                    {statusLabels[stage.status] ||
                                        'Unknown'}

                                </span>

                            </div>

                        )

                    })}

                </div>

            </div>

        </div>

    )

}
