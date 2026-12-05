
import { useState } from 'react'
import { MdClose } from 'react-icons/md'

const PRIORITIES = [
    {
        value: 'Low',
        style: 'bg-[#DCECE7] text-[#00B8C4]',
    },
    {
        value: 'Medium',
        style: 'bg-[#D8D4DF] text-[#514B91]',
    },
    {
        value: 'High',
        style: 'bg-[#F3D2CE] text-[#FF3333]',
    },
]

const inputClass =
    'w-full rounded-lg border border-[#3B3A63]/50 bg-[#faf7f0] px-4 py-3 text-sm text-[#3B3A63] shadow-[0_3px_4px_rgba(0,0,0,0.2)] outline-none focus:border-[#3B3A63]'

const labelClass =
    'mb-2 block text-sm font-medium text-[#3B3A63]'

export default function CreateTaskModal({
    onClose,
    onSave,
    staffList = [],
    taskTypes = [],
    deliverables = [],
}) {

    const [form, setForm] = useState({
        title: '',
        assignedTo: '',
        taskTypeId: '',
        dueDate: '',
        priority: '',
        description: '',
        deliverableId: '',
    })

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {

        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handlePriority = (priority) => {

        setForm((prev) => ({
            ...prev,
            priority,
        }))

    }

    const handleSubmit = async (e) => {

        e.preventDefault()

        if (saving) return

        setError('')

        if (!form.title.trim()) {
            setError('Task title is required.')
            return
        }

        if (!form.assignedTo) {
            setError('Please select a team member.')
            return
        }

        setSaving(true)

        try {

            await onSave({
                ...form,
                title: form.title.trim(),
                description: form.description.trim(),
            })

        } catch (err) {

            setError(
                err.message || 'Could not create task.'
            )

        } finally {

            setSaving(false)

        }

    }

    return (

        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => {
                if (!saving) onClose()
            }}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="create-task-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-[850px] overflow-y-auto rounded-lg border border-[#3B3A63] bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >

                <div className="flex items-center justify-between border-b border-[#3B3A63] bg-[#DDD8E3] px-7 py-6">

                    <h2
                        id="create-task-title"
                        className="text-xl font-semibold"
                    >
                        Create New Task
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close popup"
                        className="cursor-pointer text-2xl"
                    >
                        <MdClose />
                    </button>

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-7 p-7"
                >


                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-[1.6fr_1fr]">

                        <div>

                            <label
                                htmlFor="task-title"
                                className={labelClass}
                            >
                                Task Title
                                <span className="text-red-700"> *</span>
                            </label>

                            <input
                                id="task-title"
                                type="text"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="Enter Task Title"
                                className={inputClass}
                                required
                            />

                        </div>

                        <div>

                            <label
                                htmlFor="assigned-to"
                                className={labelClass}
                            >
                            Assign To
                            <span className="text-red-700"> *</span>
                            </label>

                            <select
                                id="assigned-to"
                                name="assignedTo"
                                value={form.assignedTo}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            >

                                <option value="">
                                    Select Team members
                                </option>

                                {staffList.map((staff) => (

                                    <option
                                        key={staff.id}
                                        value={staff.id}
                                    >
                                        {staff.name}
                                    </option>

                                ))}

                            </select>

                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">

                        <div>

                            <label
                                htmlFor="task-type"
                                className={labelClass}
                            >
                                Task Type
                            </label>

                            <select
                                id="task-type"
                                name="taskTypeId"
                                value={form.taskTypeId}
                                onChange={handleChange}
                                className={inputClass}
                            >

                                <option value="">
                                    Select Task Type
                                </option>

                                {taskTypes
                                    .filter((task) => task.isActive)
                                    .map((task) => (

                                        <option
                                            key={task.id}
                                            value={task.id}
                                        >
                                            {task.title}
                                        </option>

                                    ))}

                            </select>

                        </div>

                        <div>

                            <label
                                htmlFor="due-date"
                                className={labelClass}
                            >
                                Due Date
                            </label>

                            <input
                                id="due-date"
                                type="date"
                                name="dueDate"
                                value={form.dueDate}
                                onChange={handleChange}
                                className={inputClass}
                            />

                        </div>

                        <div>

                            <label className={labelClass}>
                                Priority
                            </label>

                            <div
                                role="group"
                                aria-label="Task priority"
                                className="flex flex-wrap items-center gap-2 py-2"
                            >

                                {PRIORITIES.map((priority) => (

                                    <button
                                        key={priority.value}
                                        type="button"
                                        aria-pressed={
                                            form.priority === priority.value
                                        }
                                        onClick={() =>
                                            handlePriority(priority.value)
                                        }
                                        className={`cursor-pointer rounded-lg px-3 py-2 text-[10px] font-bold transition
                                            ${priority.style}
                                            ${
                                                form.priority === priority.value
                                                    ? 'ring-2 ring-[#3B3A63]'
                                                    : ''
                                            }`}
                                    >
                                        {priority.value}
                                    </button>

                                ))}

                            </div>

                        </div>

                    </div>

                    <div>

                        <label
                            htmlFor="task-description"
                            className={labelClass}
                        >
                            Description
                        </label>

                        <textarea
                            id="task-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Enter Task Description"
                            rows={5}
                            className={`${inputClass} resize-none`}
                        />

                    </div>

                    <div>

                        <label
                            htmlFor="related-deliverable"
                            className={labelClass}
                        >
                            Related Deliverable
                        </label>

                        <select
                            id="related-deliverable"
                            name="deliverableId"
                            value={form.deliverableId}
                            onChange={handleChange}
                            className={inputClass}
                        >

                            <option value="">
                                Select Related Deliverable
                            </option>

                            {deliverables.map((deliverable) => (

                                <option
                                    key={deliverable.id}
                                    value={deliverable.id}
                                >
                                    {deliverable.name}
                                </option>

                            ))}

                        </select>

                    </div>

                    {error && (

                        <p
                            role="alert"
                            className="text-sm text-red-600"
                        >
                            {error}
                        </p>

                    )}

                    <div className="flex justify-end pt-5">

                        <button
                            type="submit"
                            disabled={saving}
                            className="cursor-pointer rounded-md bg-[#3B3A63] px-5 py-3 text-xs font-semibold text-white hover:bg-[#302F52] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? 'Creating...' : 'Create Task'}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    )
}
