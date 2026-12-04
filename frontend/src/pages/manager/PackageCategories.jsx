import { useEffect, useState } from 'react'
import {
    MdAdd, MdSearch, MdEdit, MdDeleteOutline,
    MdChevronLeft, MdChevronRight,
} from 'react-icons/md'
import { getCategories, createCategory, updateCategory, deleteCategory } from '../../services/categoryService'
import AddCategoryModal from '../../components/manager/AddCategoryModal'
import DeleteConfirmModal from '../../components/common/DeleteConfirmModal'


const COLS = 'grid-cols-[0.4fr_1.8fr_2.4fr_0.7fr_0.9fr_1.2fr_0.8fr]'

export default function PackageCategories() {
    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [showAddModal, setShowAddModal] = useState(false)
    const [editingCategory, setEditingCategory] = useState(null)
    const [deletingCategory, setDeletingCategory] = useState(null)
    const [refreshKey, setRefreshKey] = useState(0)

    const [rows, setRows] = useState([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false

        getCategories({
            search: query,
            page,
            limit: pageSize,
        })
            .then((data) => {
                if (ignore) return
                setRows(data.categories)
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
    }, [query, page, pageSize,refreshKey])

    const totalPages = Math.max(1, Math.ceil(total / pageSize))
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

    const handleAddCategory = async (data) => {
        await createCategory(data)

        setShowAddModal(false)
        setLoading(true)
        setError('')
        setQuery('')
        setPage(1)
        setRefreshKey((prev) => prev + 1)
    }

    const handleEditCategory = async (data) => {
        await updateCategory(editingCategory.id, data)

        setEditingCategory(null)
        setLoading(true)
        setError('')
        setRefreshKey((prev) => prev + 1)
}


const handleDeleteCategory = async () => {
    await deleteCategory(deletingCategory.id)

    setDeletingCategory(null)
    setLoading(true)
    setError('')

    if (rows.length === 1 && page > 1) {
        setPage((prev) => prev - 1)
    }

    setRefreshKey((prev) => prev + 1)
}

    return (
        <section className="p-5 text-[#3B3A63]">

            <div className="mb-5 flex items-center gap-4">

                <label className="flex h-9 flex-1 items-center gap-2 rounded-md border border-[#3B3A63]/60 bg-[#faf7f0] px-3">

                    <MdSearch className="text-lg text-[#3B3A63]/60" />

                    <input
                        type="text"
                        value={query}
                        onChange={handleSearch}
                        placeholder="Search by name or description..."
                        className="w-full bg-transparent text-xs outline-none placeholder:text-[#3B3A63]/50"
                    />

                </label>

                <button
                    onClick={() => setShowAddModal(true)}
                    className="flex h-9 cursor-pointer items-center gap-1 rounded-md bg-[#3B3A63] px-5 text-xs font-semibold text-white hover:bg-[#2f2d52]"
                >
                <MdAdd className="text-base" />
                Add New
                </button>

            </div>

            <div className="overflow-x-auto rounded-lg border border-[#3B3A63]/60 bg-[#faf7f0]">

                <div className="min-w-[720px]">

                    <div className={`grid ${COLS} items-center bg-[#D9D7DA] px-4 py-4 text-[10px] font-semibold uppercase`}>

                        <span>#</span>
                        <span>Name</span>
                        <span>Description</span>
                        <span className="text-center">Order</span>
                        <span className="text-center">Active</span>
                        <span className="text-center">Created On</span>
                        <span className="text-center">Action</span>

                    </div>


                    {loading && (
                        <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                            Loading categories…
                        </p>
                    )}

                    {!loading && error && (
                        <p className="py-10 text-center text-sm text-[#b00020]">
                            {error}
                        </p>
                    )}

                    {!loading && !error && rows.length === 0 && (
                        <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                            No categories found.
                        </p>
                    )}


                    {!loading && !error && rows.map((category, index) => (

                        <div
                            key={category.id}
                            className={`grid ${COLS} items-center border-b border-[#3B3A63]/20 px-4 py-5 text-xs transition hover:bg-[#D9D9D9]/30`}
                        >


                            <span className="text-[#3B3A63]/60">
                                {start + index + 1}
                            </span>

                            <span className="pr-3">
                                {category.name}
                            </span>

                            <span className="pr-3 text-[11px] text-[#3B3A63]/70">
                                {category.description}
                            </span>

                            <span className="text-center">
                                {category.displayOrder}
                            </span>

                            <div className="flex justify-center">

                                <span className={`rounded border px-2 py-1 text-[10px] ${
                                    category.isActive
                                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                        : 'border-red-200 bg-red-50 text-red-600'
                                }`}>

                                    {category.isActive
                                        ? 'Active'
                                        : 'Inactive'}

                                </span>

                            </div>


                            <span className="text-center text-[11px] text-[#3B3A63]/70">
                                {category.createdAt}
                            </span>


                            <div className="flex items-center justify-center gap-3">

                                <button
                                    type="button"
                                    onClick={() => setEditingCategory(category)}
                                    title="Edit category"
                                    aria-label={`Edit ${category.name}`}
                                    className="cursor-pointer text-base text-[#6B4BB6] hover:text-[#3B3A63]"
                                >
                                <MdEdit />
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setDeletingCategory(category)}
                                    title="Delete category"
                                    aria-label={`Delete ${category.name}`}
                                    className="cursor-pointer text-base text-[#E53958] hover:text-red-700"
                                >
                                <MdDeleteOutline />
                                </button>

                            </div>

                        </div>

                    ))}

                    <div className="flex items-center justify-between px-4 py-3">

                        <div className="flex items-center gap-1.5">

                            <button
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
                <AddCategoryModal
                    onClose={() => setShowAddModal(false)}
                    onSave={handleAddCategory}
                />
            )}

            {editingCategory && (
                <AddCategoryModal
                    category={editingCategory}
                    onClose={() => setEditingCategory(null)}
                    onSave={handleEditCategory}
                />
            )}

            {deletingCategory && (
                <DeleteConfirmModal
                    title="Delete Package Type"
                    itemName={deletingCategory.name}
                    onClose={() => setDeletingCategory(null)}
                    onConfirm={handleDeleteCategory}
                />
            )}

        </section>
    )
}