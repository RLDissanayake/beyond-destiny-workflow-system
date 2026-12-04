import { useState } from 'react'
import {
    MdClose,
    MdAddCircle,
    MdEdit,
    MdCheck,
    MdSave,
} from 'react-icons/md'

// Available status colors

const STATUS_COLORS = [
    { name: 'Grey', value: '#A8A7A4' },
    { name: 'Indigo', value: '#9290C3' },
    { name: 'Yellow', value: '#F4CF7B' },
    { name: 'Purple', value: '#C2A4DC' },
    { name: 'Pink', value: '#EFACC5' },
    { name: 'Green', value: '#82F397' },
    { name: 'Red', value: '#FA8582' },
]

// Temporary task states

const TASK_STATES = [
    'Not Started',
    'In Progress',
    'Blocked',
    'Completed',
]

const inputClass =
    'w-full rounded-md border border-[#3B3A63]/60 bg-transparent px-3 py-2 text-sm text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/40 focus:border-[#3B3A63]'

const labelClass =
    'mb-2 block text-sm font-medium text-[#3B3A63]'

export default function AddStatusModal({
    onClose,
    onSave,
    statusData = null,
}) {

    const isEdit = statusData !== null

    // Form state

    const [form, setForm] = useState({
        name: statusData?.name || '',
        color: statusData?.color || '',
        description: statusData?.description || '',
        defaultTaskState:
            statusData?.defaultTaskState || '',
        isActive: statusData?.isActive ?? true,
    })

    // Saving and error states

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    // Handle input changes

    const handleChange = (e) => {
        const {
            name,
            value,
            type,
            checked,
        } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox'
                ? checked
                : value,
        }))
    }

    // Handle color selection

    const handleColorSelect = (color) => {
        setForm((prev) => ({
            ...prev,
            color,
        }))
    }

    // Close popup

    const handleClose = () => {
        if (!saving) onClose()
    }

    // Submit form

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (saving) return

        if (!form.name.trim()) {
            setError('Status name is required.')
            return
        }

        if (!form.color) {
            setError('Please select a color.')
            return
        }

        if (!form.description.trim()) {
            setError('Description is required.')
            return
        }

        if (form.description.length > 100) {
            setError(
                'Description cannot exceed 100 characters.'
            )
            return
        }

        setSaving(true)
        setError('')

        try {
            await onSave({
                name: form.name.trim(),
                color: form.color,
                description: form.description.trim(),
                defaultTaskState:
                    form.defaultTaskState || null,
                isActive: form.isActive,
            })

        } catch (err) {

            setError(
                err.message || 'Could not save status.'
            )

        } finally {
            setSaving(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={handleClose}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="status-modal-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[94vh] w-full max-w-[550px] overflow-y-auto rounded-2xl bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >

                {/* Modal Header */}

                <div className="flex items-center justify-between border-b border-[#3B3A63]/50 px-6 py-4">

                    <div className="flex items-center gap-3">

                        {isEdit ? (
                            <MdEdit className="text-xl" />
                        ) : (
                            <MdAddCircle className="text-xl" />
                        )}

                        <h2
                            id="status-modal-title"
                            className="text-base font-medium"
                        >
                            {isEdit
                                ? 'Edit Status'
                                : 'Add New Status'}
                        </h2>

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={saving}
                        aria-label="Close modal"
                        className="cursor-pointer text-xl hover:text-red-600 disabled:opacity-50"
                    >
                        <MdClose />
                    </button>

                </div>

                {/* Status Form */}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 px-6 py-6"
                >

                    {/* Status Name */}

                    <div>

                        <label
                            htmlFor="status-name"
                            className={labelClass}
                        >
                            Status Name
                            <span className="ml-1 text-red-600">
                                *
                            </span>
                        </label>

                        <input
                            id="status-name"
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Enter status name"
                            className={inputClass}
                            required
                        />

                    </div>

                    {/* Color Selection */}

                    <div>

                        <p className={labelClass}>
                            Color
                            <span className="ml-1 text-red-600">
                                *
                            </span>
                        </p>

                        <div
                            role="group"
                            aria-label="Status color"
                            className="flex flex-wrap items-center gap-4"
                        >

                            {STATUS_COLORS.map((color) => (

                                <button
                                    key={color.value}
                                    type="button"
                                    title={color.name}
                                    aria-label={color.name}
                                    aria-pressed={
                                        form.color === color.value
                                    }
                                    onClick={() =>
                                        handleColorSelect(color.value)
                                    }
                                    className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 transition hover:scale-110 ${
                                        form.color === color.value
                                            ? 'border-[#3B3A63]'
                                            : 'border-transparent'
                                    }`}
                                >

                                    <span
                                        className="flex h-7 w-7 items-center justify-center rounded-full"
                                        style={{
                                            backgroundColor: color.value,
                                        }}
                                    >

                                        {form.color === color.value && (
                                            <MdCheck className="text-lg text-[#3B3A63]" />
                                        )}

                                    </span>

                                </button>

                            ))}

                        </div>

                    </div>

                    {/* Description */}

                    <div>

                        <label
                            htmlFor="status-description"
                            className={labelClass}
                        >
                            Description
                            <span className="ml-1 text-red-600">
                                *
                            </span>
                        </label>

                        <textarea
                            id="status-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe this project status..."
                            rows={4}
                            maxLength={100}
                            className={`${inputClass} resize-none`}
                            required
                        />

                        {/* Character Counter */}

                        <p className={`mt-1 text-right text-[11px] ${
                            form.description.length === 100
                                ? 'text-red-600'
                                : 'text-[#3B3A63]/60'
                        }`}>

                            {form.description.length}/100

                        </p>

                    </div>

                    {/* Default Task State */}

                    <div>

                        <label
                            htmlFor="default-task-state"
                            className={labelClass}
                        >
                            Default Task State
                        </label>

                        <select
                            id="default-task-state"
                            name="defaultTaskState"
                            value={form.defaultTaskState}
                            onChange={handleChange}
                            className={inputClass}
                        >

                            <option value="">
                                Select default task state
                            </option>

                            {TASK_STATES.map((state) => (

                                <option
                                    key={state}
                                    value={state}
                                >
                                    {state}
                                </option>

                            ))}

                        </select>

                    </div>

                    {/* Active Toggle */}

                    <div className="flex items-center justify-between">

                        <span className="text-sm font-medium">
                            Active
                        </span>

                        <button
                            type="button"
                            role="switch"
                            aria-label="Active status"
                            aria-checked={form.isActive}
                            onClick={() =>
                                setForm((prev) => ({
                                    ...prev,
                                    isActive: !prev.isActive,
                                }))
                            }
                            className={`relative h-5 w-9 cursor-pointer rounded-full transition-colors ${
                                form.isActive
                                    ? 'bg-[#35DF00]'
                                    : 'bg-gray-400'
                            }`}
                        >

                            <span
                                className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                                    form.isActive
                                        ? 'translate-x-4'
                                        : 'translate-x-0'
                                }`}
                            />

                        </button>

                    </div>

                    {/* Error Message */}

                    {error && (
                        <p
                            role="alert"
                            className="text-xs text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    {/* Footer Buttons */}

                    <div className="flex justify-end gap-3 border-t border-[#3B3A63]/20 pt-4">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={saving}
                            className="cursor-pointer rounded-lg bg-[#D9D9D9] px-5 py-2.5 text-xs font-semibold hover:bg-[#ccc] disabled:opacity-50"
                        >
                            Discard
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#3B3A63] px-5 py-2.5 text-xs font-semibold shadow-sm hover:bg-[#ece9e3] disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            <MdSave className="text-base" />

                            {saving
                                ? 'Saving...'
                                : isEdit
                                    ? 'Save Update'
                                    : 'Save Status'}

                        </button>

                    </div>

                </form>

            </div>

        </div>
    )
}