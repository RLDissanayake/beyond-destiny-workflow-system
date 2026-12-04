import { useEffect, useState } from 'react'
import {
    MdAddCircle,
    MdEdit,
    MdClose,
    MdSave,
} from 'react-icons/md'

import { getCategories } from '../../services/categoryService'

const inputClass =
    'w-full min-w-0 rounded border border-[#3B3A63]/70 bg-transparent px-3 py-2 text-sm text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/40 focus:border-[#3B3A63] disabled:bg-gray-200 disabled:cursor-not-allowed'

const labelClass =
    'mb-2 block text-sm font-medium text-[#3B3A63]'

export default function AddOnModal({
    onClose,
    onSave,
    addOnData = null,
}) {

    const isEdit = addOnData !== null

    // Form state

    const [form, setForm] = useState({
        name: addOnData?.name || '',
        categoryId: addOnData?.categoryId ?? '',
        pricingModel: addOnData?.pricingModel || 'fixed',
        basePrice: addOnData?.basePrice ?? '',
        description: addOnData?.description || '',
        displayOrder: addOnData?.displayOrder ?? 1,
        isActive: addOnData?.isActive ?? true,
    })

    // Category states

    const [categories, setCategories] = useState([])
    const [loadingCategories, setLoadingCategories] = useState(true)
    const [categoryError, setCategoryError] = useState('')

    // Saving states

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    // Retrieve categories

    useEffect(() => {
        let ignore = false

        getCategories({
            page: 1,
            limit: 1000,
        })
            .then((data) => {
                if (ignore) return

                setCategories(
                    data.categories.filter(
                        (category) =>
                            category.isActive ||
                            String(category.id) ===
                            String(addOnData?.categoryId)
                    )
                )
            })
            .catch((err) => {
                if (!ignore) {
                    setCategoryError(err.message)
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoadingCategories(false)
                }
            })

        return () => {
            ignore = true
        }

    }, [addOnData?.categoryId])

    // Handle form changes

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

    // Handle pricing model change

    const handlePricingChange = (e) => {
        const value = e.target.value

        setForm((prev) => ({
            ...prev,
            pricingModel: value,
            basePrice:
                value === 'on_request'
                    ? ''
                    : prev.basePrice,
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
            setError('Add-on name is required.')
            return
        }

        if (
            !form.categoryId ||
            !categories.some(
                (category) =>
                    String(category.id) ===
                    String(form.categoryId)
            )
        ) {
            setError('Please select a valid category.')
            return
        }

        if (!['fixed', 'on_request'].includes(form.pricingModel)) {
            setError('Please select a valid pricing model.')
            return
        }

        const price = Number(form.basePrice)
        const order = Number(form.displayOrder)

        if (
            form.pricingModel === 'fixed' &&
            (
                form.basePrice === '' ||
                !Number.isFinite(price) ||
                price < 0
            )
        ) {
            setError('Enter a valid base price.')
            return
        }

        if (
            form.displayOrder === '' ||
            !Number.isInteger(order) ||
            order < 0
        ) {
            setError('Enter a valid display order.')
            return
        }

        setSaving(true)
        setError('')

        try {
            await onSave({
                name: form.name.trim(),
                categoryId: Number(form.categoryId),
                pricingModel: form.pricingModel,

                basePrice:
                    form.pricingModel === 'on_request'
                        ? null
                        : price,

                description: form.description.trim(),
                displayOrder: order,
                isActive: form.isActive,
            })

        } catch (err) {
            setError(
                err.message || 'Could not save add-on.'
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
                aria-labelledby="addon-modal-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[94vh] w-full max-w-[600px] overflow-y-auto rounded-2xl bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >

                {/* Modal Header */}

                <div className="flex items-center justify-between border-b border-[#3B3A63]/60 px-5 py-4">

                    <div className="flex items-center gap-4">

                        {isEdit ? (
                            <MdEdit className="text-xl" />
                        ) : (
                            <MdAddCircle className="text-xl" />
                        )}

                        <h2
                            id="addon-modal-title"
                            className="text-base font-medium"
                        >
                            {isEdit
                                ? 'Edit Add-on'
                                : 'Add New Add-on'}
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

                {/* Add-on Form */}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 px-5 py-5"
                >

                    {/* Add-on Name */}

                    <div>

                        <label
                            htmlFor="addon-name"
                            className={labelClass}
                        >
                            Add-on Name
                            <span className="ml-1 text-red-600">
                                *
                            </span>
                        </label>

                        <input
                            id="addon-name"
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="e.g. Drone Aerial Coverage, Photo Booth, Mini Album"
                            className={inputClass}
                            required
                        />

                    </div>

                    {/* Category / Service Type */}

                    <div>

                        <label
                            htmlFor="addon-category"
                            className={labelClass}
                        >
                            Category / Service Type
                            <span className="ml-1 text-red-600">
                                *
                            </span>
                        </label>

                        <select
                            id="addon-category"
                            name="categoryId"
                            value={form.categoryId}
                            onChange={handleChange}
                            disabled={loadingCategories}
                            className={inputClass}
                            required
                        >

                            <option value="">
                                {loadingCategories
                                    ? 'Loading categories...'
                                    : 'Select catalog category'}
                            </option>

                            {categories.map((category) => (

                                <option
                                    key={category.id}
                                    value={category.id}
                                >
                                    {category.name}
                                    {!category.isActive
                                        ? ' (Inactive)'
                                        : ''}
                                </option>

                            ))}

                        </select>

                        {categoryError && (
                            <p className="mt-1 text-xs text-red-600">
                                {categoryError}
                            </p>
                        )}

                    </div>

                    {/* Pricing Model and Base Price */}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        {/* Pricing Model */}

                        <div>

                            <label
                                htmlFor="pricing-model"
                                className={labelClass}
                            >
                                Pricing Model
                                <span className="ml-1 text-red-600">
                                    *
                                </span>
                            </label>

                            <select
                                id="pricing-model"
                                name="pricingModel"
                                value={form.pricingModel}
                                onChange={handlePricingChange}
                                className={inputClass}
                                required
                            >
                                <option value="fixed">
                                    Fixed Price
                                </option>

                                <option value="on_request">
                                    On Request
                                </option>
                            </select>

                        </div>

                        {/* Base Price */}

                        <div>

                            <label
                                htmlFor="addon-price"
                                className={labelClass}
                            >
                                Base Price (LKR)

                                {form.pricingModel === 'fixed' && (
                                    <span className="ml-1 text-red-600">
                                        *
                                    </span>
                                )}

                            </label>

                            <div className={`flex items-center rounded border border-[#3B3A63]/70 ${
                                form.pricingModel === 'on_request'
                                    ? 'bg-gray-200'
                                    : ''
                            }`}>

                                <span className="px-3 text-sm text-[#3B3A63]/80">
                                    LKR
                                </span>

                                <input
                                    id="addon-price"
                                    type="number"
                                    name="basePrice"
                                    value={form.basePrice}
                                    onChange={handleChange}
                                    placeholder={
                                        form.pricingModel === 'on_request'
                                            ? 'Not required'
                                            : '25,000.00'
                                    }
                                    min="0"
                                    step="0.01"
                                    disabled={
                                        form.pricingModel === 'on_request'
                                    }
                                    required={
                                        form.pricingModel === 'fixed'
                                    }
                                    className="w-full min-w-0 bg-transparent px-3 py-2 text-right text-sm outline-none placeholder:text-[#3B3A63]/40 disabled:cursor-not-allowed"
                                />

                            </div>

                        </div>

                    </div>

                    {/* Description */}

                    <div>

                        <label
                            htmlFor="addon-description"
                            className={labelClass}
                        >
                            Description & Specifications

                            <span className="ml-1 text-[10px] font-normal">
                                (Optional)
                            </span>
                        </label>

                        <textarea
                            id="addon-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Brief description of the deliverable, coverage timeline, specifications, or customer expectations..."
                            rows={3}
                            className={`${inputClass} resize-none text-xs`}
                        />

                    </div>

                    {/* Display Order */}

                    <div>

                        <label
                            htmlFor="addon-order"
                            className={labelClass}
                        >
                            Display Order
                        </label>

                        <div className="flex items-center gap-5">

                            <input
                                id="addon-order"
                                type="number"
                                name="displayOrder"
                                value={form.displayOrder}
                                onChange={handleChange}
                                min="0"
                                step="1"
                                className={`${inputClass} max-w-[160px]`}
                                required
                            />

                            <p className="text-[11px] text-[#3B3A63]/80">
                                Determines sorting priority when
                                displaying add-ons inside client
                                quote selectors and invoices.
                            </p>

                        </div>

                    </div>

                    {/* Active Status */}

                    <div className="flex items-center gap-3">

                        <label className="flex cursor-pointer items-center gap-2 text-sm">

                            <input
                                type="checkbox"
                                name="isActive"
                                checked={form.isActive}
                                onChange={handleChange}
                                className="h-4 w-4 accent-[#3B3A63]"
                            />

                            Active

                        </label>

                        <span className="text-xs text-[#3B3A63]/60">
                            Available for selection in future quotes
                        </span>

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
                            disabled={
                                saving ||
                                loadingCategories ||
                                Boolean(categoryError)
                            }
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#3B3A63] px-5 py-2.5 text-xs font-semibold shadow-sm hover:bg-[#ece9e3] disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            <MdSave className="text-base" />

                            {saving
                                ? 'Saving...'
                                : isEdit
                                    ? 'Save Update'
                                    : 'Save Add-on'}

                        </button>

                    </div>

                </form>

            </div>

        </div>
    )
}