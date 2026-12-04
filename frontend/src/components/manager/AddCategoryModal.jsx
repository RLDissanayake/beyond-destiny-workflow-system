import { useState } from 'react'
import {
    MdCategory, MdClose, MdAdd,
} from 'react-icons/md'

export default function AddCategoryModal({
    onClose,
    onSave,
    category = null,
}) {
    const isEdit = category !== null

    const [form, setForm] = useState({
        name: category?.name || '',
        typeCode: category?.typeCode || '',
        displayOrder: category?.displayOrder ?? 1,
        description: category?.description || '',
        isActive: category?.isActive ?? true,
    })

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }))
    }

    const handleSubmit = async (e) => {
    e.preventDefault()

    if (saving) return

    if (!form.name.trim()) {
        setError('Package type name is required.')
        return
    }

    setSaving(true)
    setError('')

    try {
        await onSave({
            ...form,
            name: form.name.trim(),
            typeCode: form.typeCode.trim(),
            displayOrder: Number(form.displayOrder),
            description: form.description.trim(),
            isActive: form.isActive,
        })
    } catch (err) {
        setError(err.message || 'Could not save package category.')
    } finally {
        setSaving(false)
    }
}

    const inputClass =
        'w-full rounded border border-[#3B3A63]/40 bg-transparent px-4 py-2.5 text-sm text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/45 focus:border-[#3B3A63]'

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-category-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[90vh] w-full max-w-[665px] overflow-y-auto rounded-3xl bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >


                <div className="flex items-center justify-between border-b border-[#3B3A63]/60 px-6 py-5">

                    <div className="flex items-center gap-3">
                        <MdCategory className="text-xl" />

                        <h2
                            id="add-category-title"
                            className="text-base font-medium"
                        >
                            {isEdit ? 'Edit Package Type' : 'Add Package Type'}
                        </h2>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="cursor-pointer text-xl hover:text-[#D62B69]"
                    >
                        <MdClose />
                    </button>

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 px-10 py-6"
                >

                    <div>
                        <div className="mb-3 flex items-center justify-between text-sm">

                            <label htmlFor="category-name">
                                Package Type Name *
                            </label>

                            <span>Primary Label</span>

                        </div>

                        <input
                            id="category-name"
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="e.g. Wedding Photography, Cinematography, Pre-Shoot, Portrait Session"
                            className={inputClass}
                            required
                            autoFocus
                        />

                    </div>


                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-[240px_120px]">

                        <div>
                            <label
                                htmlFor="type-code"
                                className="mb-3 block text-sm"
                            >
                                Type Code
                            </label>

                            <input
                                id="type-code"
                                type="text"
                                name="typeCode"
                                value={form.typeCode}
                                onChange={handleChange}
                                placeholder="E.G. PKG-WED, PKG-CIN"
                                className={inputClass}
                            />

                        </div>

                        <div>
                            <label
                                htmlFor="display-order"
                                className="mb-3 block text-sm"
                            >
                                Display Order
                            </label>

                            <input
                                id="display-order"
                                type="number"
                                name="displayOrder"
                                value={form.displayOrder}
                                onChange={handleChange}
                                min="1"
                                step="1"
                                className={inputClass}
                                required
                            />

                        </div>

                    </div>

                    <div>

                        <div className="mb-3 flex items-center justify-between text-sm">

                            <label htmlFor="category-description">
                                Description
                            </label>

                            <span>Optional</span>

                        </div>

                        <textarea
                            id="category-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Brief summary of what this package type encompasses..."
                            rows={4}
                            className={`${inputClass} resize-none`}
                        />

                    </div>

{isEdit && (
    <div className="flex items-center justify-between rounded-md border border-[#3B3A63]/30 p-4">

        <div>
            <p className="text-sm font-medium">
                Active Status
            </p>

            <p className="mt-1 text-xs text-[#3B3A63]/60">
                Set whether this package type is active.
            </p>
        </div>

        <label className="flex cursor-pointer items-center gap-3">

            <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="peer sr-only"
            />

            <div className="relative h-6 w-11 rounded-full bg-gray-300 transition-colors peer-checked:bg-[#3B3A63] peer-focus-visible:ring-2 peer-focus-visible:ring-[#3B3A63] after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />

            <span className="text-xs font-medium">
                {form.isActive ? 'Active' : 'Inactive'}
            </span>

        </label>

    </div>
)}

                    {error && (
                        <p role="alert" className="text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    <div className="flex flex-wrap justify-end gap-2 pt-2">

                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg border border-[#3B3A63]/40 bg-white px-4 py-2.5 text-sm shadow-sm hover:bg-[#ece9e3]"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#3B3A63]/40 bg-white px-5 py-2.5 text-sm shadow-sm hover:bg-[#ece9e3] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <MdAdd className="text-lg" />
                            {saving
                                ? 'Saving...'
                                : isEdit
                                ? 'Save Changes'
                                : 'Add Package Type'}
                        </button>

                    </div>

                </form>

            </div>
        </div>
    )
}