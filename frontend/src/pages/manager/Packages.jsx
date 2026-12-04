import { useEffect, useState } from 'react'
import {
    MdAdd, MdSearch, MdEdit, MdDeleteOutline,
    MdChevronLeft, MdChevronRight,
} from 'react-icons/md'

import { getPackages,createPackage, updatePackage, deletePackage, } from '../../services/packageService'
import AddPackageModal from '../../components/manager/AddPackageModal'
import DeleteConfirmModal from '../../components/common/DeleteConfirmModal'

const COLS = 'grid-cols-[0.4fr_1.5fr_1.3fr_1.2fr_1.1fr_1.1fr_0.6fr_0.8fr_0.8fr]'

export default function Packages() {


    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [showAddModal, setShowAddModal] = useState(false)
    const [editingPackage, setEditingPackage] = useState(null)
    const [deletingPackage, setDeletingPackage] = useState(null)

    const [refreshKey, setRefreshKey] = useState(0)



    const [rows, setRows] = useState([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')


    useEffect(() => {
        let ignore = false

        getPackages({
            search: query,
            page,
            limit: pageSize,
        })
            .then((data) => {
                if (ignore) return

                setRows(data.packages)
                setTotal(data.total)
                setError('')
            })
            .catch((err) => {
                if (!ignore) setError(err.message)
            })
            .finally(() => {
                if (!ignore) setLoading(false)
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


    const formatPrice = (price) => {
        return Number(price).toLocaleString('en-LK', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })
    }

const handleAddPackage = async (data) => {
    await createPackage(data)

    setShowAddModal(false)
    setLoading(true)
    setError('')
    setQuery('')
    setPage(1)
    setRefreshKey((prev) => prev + 1)
}

const handleEditPackage = async (data) => {
    await updatePackage(editingPackage.id, data)

    setEditingPackage(null)
    setLoading(true)
    setError('')
    setRefreshKey((prev) => prev + 1)
}

const handleDeletePackage = async () => {
    await deletePackage(deletingPackage.id)

    setDeletingPackage(null)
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

                <label className="flex h-9 w-full max-w-[550px] items-center gap-2 rounded-md border border-[#3B3A63]/60 bg-[#faf7f0] px-3">

                    <MdSearch className="text-lg text-[#3B3A63]/60" />

                    <input
                        type="text"
                        value={query}
                        onChange={handleSearch}
                        placeholder="Search by name or category..."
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

                <div className="min-w-[900px]">


                    <div className={`grid ${COLS} items-center bg-[#D9D7DA] px-4 py-4 text-[10px] font-semibold uppercase`}>

                        <span>#</span>
                        <span>Category</span>
                        <span>Name</span>
                        <span>Event Type</span>
                        <span className="text-center">
                            Base Price
                        </span>
                        <span className="text-center">
                            Recommended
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
                            Loading packages…
                        </p>
                    )}


                    {!loading && error && (
                        <p className="py-10 text-center text-sm text-[#b00020]">
                            {error}
                        </p>
                    )}


                    {!loading && !error && rows.length === 0 && (
                        <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                            No packages found.
                        </p>
                    )}


                    {!loading && !error && rows.map((pkg, index) => (

                        <div
                            key={pkg.id}
                            className={`grid ${COLS} items-center px-4 py-5 text-xs transition ${
                                index % 2 === 0
                                    ? 'bg-[#faf7f0]'
                                    : 'bg-white'
                            } hover:bg-[#D9D9D9]/30`}
                        >


                            <span className="text-[#3B3A63]/60">
                                {start + index + 1}
                            </span>


                            <span className="break-words pr-2">
                                {pkg.categoryName}
                            </span>


                            <span className="break-words pr-2 text-[#3B3A63]/80">
                                {pkg.name}
                            </span>


                            <span className="break-words pr-2 text-[#3B3A63]/80">
                                {pkg.eventType}
                            </span>


                            <span className="text-center tabular-nums">
                                {formatPrice(pkg.basePrice)}
                            </span>


                            <div className="flex justify-center">

                                <span className={`rounded-full border px-2.5 py-0.5 text-[10px] ${
                                    pkg.isRecommended
                                        ? 'border-teal-200 bg-teal-50 text-teal-600'
                                        : 'border-pink-200 bg-pink-50 text-pink-500'
                                }`}>

                                    {pkg.isRecommended
                                        ? 'Yes'
                                        : 'No'}

                                </span>

                            </div>


                            <span className="text-center">
                                {pkg.displayOrder}
                            </span>

                            <div className="flex justify-center">

                                <span className={`rounded border px-2 py-1 text-[10px] ${
                                    pkg.isActive
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-red-200 bg-red-50 text-red-600'
                                }`}>

                                    {pkg.isActive
                                        ? 'Active'
                                        : 'Inactive'}

                                </span>

                            </div>


                            <div className="flex items-center justify-center gap-3">

                                <button
                                type="button"
                                onClick={() => setEditingPackage(pkg)}
                                title="Edit package"
                                aria-label={`Edit ${pkg.name}`}
                                className="cursor-pointer text-base text-[#6B4BB6] hover:text-[#3B3A63]"
                                >
                                    <MdEdit />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setDeletingPackage(pkg)}
                                    title="Delete package"
                                    aria-label={`Delete ${pkg.name}`}
                                    className="cursor-pointer text-base text-[#E53958] hover:text-red-700"
                                >
                                    <MdDeleteOutline />
                                </button>

                            </div>

                        </div>

                    ))}


                    <div className="flex items-center justify-between bg-[#D9D7DA] px-4 py-3">

                        <div className="flex items-center gap-1.5">


                            <button
                                type="button"
                                onClick={() => handlePageChange(page - 1)}
                                disabled={page === 1 || loading}
                                aria-label="Previous page"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded border border-[#3B3A63]/40 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <MdChevronLeft />
                            </button>


                            {Array.from(
                                { length: totalPages },
                                (_, i) => i + 1
                            ).map((n) => (

                                <button
                                    key={n}
                                    type="button"
                                    onClick={() => handlePageChange(n)}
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


                            <button
                                type="button"
                                onClick={() => handlePageChange(page + 1)}
                                disabled={page >= totalPages || loading}
                                aria-label="Next page"
                                className="grid h-7 w-7 cursor-pointer place-items-center rounded border border-[#3B3A63]/40 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <MdChevronRight />
                            </button>

                        </div>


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



{showAddModal && (
    <AddPackageModal
        onClose={() => setShowAddModal(false)}
        onSave={handleAddPackage}
    />
)}



{editingPackage && (
    <AddPackageModal
        packageData={editingPackage}
        onClose={() => setEditingPackage(null)}
        onSave={handleEditPackage}
    />
)}


{deletingPackage && (
    <DeleteConfirmModal
        title="Delete Package"
        itemName={deletingPackage.name}
        onClose={() => setDeletingPackage(null)}
        onConfirm={handleDeletePackage}
    />
)}



        </section>
    )
}