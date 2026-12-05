
import {
    MdInventory2,
    MdNoteAdd,
    MdChat,
    MdDescription,
    MdPersonOutline,
    MdChevronRight,
    MdCheckCircle,
} from 'react-icons/md'

export default function BlockedTaskDetails({
    task,
    previousTask,
    onOpenInternalNote,
    onOpenChangeRequest,
    onOpenExcelSheet,
}) {

    const statusStyles = {
        'not-started': 'bg-gray-200 text-gray-600',
        'in-progress': 'bg-[#D8E5F8] text-[#306CB5]',
        'completed': 'bg-[#DCEFCF] text-green-700',
        'blocked': 'bg-gray-300 text-gray-700',
    }

    const statusLabels = {
        'not-started': 'Pending',
        'in-progress': 'In Progress',
        'completed': 'Completed',
        'blocked': 'Blocked',
    }

    const packageItems = task.packageItems || []

    const actions = [
        {
            title: 'Internal Note',
            description: 'View private notes and updates',
            icon: MdNoteAdd,
            iconBackground: 'bg-[#D4D1DF]',
            iconColor: 'text-[#3B3A63]',
            onClick: onOpenInternalNote,
        },
        {
            title: 'Client Change Request',
            description: 'Track client change request',
            icon: MdChat,
            iconBackground: 'bg-[#FFC5C5]',
            iconColor: 'text-[#990000]',
            onClick: onOpenChangeRequest,
        },
        {
            title: 'Upload Excel Sheet',
            description: 'View Excel files (Client Shared)',
            icon: MdDescription,
            iconBackground: 'bg-[#CDF5BC]',
            iconColor: 'text-[#217346]',
            onClick: onOpenExcelSheet,
        },
    ]

    return (

        <div className="space-y-7">

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {/* Package Details */}

                <div className="rounded-xl border border-[#9290B3] bg-white p-4 shadow-md">

                    <div className="mb-4 flex items-center gap-2 text-[#3B3A63]">

                        <MdInventory2 className="text-2xl" />

                        <h3 className="text-base font-bold">
                            Package Details
                        </h3>

                    </div>

                    {task.packageName && (

                        <p className="mb-3 text-xs font-semibold text-[#3B3A63]">

                            {task.packageName}

                        </p>

                    )}

                    <p className="mb-3 text-[10px] font-semibold text-[#3B3A63]">
                        PHOTOGRAPHY SERVICES INCLUDE
                    </p>

                    {task.packageDescription ? (

                        <p className="mb-4 text-xs leading-relaxed text-[#77758F]">

                            {task.packageDescription}

                        </p>

                    ) : (

                        <p className="mb-4 text-xs text-gray-400">
                            Package information not available.
                        </p>

                    )}

                    <p className="mb-3 text-[10px] font-semibold text-[#3B3A63]">
                        PACKAGE INCLUDED
                    </p>

                    {packageItems.length > 0 ? (

                        <div className="space-y-2">

                            {packageItems.map((item, index) => (

                                <div
                                    key={item.id || index}
                                    className="flex items-start gap-2"
                                >

                                    <MdCheckCircle className="shrink-0 text-green-600" />

                                    <span className="text-[10px] text-[#77758F]">

                                        {typeof item === 'string'
                                            ? item
                                            : item.description}

                                    </span>

                                </div>

                            ))}

                        </div>

                    ) : (

                        <p className="text-xs text-gray-400">
                            No package items available.
                        </p>

                    )}

                </div>

                {/* Task related actions */}

                <div className="space-y-3 rounded-xl border border-[#9290B3] bg-white p-4 shadow-md">

                    {actions.map((action) => {

                        const Icon = action.icon

                        return (

                            <button
                                key={action.title}
                                type="button"
                                onClick={action.onClick}
                                disabled={!action.onClick}
                                className="flex w-full items-center gap-3 rounded-md border border-[#C8C6D7] p-3 text-left text-[#3B3A63] enabled:cursor-pointer enabled:hover:bg-[#F5F3F8]"
                            >

                                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-md ${action.iconBackground}`}>

                                    <Icon className={`text-2xl ${action.iconColor}`} />

                                </div>

                                <div className="flex-1">

                                    <h4 className="text-sm font-semibold">

                                        {action.title}

                                    </h4>

                                    <p className="mt-1 text-[10px]">

                                        {action.description}

                                    </p>

                                </div>

                                <MdChevronRight className="shrink-0 text-2xl" />

                            </button>

                        )

                    })}

                </div>

            </div>

            {/* Task Dependency */}

            <div className="rounded-lg border border-gray-300 bg-white p-4 shadow-md">

                <h3 className="mb-4 text-base font-bold text-gray-500">
                    Task Dependency
                </h3>

                <div className="grid grid-cols-1 divide-y divide-gray-300 sm:grid-cols-3 sm:divide-x sm:divide-y-0">

                    {/* Previous Task */}

                    <div className="flex items-center gap-3 p-3">

                        <MdDescription className="shrink-0 text-2xl text-gray-500" />

                        <div>

                            <p className="text-xs text-gray-500">
                                Previous Task
                            </p>

                            <p className="mt-1 text-xs font-bold text-gray-600">

                                {previousTask?.title ||
                                    previousTask?.taskType ||
                                    'Not available'}

                            </p>

                        </div>

                    </div>

                    {/* Assigned staff member */}

                    <div className="flex items-center gap-3 p-3">

                        <MdPersonOutline className="shrink-0 text-2xl text-gray-500" />

                        <div>

                            <p className="text-xs text-gray-500">
                                Assigned to
                            </p>

                            <p className="mt-1 text-xs font-bold text-gray-600">

                                {previousTask?.assigneeName ||
                                    'Not available'}

                            </p>

                        </div>

                    </div>

                    {/* Previous task status */}

                    <div className="flex flex-col items-center justify-center gap-2 p-3">

                        <p className="text-center text-xs text-gray-500">
                            Previous task status
                        </p>

                        <span className={`rounded-full px-4 py-1 text-[10px] font-semibold ${statusStyles[previousTask?.status] || 'bg-gray-200 text-gray-600'}`}>

                            {statusLabels[previousTask?.status] ||
                                'Not available'}

                        </span>

                    </div>

                </div>

            </div>

        </div>

    )

}
