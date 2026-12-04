import { useEffect, useState } from 'react'
import {
    MdAdd, MdSearch, MdEdit, MdDeleteOutline, MdChevronLeft, MdChevronRight,
} from 'react-icons/md'

import { getAddOns, createAddOn, updateAddOn, deleteAddOn, } from '../../services/addOnService'

import AddOnModal from '../../components/manager/AddOnModal'
import DeleteConfirmModal from '../../components/common/DeleteConfirmModal'

const COLS =
    'grid-cols-[0.4fr_2.5fr_3fr_1fr_0.7fr_0.9fr_0.9fr]'

export default function AddOns() {

    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [showAddModal, setShowAddModal] = useState(false)
    const [editingAddOn, setEditingAddOn] = useState(null)
    const [deletingAddOn, setDeletingAddOn] = useState(null)

    const [refreshKey, setRefreshKey] = useState(0)

    const [rows, setRows] = useState([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false

        getAddOns({
            search: query,
            page,
            limit: pageSize,
        })
            .then((data) => {
                if (ignore) return

                setRows(data.addOns)
                setTotal(data.total)
                setError('')
            })
            .catch((err) => {
                if (!ignore) {
                    setError(err.message)
                }
            })
            .finally(() => {
                if (!ignore) {
                    setLoading(false)
                }
            })

        return () => {
            ignore = true
        }

    }, [query, page, pageSize, refreshKey])

    const totalPages = Math.max(
        1,
        Math.ceil(total / pageSize)
    )

    const start = (page - 1) * pageSize


    const handleSearch = (e) => {
        if (e.target.value === query) return

        setLoading(true)
        setError('')
        setQuery(e.target.value)
        setPage(1)
    }

    const handlePageSize = (e) => {
        const size = Number(e.target.value)

        if (size === pageSize) return

        setLoading(true)
        setError('')
        setPageSize(size)
        setPage(1)
    }

    const handlePageChange = (newPage) => {
        if (
            newPage === page ||
            newPage < 1 ||
            newPage > totalPages
        ) return

        setLoading(true)
        setError('')
        setPage(newPage)
    }

    const formatPrice = (addOn) => {
        if (addOn.pricingModel === 'on_request') {
            return 'On request'
        }

        if (
            addOn.basePrice === null ||
            addOn.basePrice === undefined
        ) {
            return '—'
        }

        return Number(addOn.basePrice).toLocaleString(
            'en-LK',
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
            }
        )
    }

const handleAddAddOn = async (data) => {
    await createAddOn(data)

    setShowAddModal(false)
    setLoading(true)
    setError('')
    setQuery('')
    setPage(1)
    setRefreshKey((prev) => prev + 1)
}

const handleEditAddOn = async (data) => {
    await updateAddOn(editingAddOn.id, data)

    setEditingAddOn(null)
    setLoading(true)
    setError('')
    setRefreshKey((prev) => prev + 1)
}

const handleDeleteAddOn = async () => {
    await deleteAddOn(deletingAddOn.id)

    setDeletingAddOn(null)
    setLoading(true)
    setError('')

    if (rows.length === 1 && page > 1) {
        setPage((prev) => prev - 1)
    }

    setRefreshKey((prev) => prev + 1)
}

    return (
        <section className="p-5 text-[#3B3A63]">

            <div className="mb-8 flex items-center justify-between gap-4">

                <label className="flex h-9 w-full items-center gap-2 rounded-md border border-[#3B3A63]/60 bg-[#faf7f0] px-3">

                    <MdSearch className="text-lg text-[#3B3A63]/60" />

                    <input
                        type="text"
                        value={query}
                        onChange={handleSearch}
                        placeholder="Search by name or category..."
                        aria-label="Search add-ons"
                        className="w-full bg-transparent text-xs outline-none placeholder:text-[#3B3A63]/50"
                    />

                </label>

                <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#3B3A63] px-5 text-xs font-semibold text-white hover:bg-[#2f2d52]"
                >
                    <MdAdd className="text-base" />
                    Add New
                </button>

            </div>

            <div className="overflow-x-auto rounded-lg border border-[#3B3A63]/60 bg-[#faf7f0]">

                <div className="min-w-[800px]">

                    <div className={`grid ${COLS} items-center bg-[#D9D7DA] px-4 py-4 text-[10px] font-semibold uppercase`}>

                        <span>#</span>
                        <span>Name</span>
                        <span>Description</span>

                        <span className="text-center">
                            Price
                        </span>

                        <span className="text-center">
                            Order
                        </span>

                        <span className="text-center">
                            Active
                        </span>

                        <span className="text-center">
                            Action
                        </span>

                    </div>

                    {loading && (
                        <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                            Loading add-ons…
                        </p>
                    )}

                    {!loading && error && (
                        <p className="py-10 text-center text-sm text-red-600">
                            {error}
                        </p>
                    )}

                    {!loading && !error && rows.length === 0 && (
                        <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                            No add-ons found.
                        </p>
                    )}

                    {!loading && !error && rows.map((addOn, index) => (

                        <div
                            key={addOn.id}
                            className={`grid ${COLS} items-center px-4 py-5 text-xs transition ${
                                index % 2 === 0
                                    ? 'bg-[#faf7f0]'
                                    : 'bg-white'
                            } hover:bg-[#D9D9D9]/30`}
                        >

                            {/* Row Number */}

                            <span className="text-[#3B3A63]/60">
                                {start + index + 1}
                            </span>

                            {/* Add-on Name */}

                            <span className="break-words pr-3">
                                {addOn.name}
                            </span>

                            {/* Description */}

                            <span
                                title={addOn.description}
                                className="truncate pr-4 text-[#3B3A63]/70"
                            >
                                {addOn.description || '—'}
                            </span>

                            {/* Price */}

                            <span className="text-center tabular-nums">
                                {formatPrice(addOn)}
                            </span>

                            {/* Display Order */}

                            <span className="whitespace-nowrap text-center">
                                {addOn.displayOrder}
                            </span>

                            {/* Active Status */}

                            <div className="flex justify-center">

                                <span className={`rounded border px-2 py-1 text-[10px] ${
                                    addOn.isActive
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-red-200 bg-red-50 text-red-600'
                                }`}>

                                    {addOn.isActive
                                        ? 'Active'
                                        : 'Inactive'}

                                </span>

                            </div>

                            {/* Action Buttons */}

                            <div className="flex items-center justify-center gap-3">

                                <button
                                    type="button"
                                    onClick={() => setEditingAddOn(addOn)}
                                    title="Edit add-on"
                                    aria-label={`Edit ${addOn.name}`}
                                    className="cursor-pointer text-base text-[#6B4BB6] hover:text-[#3B3A63]"
                                >
                                    <MdEdit />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setDeletingAddOn(addOn)}
                                    title="Delete add-on"
                                    aria-label={`Delete ${addOn.name}`}
                                    className="cursor-pointer text-base text-[#E53958] hover:text-red-700"
                                >
                                    <MdDeleteOutline />
                                </button>

                            </div>

                        </div>

                    ))}

                    {/* Pagination */}

                    <div className="flex items-center justify-between bg-[#D9D7DA] px-4 py-3">

                        <div className="flex items-center gap-1.5">

                            {/* Previous Page */}

                            <button
                                type="button"
                                onClick={() =>
                                    handlePageChange(page - 1)
                                }
                                disabled={page === 1 || loading}
                                aria-label="Previous page"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded border border-[#3B3A63]/40 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <MdChevronLeft />
                            </button>

                            {/* Page Numbers */}

                            {Array.from(
                                { length: totalPages },
                                (_, i) => i + 1
                            ).map((n) => (

                                <button
                                    key={n}
                                    type="button"
                                    onClick={() =>
                                        handlePageChange(n)
                                    }
                                    disabled={loading}
                                    className={`grid h-7 w-7 cursor-pointer place-items-center rounded border border-[#3B3A63]/40 text-xs ${
                                        page === n
                                            ? 'bg-[#3B3A63] font-bold text-white'
                                            : 'hover:bg-[#ece9e3]'
                                    }`}
                                >
                                    {n}
                                </button>

                            ))}

                            {/* Next Page */}

                            <button
                                type="button"
                                onClick={() =>
                                    handlePageChange(page + 1)
                                }
                                disabled={
                                    page >= totalPages ||
                                    loading
                                }
                                aria-label="Next page"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded border border-[#3B3A63]/40 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <MdChevronRight />
                            </button>

                        </div>

                        {/* Page Size */}

                        <div className="flex items-center gap-2">

                            <span className="text-[11px] text-[#3B3A63]/70">
                                Page Size
                            </span>

                            <select
                                value={pageSize}
                                onChange={handlePageSize}
                                aria-label="Page size"
                                className="rounded border border-[#3B3A63]/40 bg-[#faf7f0] px-2 py-1 text-xs outline-none"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={20}>20</option>
                            </select>

                        </div>

                    </div>

                </div>

            </div>

            {/* Add Add-on Modal */}

{showAddModal && (
    <AddOnModal
        onClose={() => setShowAddModal(false)}
        onSave={handleAddAddOn}
    />
)}

{/* Edit Add-on Modal */}

{editingAddOn && (
    <AddOnModal
        addOnData={editingAddOn}
        onClose={() => setEditingAddOn(null)}
        onSave={handleEditAddOn}
    />
)}

{/* Delete Add-on Modal */}

{deletingAddOn && (
    <DeleteConfirmModal
        title="Delete Add-on"
        itemName={deletingAddOn.name}
        onClose={() => setDeletingAddOn(null)}
        onConfirm={handleDeleteAddOn}
    />
)}

        </section>
    )
}