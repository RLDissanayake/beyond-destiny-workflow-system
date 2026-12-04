import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    MdPersonOutline,MdGroups,MdManageAccounts,MdAdminPanelSettings,MdAdd,MdBadge,
} from 'react-icons/md'

import { getRoles, createRole } from '../../services/roleService'
import AddRoleModal from '../../components/admin/AddRoleModal'

const ROLE_ICONS = {
    owner: MdPersonOutline,
    staff: MdGroups,
    manager: MdManageAccounts,
    admin: MdAdminPanelSettings,
    custom: MdBadge,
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

        getRoles()
            .then((data) => {
                if (ignore) return

                setRoles(data.roles)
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

    }, [refreshKey])

    const handleViewPermissions = (roleId) => {
        navigate(`/admin/roles/${roleId}`)
    }

    const handleAddRole = async (data) => {

        await createRole(data)

        setShowAddModal(false)
        setLoading(true)
        setError('')
        setRefreshKey((prev) => prev + 1)
    }

    return (
        <section className="min-h-[500px] rounded-lg border-2 border-[#3B3A63]/30 bg-[#faf7f0] p-6">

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

                    <button
                        type="button"
                        onClick={() => setShowAddModal(true)}
                        className="flex items-center gap-1 rounded-md bg-[#3B3A63] px-4 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-70"
                    >
                    <MdAdd className="text-base" />
                    Add Roles
                </button>

            </div>

            {loading && (
                <p className="py-12 text-center text-sm text-[#3B3A63]/70">
                    Loading roles...
                </p>
            )}

            {!loading && error && (
                <p className="py-12 text-center text-sm text-red-600">
                    {error}
                </p>
            )}

            {!loading && !error && roles.length === 0 && (
                <p className="py-12 text-center text-sm text-[#3B3A63]/70">
                    No roles found.
                </p>
            )}

            {!loading && !error && (

                <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4">

                    {roles.map((role) => {

                        const RoleIcon =
                            ROLE_ICONS[role.icon] || MdBadge

                            return (

                            <div
                                key={role.id}
                                className="flex min-h-[260px] flex-col items-center justify-center gap-5 rounded-2xl border border-[#3B3A63] bg-[#E3E1E1] px-5 py-8 shadow-sm transition hover:shadow-md"
                            >

                                <RoleIcon className="text-7xl text-[#3B3A63]" />

                                <h3 className="flex min-h-[48px] items-center text-center text-base font-semibold text-[#3B3A63]">
                                    {role.name}
                                </h3>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleViewPermissions(role.id)
                                    }
                                    className="w-full cursor-pointer rounded-md border border-[#3B3A63] bg-[#faf7f0] px-3 py-2 text-xs font-medium text-[#3B3A63] transition hover:bg-[#3B3A63] hover:text-white"
                                >
                                    View Permissions
                                </button>

                            </div>

                        )
                    })}

                </div>

            )}


            {showAddModal && (
                <AddRoleModal
                    onClose={() => setShowAddModal (false)}
                    onSave={handleAddRole}
                />
            )}

        </section>
    )
}
