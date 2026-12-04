
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    MdSearch, MdPersonAddAlt1, MdVisibility, MdEdit, MdDeleteOutline, MdChevronLeft, MdChevronRight,
} from 'react-icons/md'

import { getUsers, createUser } from '../../services/userService'
import AddUserModal from '../../components/admin/AddUserModal'

const PAGE_SIZE = 10

const COLS =
    'grid-cols-[0.4fr_1fr_1.5fr_2.2fr_1.2fr_1.3fr_0.9fr_1fr]'

const EDITABLE_ROLES = ['owner', 'manager', 'staff']

export default function Users() {

    const navigate = useNavigate()

    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)

    const [rows, setRows] = useState([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showAddModal, setShowAddModal] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)


    useEffect(() => {
        let ignore = false

        getUsers({
            search: query,
            page,
            limit: PAGE_SIZE,
        })
            .then((data) => {
                if (ignore) return

                setRows(data.users)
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

    }, [query, page,refreshKey])

    const totalPages = Math.max(
        1,
        Math.ceil(total / PAGE_SIZE)
    )

    const start = (page - 1) * PAGE_SIZE

    const handleSearch = (e) => {

        if (e.target.value === query) return

        setLoading(true)
        setError('')
        setQuery(e.target.value)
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

    const handleView = (user) => {

        navigate(`/admin/users/${user.id}`)
    }
    
    const handleEdit = (user) => {
        navigate(`/admin/roles/${user.role}`)
    }

    const handleAddUser = async (data) => {

        await createUser(data)

        setShowAddModal(false)
        setLoading(true)
        setError('')
        setQuery('')
        setPage(1)
        setRefreshKey((prev) => prev + 1)
    }

    const renderAttendanceStatus = (status) => {

        if (status === 'present') {

            return (
                <span className="flex items-center justify-center gap-1.5 text-xs font-medium text-green-700">

                    <span className="h-2 w-2 rounded-full bg-green-500" />
                    Active
                </span>
            )
        }

        if (status === 'absent') {

            return (
                <span className="flex items-center justify-center gap-1.5 text-xs font-medium text-red-600">

                    <span className="h-2 w-2 rounded-full bg-red-500" />
                    Inactive
                </span>
            )
        }

        return (
            <span className="flex items-center justify-center gap-1.5 text-xs text-gray-500">

                <span className="h-2 w-2 rounded-full bg-gray-400" />
                Not recorded
            </span>
        )
    }

    return (

        <section className="min-h-[500px] rounded-lg border-2 border-[#3B3A63]/30 bg-[#faf7f0] p-6">

            <div className="flex flex-wrap items-center justify-between gap-4">

                <label className="flex h-9 w-full max-w-[320px] items-center gap-2 rounded-md border border-[#3B3A63]/60 bg-white px-3">

                    <MdSearch className="text-lg text-[#3B3A63]/60" />

                    <input
                        type="text"
                        value={query}
                        onChange={handleSearch}
                        placeholder="Search users..."
                        aria-label="Search users"
                        className="w-full bg-transparent text-xs text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/50"
                    />

                </label>

                <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    title="Add User functionality will be connected later"
                    className="flex items-center gap-2 rounded-md bg-[#3B3A63] px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                >

                    <MdPersonAddAlt1 className="text-base" />
                    Add User
                </button>

            </div>

            <div className="mt-6 overflow-x-auto rounded-xl border border-[#3B3A63]/60">

                <div className="min-w-[1000px]">

                    <div className={`grid ${COLS} items-center border-b border-[#3B3A63]/60 bg-[#EAE5E7] px-3 py-4 text-center text-xs font-bold text-[#3B3A63]`}>

                        <span>#</span>
                        <span>Staff ID</span>
                        <span>Name</span>
                        <span>Email</span>
                        <span>Role</span>
                        <span>Job Type</span>
                        <span>Status</span>
                        <span>Actions</span>
                    </div>

                    {loading && (

                        <p className="py-12 text-center text-sm text-[#3B3A63]/70">
                            Loading users...
                        </p>

                    )}

                    {!loading && error && (

                        <p
                            role="alert"
                            className="py-12 text-center text-sm text-red-600"
                        >
                            {error}
                        </p>

                    )}

                    {!loading && !error && rows.length === 0 && (

                        <p className="py-12 text-center text-sm text-[#3B3A63]/70">
                            No users found.
                        </p>

                    )}

                    {!loading && !error && rows.map((user, index) => (

                        <div
                            key={user.id}
                            className={`grid ${COLS} min-h-[65px] items-center border-b border-[#3B3A63]/20 px-3 py-3 text-center text-xs text-[#3B3A63] transition last:border-b-0 hover:bg-[#EAE5E7]/60`}
                        >

                            <span>
                                {start + index + 1}
                            </span>


                            <span className="px-2">
                                {user.staffId}
                            </span>

                            <span className="break-words px-2 font-medium">
                                {user.name}
                            </span>

                            <span className="break-all px-2">
                                {user.email}
                            </span>

                            <span className="break-words px-2">
                                {user.roleName}
                            </span>

                            <span className="break-words px-2">
                                {user.jobType || '—'}
                            </span>

                            <div className="px-1">
                                {renderAttendanceStatus(
                                    user.attendanceStatus
                                )}

                            </div>

                            <div className="flex items-center justify-center gap-3">

                                <button
                                    type="button"
                                    onClick={() => handleView(user)}
                                    title="View user"
                                    aria-label={`View ${user.name}`}
                                    className="cursor-pointer text-lg text-[#64748b] transition hover:text-[#3B3A63]"
                                >

                                    <MdVisibility />

                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleEdit(user)}
                                    disabled={
                                        !EDITABLE_ROLES.includes(user.role)
                                    }
                                    title={
                                        EDITABLE_ROLES.includes(user.role)
                                            ? 'Edit user'
                                            : 'Profile editing is restricted'
                                    }
                                    aria-label={`Edit ${user.name}`}
                                    className="cursor-pointer text-lg text-[#64748b] transition hover:text-[#3B3A63] disabled:cursor-not-allowed disabled:opacity-30"
                                >

                                    <MdEdit />

                                </button>

                                <button
                                    type="button"
                                    disabled
                                    title={
                                        user.role === 'admin'
                                            ? 'Administrator accounts cannot be deleted'
                                            : 'User deletion will be connected later'
                                    }
                                    aria-label={`Delete ${user.name}`}
                                    className="text-lg text-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                                >

                                    <MdDeleteOutline />

                                </button>

                            </div>

                        </div>

                    ))}

                </div>

            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">

                <span className="text-xs text-[#3B3A63]/70">

                    {loading
                        ? 'Loading users...'
                        : error
                            ? 'Unable to load users'
                            : total === 0
                                ? 'Showing 0 users'
                                : `Showing ${start + 1} to ${start + rows.length} of ${total} users`}

                </span>

                <div className="flex items-center gap-2">

                    <button
                        type="button"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1 || loading}
                        aria-label="Previous page"
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded border border-[#3B3A63]/50 text-[#3B3A63] disabled:cursor-not-allowed disabled:opacity-40"
                    >

                        <MdChevronLeft />

                    </button>

                    {Array.from(
                        { length: totalPages },
                        (_, i) => i + 1
                    ).map((number) => (

                        <button
                            key={number}
                            type="button"
                            onClick={() => handlePageChange(number)}
                            disabled={loading}
                            className={`grid h-7 w-7 cursor-pointer place-items-center rounded border border-[#3B3A63]/60 text-xs ${
                                page === number
                                    ? 'bg-[#3B3A63] font-semibold text-white'
                                    : 'text-[#3B3A63] hover:bg-[#EAE5E7]'
                            }`}
                        >

                            {number}

                        </button>

                    ))}

                    <button
                        type="button"
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page >= totalPages || loading}
                        aria-label="Next page"
                        className="grid h-7 w-7 cursor-pointer place-items-center rounded border border-[#3B3A63]/50 text-[#3B3A63] disabled:cursor-not-allowed disabled:opacity-40"
                    >

                        <MdChevronRight />

                    </button>

                </div>

            </div>

            {showAddModal && (
                <AddUserModal
                onClose={() => setShowAddModal(false)}
                onSave={handleAddUser}
            />
        )}

        </section>
    )
}
