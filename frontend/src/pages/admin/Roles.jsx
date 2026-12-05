
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
    MdPersonOutline,
    MdGroups,
    MdManageAccounts,
    MdAdminPanelSettings,
    MdAdd,
    MdBadge,
    MdEdit
} from 'react-icons/md'

import {
    getRoles,
    createRole
} from '../../services/roleService'

import AddRoleModal from '../../components/admin/AddRoleModal'

const ROLE_ICONS = {
    owner: MdPersonOutline,
    staff: MdGroups,
    manager: MdManageAccounts,
    admin: MdAdminPanelSettings,
    custom: MdBadge
}

export default function Roles() {

    const navigate = useNavigate()

    const [roles, setRoles] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showAddModal, setShowAddModal] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)

    useEffect(() => {

        let ignore = false

        const loadRoles = async () => {

            setLoading(true)
            setError('')

            try {

                const data = await getRoles()

                if (ignore) return

                const roleList = Array.isArray(data)
                    ? data
                    : data?.roles

                if (!Array.isArray(roleList)) {
                    throw new Error('Invalid roles response')
                }

                setRoles(roleList)

            } catch (error) {

                if (!ignore) {
                    setError(error.message)
                }

            } finally {

                if (!ignore) {
                    setLoading(false)
                }

            }
        }

        loadRoles()

        return () => {
            ignore = true
        }

    }, [refreshKey])

    const handleViewPermissions = (roleId) => {

        navigate(
            `/admin/roles/${encodeURIComponent(roleId)}`
        )
    }

    const handleEditPermissions = (roleId) => {

        navigate(
            `/admin/roles/${encodeURIComponent(roleId)}?edit=1`
        )
    }

    const handleAddRole = async (data) => {

        await createRole(data)

        setShowAddModal(false)
        setLoading(true)
        setError('')

        setRefreshKey(prev => prev + 1)
    }

    return (

        <section className="min-h-[500px] rounded-lg border-2 border-[#3B3A63]/30 bg-[#faf7f0] p-6">

            {/* Page Header */}

            <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                    <div className="grid h-11 w-11 place-items-center rounded-full bg-[#EAE5E7] text-2xl text-[#3B3A63]">

                        <MdAdminPanelSettings />

                    </div>

                    <div>

                        <h2 className="text-base font-bold text-[#3B3A63]">
                            Manage Roles
                        </h2>

                        <p className="mt-1 text-xs text-[#3B3A63]/70">
                            View and manage system roles and access permissions
                        </p>

                    </div>

                </div>

                {/* Add Roles Button */}

                <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-1 rounded-md bg-[#3B3A63] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-80"
                >

                    <MdAdd className="text-base" />

                    Add Roles

                </button>

            </div>

            {/* Loading Message */}

            {loading && (

                <p className="py-12 text-center text-sm text-[#3B3A63]/70">
                    Loading roles...
                </p>

            )}

            {/* Error Message */}

            {!loading && error && (

                <div className="py-12 text-center">

                    <p className="text-sm text-red-600">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() =>
                            setRefreshKey(prev => prev + 1)
                        }
                        className="mt-4 rounded-md bg-[#3B3A63] px-4 py-2 text-xs font-semibold text-white"
                    >
                        Try Again
                    </button>

                </div>

            )}

            {/* Empty Message */}

            {!loading && !error && roles.length === 0 && (

                <p className="py-12 text-center text-sm text-[#3B3A63]/70">
                    No roles found.
                </p>

            )}

            {/* Role Cards */}

            {!loading && !error && roles.length > 0 && (

                <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">

                    {roles.map(role => {

                        const RoleIcon =
                            ROLE_ICONS[role.icon] || MdBadge

                        const roleId =
                            role.roleId ?? role.id

                        return (

                            <div
                                key={roleId}
                                className="flex min-h-[260px] flex-col items-center justify-center gap-5 rounded-2xl border border-[#3B3A63] bg-[#E3E1E1] px-5 py-8 shadow-sm transition hover:shadow-md"
                            >

                                {/* Role Icon */}

                                <RoleIcon className="text-7xl text-[#3B3A63]" />

                                {/* Role Name */}

                                <h3 className="flex min-h-[48px] items-center text-center text-base font-semibold text-[#3B3A63]">

                                    {role.name}

                                </h3>

                                {/* Action Buttons */}

                                <div className="flex w-full flex-col gap-2">

                                    {/* View Permissions */}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleViewPermissions(roleId)
                                        }
                                        className="w-full cursor-pointer rounded-md border border-[#3B3A63] bg-[#faf7f0] px-3 py-2 text-xs font-medium text-[#3B3A63] transition hover:bg-[#3B3A63] hover:text-white"
                                    >

                                        View Permissions

                                    </button>

                                    {/* Edit Permissions */}

                                    <button
                                        type="button"
                                        onClick={() =>
                                            handleEditPermissions(roleId)
                                        }
                                        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-[#3B3A63] px-3 py-2 text-xs font-medium text-white transition hover:opacity-80"
                                    >

                                        <MdEdit className="text-sm" />

                                        Edit Permissions

                                    </button>

                                </div>

                            </div>

                        )
                    })}

                </div>

            )}

            {/* Add Role Modal */}

            {showAddModal && (

                <AddRoleModal
                    onClose={() => setShowAddModal(false)}
                    onSave={handleAddRole}
                />

            )}

        </section>

    )
}
