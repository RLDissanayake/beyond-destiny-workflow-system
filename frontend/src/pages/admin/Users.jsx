
import { useEffect, useState } from 'react'

import {
    FiSearch,
    FiUserPlus,
    FiEye,
    FiEdit2,
    FiX,
    FiChevronLeft,
    FiChevronRight,
    FiSave
} from 'react-icons/fi'

import {
    getUsers,
    createUser,
    updateUser,
    updateUserAccountStatus
} from '../../services/userService'

import { getRoles } from '../../services/roleService'

import AddUserModal from '../../components/admin/AddUserModal'

const PAGE_SIZE = 10

const inputClass =
    'w-full rounded-lg border border-[#3B3A63]/50 bg-transparent px-4 py-3 text-sm text-[#3B3A63] outline-none'

export default function Users() {

    const [users, setUsers] = useState([])
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [total, setTotal] = useState(0)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [actionError, setActionError] = useState('')

    const [showAddModal, setShowAddModal] = useState(false)
    const [selectedUser, setSelectedUser] = useState(null)
    const [editing, setEditing] = useState(false)

    const [credentials, setCredentials] = useState(null)
    const [refreshKey, setRefreshKey] = useState(0)
    const [busyId, setBusyId] = useState(null)

    const totalPages = Math.max(
        1,
        Math.ceil(total / PAGE_SIZE)
    )

    useEffect(() => {

        let ignore = false

        const loadUsers = async () => {

            setLoading(true)
            setError('')

            try {

                const data = await getUsers({
                    search,
                    page,
                    limit: PAGE_SIZE
                })

                if (ignore) return

                if (!Array.isArray(data.users)) {
                    throw new Error('Invalid users response.')
                }

                setUsers(data.users)
                setTotal(data.total ?? 0)

            } catch (error) {

                if (!ignore) {
                    setError(error.message)
                    setUsers([])
                }

            } finally {

                if (!ignore) {
                    setLoading(false)
                }

            }
        }

        loadUsers()

        return () => {
            ignore = true
        }

    }, [search, page, refreshKey])

    const refreshUsers = () => {

        setRefreshKey(previous => previous + 1)
    }

    const handleAddUser = async (data) => {

        const result = await createUser(data)

        setShowAddModal(false)

        if (result.temporaryPassword) {

            setCredentials({
                email: result.user.email,
                password: result.temporaryPassword
            })

        }

        setPage(1)
        refreshUsers()
    }

    const handleView = (user) => {

        setSelectedUser(user)
        setEditing(false)
    }

    const handleEdit = (user) => {

        setSelectedUser(user)
        setEditing(true)
    }

    const handleUpdateUser = async (data) => {

        await updateUser(selectedUser.id, data)

        setSelectedUser(null)
        refreshUsers()
    }

    const handleStatusChange = async (user) => {

        if (busyId !== null) return

        setActionError('')
        setBusyId(user.id)

        try {

            await updateUserAccountStatus(
                user.id,
                !user.isActive
            )

            refreshUsers()

        } catch (error) {

            setActionError(error.message)

        } finally {

            setBusyId(null)

        }
    }

    return (

        <section className="min-h-[500px] rounded-lg border-2 border-[#3B3A63]/30 bg-[#faf7f0] p-6">

            {/* Search and Add User */}

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                <div className="flex w-full max-w-[320px] items-center gap-3 rounded-md border border-[#3B3A63]/50 bg-white px-3 py-2">

                    <FiSearch className="text-[#3B3A63]/60" />

                    <input
                        type="search"
                        placeholder="Search users..."
                        value={search}
                        onChange={event => {
                            setSearch(event.target.value)
                            setPage(1)
                        }}
                        className="w-full bg-transparent text-xs text-[#3B3A63] outline-none"
                    />

                </div>

                <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 rounded-md bg-[#3B3A63] px-4 py-2 text-xs font-semibold text-white"
                >

                    <FiUserPlus size={17} />

                    Add User

                </button>

            </div>

            {/* Newly Created Login Credentials */}

            {credentials && (

                <div className="mb-6 rounded-lg border border-green-600/40 bg-green-50 p-4 text-sm text-green-900">

                    <div className="flex justify-between gap-4">

                        <h3 className="font-semibold">
                            User created successfully
                        </h3>

                        <button
                            type="button"
                            aria-label="Dismiss credentials"
                            onClick={() => setCredentials(null)}
                        >
                            <FiX size={20} />
                        </button>

                    </div>

                    <p className="mt-3">
                        Email: {credentials.email}
                    </p>

                    <p className="mt-2 break-all">
                        Temporary password: {credentials.password}
                    </p>

                    <p className="mt-3 text-xs">
                        Record these credentials securely.
                        The temporary password cannot be retrieved
                        again after closing this message.
                    </p>

                </div>

            )}

            {actionError && (

                <p className="mb-4 rounded-md bg-red-100 p-3 text-sm text-red-700">
                    {actionError}
                </p>

            )}

            {/* Users Table */}

            <div className="overflow-x-auto rounded-xl border border-[#3B3A63]/60">

                <table className="w-full min-w-[950px] text-left text-sm text-[#3B3A63]">

                    <thead className="border-b border-[#3B3A63]/50 bg-[#EAE5E7]">

                        <tr className="text-xs font-semibold">

                            <th className="px-4 py-4">#</th>
                            <th className="px-4 py-4">Staff ID</th>
                            <th className="px-4 py-4">Name</th>
                            <th className="px-4 py-4">Email</th>
                            <th className="px-4 py-4">Role</th>
                            <th className="px-4 py-4">Job Type</th>
                            <th className="px-4 py-4">Status</th>
                            <th className="px-4 py-4">Actions</th>

                        </tr>

                    </thead>

                    <tbody>

                        {loading && (

                            <tr>

                                <td
                                    colSpan={8}
                                    className="py-12 text-center"
                                >
                                    Loading users...
                                </td>

                            </tr>

                        )}

                        {!loading && error && (

                            <tr>

                                <td
                                    colSpan={8}
                                    className="py-12 text-center text-red-600"
                                >
                                    {error}
                                </td>

                            </tr>

                        )}

                        {!loading && !error && users.length === 0 && (

                            <tr>

                                <td
                                    colSpan={8}
                                    className="py-12 text-center"
                                >
                                    No users found.
                                </td>

                            </tr>

                        )}

                        {!loading && !error && users.map((user, index) => (

                            <tr
                                key={user.id}
                                className="border-b border-[#3B3A63]/15 last:border-b-0 hover:bg-[#EAE5E7]/30"
                            >

                                <td className="px-4 py-4">
                                    {(page - 1) * PAGE_SIZE + index + 1}
                                </td>

                                <td className="px-4 py-4">
                                    {user.staffId || '-'}
                                </td>

                                <td className="px-4 py-4 font-medium">
                                    {user.name}
                                </td>

                                <td className="px-4 py-4">
                                    {user.email}
                                </td>

                                <td className="px-4 py-4">
                                    {user.roleName}
                                </td>

                                <td className="px-4 py-4">
                                    {user.jobType || '-'}
                                </td>

                                <td className="px-4 py-4">

                                    <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                                        user.isActive
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-red-100 text-red-700'
                                    }`}>

                                        {user.isActive
                                            ? 'Active'
                                            : 'Inactive'}

                                    </span>

                                </td>

                                <td className="px-4 py-4">

                                    <div className="flex items-center gap-3">

                                        <button
                                            type="button"
                                            title="View user"
                                            aria-label="View user"
                                            onClick={() => handleView(user)}
                                        >
                                            <FiEye size={18} />
                                        </button>

                                        {user.role !== 'admin' && (

                                            <>

                                                <button
                                                    type="button"
                                                    title="Edit user"
                                                    aria-label="Edit user"
                                                    onClick={() => handleEdit(user)}
                                                >
                                                    <FiEdit2 size={17} />
                                                </button>

                                                <button
                                                    type="button"
                                                    disabled={busyId !== null}
                                                    onClick={() =>
                                                        handleStatusChange(user)
                                                    }
                                                    className={`rounded-md border px-2 py-1 text-xs font-medium disabled:opacity-50 ${
                                                        user.isActive
                                                            ? 'border-red-500 text-red-600'
                                                            : 'border-green-600 text-green-700'
                                                    }`}
                                                >

                                                    {busyId === user.id
                                                        ? 'Saving...'
                                                        : user.isActive
                                                            ? 'Deactivate'
                                                            : 'Activate'}

                                                </button>

                                            </>

                                        )}

                                    </div>

                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

            {/* Pagination */}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4">

                <p className="text-xs text-[#3B3A63]/70">

                    {error
                        ? 'Unable to load users'
                        : `${total} users found`}

                </p>

                <div className="flex items-center gap-2">

                    <button
                        type="button"
                        aria-label="Previous page"
                        disabled={page === 1 || loading}
                        onClick={() => setPage(previous => previous - 1)}
                        className="rounded border border-[#3B3A63]/30 p-2 disabled:opacity-30"
                    >
                        <FiChevronLeft />
                    </button>

                    <span className="rounded bg-[#3B3A63] px-3 py-2 text-xs text-white">
                        {page}
                    </span>

                    <button
                        type="button"
                        aria-label="Next page"
                        disabled={page >= totalPages || loading}
                        onClick={() => setPage(previous => previous + 1)}
                        className="rounded border border-[#3B3A63]/30 p-2 disabled:opacity-30"
                    >
                        <FiChevronRight />
                    </button>

                </div>

            </div>

            {/* Add User Modal */}

            {showAddModal && (

                <AddUserModal
                    onClose={() => setShowAddModal(false)}
                    onSave={handleAddUser}
                />

            )}

            {/* View / Edit User Modal */}

            {selectedUser && (

                <UserDetailsModal
                    key={selectedUser.id}
                    user={selectedUser}
                    editing={editing}
                    onClose={() => setSelectedUser(null)}
                    onSave={handleUpdateUser}
                />

            )}

        </section>

    )
}


// VIEW AND EDIT USER DETAILS

function UserDetailsModal({
    user,
    editing,
    onClose,
    onSave
}) {

    const [form, setForm] = useState({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        role: user.role || '',
        jobType: user.jobType || ''
    })

    const [roles, setRoles] = useState([])
    const [loadingRoles, setLoadingRoles] = useState(editing)
    const [roleError, setRoleError] = useState('')
    const [error, setError] = useState('')
    const [saving, setSaving] = useState(false)

    useEffect(() => {

        if (!editing) return

        let ignore = false

        getRoles()
            .then(data => {

                if (ignore) return

                setRoles(
                    data.roles.filter(role =>
                        ['owner', 'manager', 'staff'].includes(role.id)
                    )
                )

            })
            .catch(error => {

                if (!ignore) {
                    setRoleError(error.message)
                }

            })
            .finally(() => {

                if (!ignore) {
                    setLoadingRoles(false)
                }

            })

        return () => {
            ignore = true
        }

    }, [editing])

    const handleChange = (field, value) => {

        setForm(previous => ({

            ...previous,
            [field]: value,

            ...(field === 'role' && value !== 'staff'
                ? { jobType: '' }
                : {})

        }))
    }

    const handleSubmit = async event => {

        event.preventDefault()

        if (!editing || saving) return

        setError('')

        if (!form.name.trim() || !form.email.trim()) {

            setError('Name and email are required.')
            return

        }

        if (form.role === 'staff' && !form.jobType.trim()) {

            setError('Job type is required for Staff.')
            return

        }

        setSaving(true)

        try {

            await onSave(form)

        } catch (error) {

            setError(error.message)

        } finally {

            setSaving(false)

        }
    }

    return (

        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="user-details-title"
                className="max-h-[90vh] w-full max-w-[600px] overflow-y-auto rounded-xl bg-[#FAF7F1] text-[#3B3A63]"
            >

                <div className="flex items-center justify-between border-b border-[#3B3A63]/30 bg-[#DFD9E3] p-5">

                    <h2
                        id="user-details-title"
                        className="text-lg font-semibold"
                    >
                        {editing ? 'Edit User' : 'User Details'}
                    </h2>

                    <button
                        type="button"
                        aria-label="Close"
                        disabled={saving}
                        onClick={onClose}
                    >
                        <FiX size={23} />
                    </button>

                </div>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >

                    <div>

                        <label
                            htmlFor="detail-staff-id"
                            className="mb-2 block text-sm font-medium"
                        >
                            Staff ID
                        </label>

                        <input
                            id="detail-staff-id"
                            value={user.staffId || 'Not applicable'}
                            readOnly
                            className={`${inputClass} bg-[#EAE5E7]`}
                        />

                    </div>

                    {[
                        ['name', 'Full Name', 'text'],
                        ['email', 'Email Address', 'email'],
                        ['phone', 'Contact Number', 'tel']
                    ].map(([key, label, type]) => (

                        <div key={key}>

                            <label
                                htmlFor={`detail-${key}`}
                                className="mb-2 block text-sm font-medium"
                            >
                                {label}
                            </label>

                            <input
                                id={`detail-${key}`}
                                type={type}
                                value={form[key]}
                                readOnly={!editing}
                                disabled={saving}
                                required={key !== 'phone'}
                                onChange={event =>
                                    handleChange(key, event.target.value)
                                }
                                className={inputClass}
                            />

                        </div>

                    ))}

                    <div>

                        <label
                            htmlFor="detail-role"
                            className="mb-2 block text-sm font-medium"
                        >
                            Role
                        </label>

                        {editing ? (

                            <select
                                id="detail-role"
                                value={form.role}
                                required
                                disabled={loadingRoles || saving}
                                onChange={event =>
                                    handleChange('role', event.target.value)
                                }
                                className={inputClass}
                            >

                                <option value="">
                                    {loadingRoles
                                        ? 'Loading roles...'
                                        : 'Select role'}
                                </option>

                                {roles.map(role => (

                                    <option
                                        key={role.id}
                                        value={role.id}
                                    >
                                        {role.name}
                                    </option>

                                ))}

                            </select>

                        ) : (

                            <input
                                id="detail-role"
                                value={user.roleName}
                                readOnly
                                className={inputClass}
                            />

                        )}

                    </div>

                    {form.role === 'staff' && (

                        <div>

                            <label
                                htmlFor="detail-job-type"
                                className="mb-2 block text-sm font-medium"
                            >
                                Job Type
                            </label>

                            <input
                                id="detail-job-type"
                                required={editing}
                                value={form.jobType}
                                readOnly={!editing}
                                disabled={saving}
                                onChange={event =>
                                    handleChange(
                                        'jobType',
                                        event.target.value
                                    )
                                }
                                className={inputClass}
                            />

                        </div>

                    )}

                    <div>

                        <p className="mb-2 text-sm font-medium">
                            Account Status
                        </p>

                        <span className={user.isActive
                            ? 'text-green-700'
                            : 'text-red-600'}
                        >

                            {user.isActive ? 'Active' : 'Inactive'}

                        </span>

                    </div>

                    {(error || roleError) && (

                        <p className="text-sm text-red-600">
                            {error || roleError}
                        </p>

                    )}

                    <div className="flex justify-end gap-3 border-t border-[#3B3A63]/20 pt-5">

                        <button
                            type="button"
                            onClick={onClose}
                            disabled={saving}
                            className="rounded-md border border-[#3B3A63] px-5 py-2 text-sm font-medium"
                        >

                            {editing ? 'Cancel' : 'Close'}

                        </button>

                        {editing && (

                            <button
                                type="submit"
                                disabled={
                                    saving ||
                                    loadingRoles ||
                                    Boolean(roleError)
                                }
                                className="flex items-center gap-2 rounded-md bg-[#3B3A63] px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
                            >

                                <FiSave />

                                {saving ? 'Saving...' : 'Save Changes'}

                            </button>

                        )}

                    </div>

                </form>

            </div>

        </div>

    )
}
