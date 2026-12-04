import { useEffect, useState } from 'react'
import {
    MdClose, MdAdd, MdDeleteOutline, MdSave,
} from 'react-icons/md'

import { getCategories } from '../../services/categoryService'

const EVENT_TYPES = [
    'Wedding',
    'Minions By BD',
]

const inputClass =
    'w-full min-w-0 rounded border border-[#3B3A63]/40 bg-[#f4f1ec] px-3 py-2 text-xs text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/45 focus:border-[#3B3A63]'

const labelClass =
    'mb-2 block text-[10px] font-bold uppercase text-[#3B3A63]'

export default function AddPackageModal({
    onClose,
    onSave,
    packageData = null,
}) {

    const isEdit = packageData !== null

    // Form states

    const [form, setForm] = useState({
        categoryId: packageData?.categoryId ?? '',
        eventType: packageData?.eventType || '',
        name: packageData?.name || '',
        basePrice: packageData?.basePrice ?? '',
        description: packageData?.description || '',
        displayOrder: packageData?.displayOrder ?? 0,
        isRecommended: packageData?.isRecommended ?? false,
        isActive: packageData?.isActive ?? true,
    })

    // Package items and variants

    const [items, setItems] = useState(
        packageData?.items || []
    )

    const [variants, setVariants] = useState(
        packageData?.variants || []
    )

    // Category dropdown states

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
                            String(packageData?.categoryId)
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

    }, [packageData?.categoryId])

    // Handle normal form fields

    const handleChange = (e) => {
        const {
            name, value, type, checked,
        } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: type === 'checkbox'
                ? checked
                : value,
        }))
    }

    // Add package item

    const handleAddItem = () => {
        setItems((prev) => [
            ...prev,
            {
                id: crypto.randomUUID(),
                description: '',
                displayOrder: Math.max(
                    0,
                    ...prev.map((item) =>
                        Number(item.displayOrder) || 0
                    )
                ) + 1,
            },
        ])
    }

    // Update package item

    const handleItemChange = (id, field, value) => {
        setItems((prev) =>
            prev.map((item) =>
                item.id === id
                    ? { ...item, [field]: value }
                    : item
            )
        )
    }

    // Remove package item

    const handleRemoveItem = (id) => {
        setItems((prev) =>
            prev.filter((item) => item.id !== id)
        )
    }

    // Add package variant

    const handleAddVariant = () => {
        setVariants((prev) => [
            ...prev,
            {
                id: crypto.randomUUID(),
                name: '',
                price: '',
                displayOrder: Math.max(
                    0,
                    ...prev.map((variant) =>
                        Number(variant.displayOrder) || 0
                    )
                ) + 1,
            },
        ])
    }

    // Update package variant

    const handleVariantChange = (id, field, value) => {
        setVariants((prev) =>
            prev.map((variant) =>
                variant.id === id
                    ? { ...variant, [field]: value }
                    : variant
            )
        )
    }

    // Remove package variant

    const handleRemoveVariant = (id) => {
        setVariants((prev) =>
            prev.filter((variant) => variant.id !== id)
        )
    }

    // Close modal

    const handleClose = () => {
        if (!saving) onClose()
    }

    // Submit package

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (saving) return

        if (
            !form.categoryId ||
            !form.eventType ||
            !form.name.trim()
        ) {
            setError(
                'Category, event type and package name are required.'
            )
            return
        }

        const price = Number(form.basePrice)
        const order = Number(form.displayOrder)

        if (
            form.basePrice === '' ||
            !Number.isFinite(price) ||
            price < 0
        ) {
            setError('Enter a valid base price.')
            return
        }

        if (!Number.isInteger(order) || order < 0) {
            setError('Enter a valid display order.')
            return
        }

        if (items.some((item) => !item.description.trim())) {
            setError('Complete or remove empty package items.')
            return
        }

        if (variants.some((variant) => !variant.name.trim())) {
            setError('Complete or remove empty variants.')
            return
        }

        setSaving(true)
        setError('')

        try {
            await onSave({
                ...form,

                categoryId: Number(form.categoryId),
                name: form.name.trim(),
                basePrice: price,
                description: form.description.trim(),
                displayOrder: order,

                items: items.map((item) => ({
                    ...item,
                    description: item.description.trim(),
                    displayOrder: Number(item.displayOrder),
                })),

                variants: variants.map((variant) => ({
                    ...variant,
                    name: variant.name.trim(),
                    price: Number(variant.price),
                    displayOrder: Number(variant.displayOrder),
                })),
            })

        } catch (err) {
            setError(
                err.message || 'Could not save package.'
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
                aria-labelledby="package-modal-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[94vh] w-full max-w-[650px] overflow-y-auto rounded-2xl bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >

                {/* Modal Header */}

                <div className="flex items-center justify-between border-b border-[#3B3A63]/50 px-7 py-5">

                    <h2
                        id="package-modal-title"
                        className="text-lg font-medium"
                    >
                        {isEdit ? 'Edit Package' : 'Add Package'}
                    </h2>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={saving}
                        aria-label="Close modal"
                        className="cursor-pointer text-xl text-[#3B3A63]/60 hover:text-[#3B3A63] disabled:opacity-50"
                    >
                        <MdClose />
                    </button>

                </div>

                {/* Package Form */}

                <form
                    onSubmit={handleSubmit}
                    className="space-y-7 px-7 py-6"
                >

                    {/* Main Package Details */}

                    <div className="grid grid-cols-1 gap-x-5 gap-y-5 sm:grid-cols-2">

                        {/* Category */}

                        <div>
                            <label
                                htmlFor="package-category"
                                className={labelClass}
                            >
                                Category
                            </label>

                            <select
                                id="package-category"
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
                                        : 'Select category'}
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

                        {/* Event Type */}

                        <div>
                            <label
                                htmlFor="event-type"
                                className={labelClass}
                            >
                                Event Type
                            </label>

                            <select
                                id="event-type"
                                name="eventType"
                                value={form.eventType}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            >
                                <option value="">
                                    Select event type
                                </option>

                                {Array.from(new Set([
                                    ...EVENT_TYPES,
                                    ...(packageData?.eventType
                                        ? [packageData.eventType]
                                        : []),
                                ])).map((type) => (
                                    <option key={type} value={type}>
                                        {type}
                                    </option>
                                ))}

                            </select>
                        </div>

                        {/* Name */}

                        <div>
                            <label
                                htmlFor="package-name"
                                className={labelClass}
                            >
                                Name
                            </label>

                            <input
                                id="package-name"
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="e.g. Birthday Basic"
                                className={inputClass}
                                required
                            />
                        </div>

                        {/* Base Price */}

                        <div>
                            <label
                                htmlFor="base-price"
                                className={labelClass}
                            >
                                Base Price
                            </label>

                            <input
                                id="base-price"
                                type="number"
                                name="basePrice"
                                value={form.basePrice}
                                onChange={handleChange}
                                placeholder="90000"
                                min="0"
                                step="0.01"
                                className={inputClass}
                                required
                            />
                        </div>

                        {/* Description */}

                        <div>
                            <label
                                htmlFor="package-description"
                                className={labelClass}
                            >
                                Description
                            </label>

                            <textarea
                                id="package-description"
                                name="description"
                                value={form.description}
                                onChange={handleChange}
                                placeholder="Enter package details..."
                                rows={4}
                                className={`${inputClass} resize-none`}
                            />
                        </div>

                        {/* Display Order */}

                        <div>
                            <label
                                htmlFor="package-order"
                                className={labelClass}
                            >
                                Display Order
                            </label>

                            <input
                                id="package-order"
                                type="number"
                                name="displayOrder"
                                value={form.displayOrder}
                                onChange={handleChange}
                                min="0"
                                step="1"
                                className={inputClass}
                                required
                            />
                        </div>

                    </div>

                    {/* Recommended and Active */}

                    <div className="flex flex-wrap items-center gap-5">

                        <label className="flex cursor-pointer items-center gap-2 text-xs">
                            <input
                                type="checkbox"
                                name="isRecommended"
                                checked={form.isRecommended}
                                onChange={handleChange}
                                className="accent-[#3B3A63]"
                            />
                            Recommended
                        </label>

                        <label className="flex cursor-pointer items-center gap-2 text-xs">
                            <input
                                type="checkbox"
                                name="isActive"
                                checked={form.isActive}
                                onChange={handleChange}
                                className="accent-[#3B3A63]"
                            />
                            Active
                        </label>

                    </div>

                    {/* Package Items */}

                    <div>

                        <h3 className="mb-3 text-xs font-bold">
                            Package Items
                        </h3>

                        <div className="space-y-2">

                            {items.map((item) => (

                                <div
                                    key={item.id}
                                    className="grid grid-cols-[minmax(0,1fr)_60px_24px] items-center gap-3"
                                >

                                    <input
                                        type="text"
                                        aria-label="Item description"
                                        value={item.description}
                                        onChange={(e) =>
                                            handleItemChange(
                                                item.id,
                                                'description',
                                                e.target.value
                                            )
                                        }
                                        placeholder="e.g. 3 Hours Coverage"
                                        className={inputClass}
                                        required
                                    />

                                    <input
                                        type="number"
                                        aria-label="Item display order"
                                        value={item.displayOrder}
                                        onChange={(e) =>
                                            handleItemChange(
                                                item.id,
                                                'displayOrder',
                                                e.target.value
                                            )
                                        }
                                        min="1"
                                        step="1"
                                        className={`${inputClass} text-center`}
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRemoveItem(item.id)
                                        }
                                        aria-label="Remove package item"
                                        className="cursor-pointer text-[#3B3A63]/50 hover:text-red-600"
                                    >
                                        <MdDeleteOutline />
                                    </button>

                                </div>

                            ))}

                        </div>

                        <button
                            type="button"
                            onClick={handleAddItem}
                            className="mt-3 flex cursor-pointer items-center gap-1 text-[10px] font-bold hover:text-[#D62B69]"
                        >
                            <MdAdd className="text-sm" />
                            ADD ITEM
                        </button>

                    </div>

                    {/* Variants */}

                    <div>

                        <h3 className="mb-3 text-xs font-bold">
                            Variants
                        </h3>

                        <div className="space-y-2">

                            {variants.map((variant) => (

                                <div
                                    key={variant.id}
                                    className="grid grid-cols-[minmax(0,1fr)_60px_24px] items-center gap-3"
                                >

                                    <div className="flex min-w-0 overflow-hidden rounded border border-[#3B3A63]/40 bg-[#f4f1ec]">

                                        <input
                                            type="text"
                                            aria-label="Variant name"
                                            value={variant.name}
                                            onChange={(e) =>
                                                handleVariantChange(
                                                    variant.id,
                                                    'name',
                                                    e.target.value
                                                )
                                            }
                                            placeholder="e.g. 2 Cameras"
                                            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-xs outline-none placeholder:text-[#3B3A63]/45"
                                            required
                                        />

                                        <input
                                            type="number"
                                            aria-label="Variant price"
                                            value={variant.price}
                                            onChange={(e) =>
                                                handleVariantChange(
                                                    variant.id,
                                                    'price',
                                                    e.target.value
                                                )
                                            }
                                            placeholder="Price"
                                            min="0"
                                            step="0.01"
                                            className="w-24 border-l border-[#3B3A63]/20 bg-transparent px-2 py-2 text-xs outline-none placeholder:text-[#3B3A63]/45"
                                            required
                                        />

                                    </div>

                                    <input
                                        type="number"
                                        aria-label="Variant display order"
                                        value={variant.displayOrder}
                                        onChange={(e) =>
                                            handleVariantChange(
                                                variant.id,
                                                'displayOrder',
                                                e.target.value
                                            )
                                        }
                                        min="1"
                                        step="1"
                                        className={`${inputClass} text-center`}
                                        required
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleRemoveVariant(variant.id)
                                        }
                                        aria-label="Remove variant"
                                        className="cursor-pointer text-[#3B3A63]/50 hover:text-red-600"
                                    >
                                        <MdDeleteOutline />
                                    </button>

                                </div>

                            ))}

                        </div>

                        <button
                            type="button"
                            onClick={handleAddVariant}
                            className="mt-3 flex cursor-pointer items-center gap-1 text-[10px] font-bold hover:text-[#D62B69]"
                        >
                            <MdAdd className="text-sm" />
                            ADD VARIANT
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

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={saving}
                            className="cursor-pointer rounded-lg bg-[#D9D9D9] px-6 py-3 text-xs font-semibold hover:bg-[#ccc] disabled:opacity-50"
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
                            className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#3B3A63] px-6 py-3 text-xs font-semibold shadow-sm hover:bg-[#ece9e3] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <MdSave className="text-base" />

                            {saving
                                ? 'Saving...'
                                : isEdit
                                    ? 'Save Update'
                                    : 'Save Package'}
                        </button>

                    </div>

                </form>

            </div>
        </div>
    )
}