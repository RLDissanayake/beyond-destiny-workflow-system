
import { useState } from 'react'
import { MdClose } from 'react-icons/md'

export default function EditTaskTypeModal({
    task,
    onClose,
    onSave,
    mode = 'edit',
}) {

    const [form, setForm] = useState({

        title: task.title,
        description: task.description || '',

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

    const handleSubmit = async (e) => {

        e.preventDefault()

        if (saving) return

        setError('')

        if (!form.title.trim()) {

            setError('Task title is required.')
            return

        }

        setSaving(true)

        try {

            await onSave({

                title: form.title.trim(),
                description: form.description.trim(),

            })

        } catch (err) {

            setError(
               err.message || 'Could not save task type.'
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
                aria-labelledby="edit-task-heading"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[600px] overflow-hidden rounded-xl border border-[#3B3A63] bg-[#faf7f0] shadow-xl"
            >

                {/* Popup Header */}

                <div className="flex items-center justify-between bg-[#DDD8E3] px-6 py-4">

                    <h2
                        id="edit-task-heading"
                        className="text-lg font-bold text-[#3B3A63]"
                    >

                        {mode === 'create' ? 'Add New Task Type' : 'Edit Task Type'}

                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        aria-label="Close popup"
                        className="cursor-pointer text-xl text-[#3B3A63]"
                    >

                        <MdClose />

                    </button>

                </div>

                {/* Popup Form */}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6 text-[#3B3A63]"
                >

                    {error && (

                        <p
                            role="alert"
                            className="text-sm text-red-600"
                        >

                            {error}

                        </p>

                    )}

                    {/* Task Title */}

                    <div>

                        <label
                            htmlFor="edit-task-title"
                            className="mb-2 block text-sm font-semibold"
                        >

                            Task Title
                            <span className="text-red-600"> *</span>

                        </label>

                        <input
                            id="edit-task-title"
                            type="text"
                            name="title"
                            value={form.title}
                            onChange={handleChange}
                            placeholder="Enter Task Title"
                            disabled={saving}
                            required
                            className="w-full rounded-md border border-[#3B3A63]/50 bg-transparent px-4 py-3 text-sm outline-none focus:border-[#3B3A63]"
                        />

                    </div>

                    {/* Description */}

                    <div>

                        <label
                            htmlFor="edit-task-description"
                            className="mb-2 block text-sm font-semibold"
                        >

                            Description

                        </label>

                        <textarea
                            id="edit-task-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Enter Task Description"
                            rows={5}
                            disabled={saving}
                            className="w-full resize-none rounded-md border border-[#3B3A63]/50 bg-transparent px-4 py-3 text-sm outline-none focus:border-[#3B3A63]"
                        />

                    </div>

                    {/* Update Button */}

                    <div className="flex justify-end">

                        <button
                            type="submit"
                            disabled={saving}
                            className="cursor-pointer rounded-md bg-[#3B3A63] px-6 py-3 text-xs font-semibold text-white hover:bg-[#302F52] disabled:opacity-50"
                        >

                            {saving
                            ? 'Saving...'
                            : mode === 'create'
                            ? 'Create Task Type'
                            : 'Update Task Type'}
                        </button>

                    </div>

                </form>

            </div>

        </div>

    )

}
