import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
    MdPersonOutline,MdGroups,MdManageAccounts,MdAdminPanelSettings,MdBadge,MdArrowBack,MdInfoOutline,MdLockOutline,
} from 'react-icons/md'

import { getRoleById } from '../../services/roleService'

const ROLE_ICONS = {
    owner: MdPersonOutline,
    staff: MdGroups,
    manager: MdManageAccounts,
    admin: MdAdminPanelSettings,
    custom: MdBadge,
}

const PERMISSION_MODULES = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'clients', label: 'Clients' },
    { key: 'projects', label: 'Projects' },
    { key: 'tasks', label: 'Tasks' },
    { key: 'staff', label: 'Staff' },
    { key: 'feedback', label: 'Feedback' },
    { key: 'deliverables', label: 'Deliverables' },
    { key: 'users', label: 'Users' },
    { key: 'roles', label: 'Roles' },
    { key: 'settings', label: 'Settings' },
    { key: 'profile', label: 'Profile' },
]

export default function RoleDetails() {

    const navigate = useNavigate()

    const { roleId } = useParams()

    const [role, setRole] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false

        getRoleById(roleId)
            .then((data) => {
                if (ignore) return

                setRole(data)
                setError('')
            })
            
            .catch((err) => {
                if (!ignore) {
                    setError(err.message)
                    setRole(null)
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

    }, [roleId])

    const RoleIcon =
        ROLE_ICONS[role?.icon] || MdBadge

    const handleBack = () => {
        navigate('/admin/roles')
    }

    return (

        <section className="min-h-[500px] rounded-lg border-2 border-[#3B3A63]/30 bg-[#faf7f0] p-6">

            <button
                type="button"
                onClick={handleBack}
                className="mb-5 flex cursor-pointer items-center gap-2 text-sm font-medium text-[#3B3A63] hover:underline"
            >
                <MdArrowBack className="text-lg" />
                Back to Roles
            </button>

            {loading && (

                <p className="py-12 text-center text-sm text-[#3B3A63]/70">
                    Loading role details...
                </p>

            )}

            {!loading && error && (

                <p className="py-12 text-center text-sm text-red-600">
                    {error}
                </p>

            )}

            {!loading && !error && role && (

                <div className="space-y-6">

                    <div>

                        <h2 className="text-lg font-bold text-[#3B3A63]">
                            Role Details - {role.name}
                        </h2>

                        <p className="mt-1 text-xs text-[#3B3A63]/70">
                            View role information and access permissions
                        </p>

                    </div>

                    <div className="flex flex-wrap items-center gap-6 rounded-xl border border-[#3B3A63]/60 bg-[#faf7f0] p-6">

                        <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full border border-[#3B3A63] bg-[#EAE5E7]">

                            <RoleIcon className="text-6xl text-[#3B3A63]" />

                        </div>

                        <div className="flex-1">

                            <h3 className="text-xl font-semibold text-[#3B3A63]">
                                {role.name}
                            </h3>

                            <p className="mt-2 text-sm leading-relaxed text-[#3B3A63]/80">
                                {role.summary}
                            </p>

                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                        <div className="overflow-hidden rounded-xl border border-[#3B3A63]/60">

                            <div className="flex items-center gap-3 border-b border-[#3B3A63]/30 bg-[#EAE5E7] px-5 py-4">

                                <MdInfoOutline className="text-2xl text-[#3B3A63]" />

                                <h3 className="text-sm font-bold text-[#3B3A63]">
                                    Role Information
                                </h3>

                            </div>

                            <div className="space-y-5 p-5">

                                <div>

                                    <p className="mb-2 text-sm font-semibold text-[#3B3A63]">
                                        Role Name
                                    </p>

                                    <div className="rounded-lg border border-[#3B3A63]/50 px-4 py-3 text-sm text-[#3B3A63]">
                                        {role.name}
                                    </div>

                                </div>

                                <div>

                                    <p className="mb-2 text-sm font-semibold text-[#3B3A63]">
                                        Description
                                    </p>

                                    <div className="min-h-[120px] rounded-lg border border-[#3B3A63]/50 px-4 py-3 text-sm leading-relaxed text-[#3B3A63]">

                                        {role.description}

                                    </div>

                                </div>

                            </div>

                        </div>

                        <div className="overflow-hidden rounded-xl border border-[#3B3A63]/60">

                            <div className="flex items-center gap-3 border-b border-[#3B3A63]/30 bg-[#EAE5E7] px-5 py-4">

                                <MdLockOutline className="text-2xl text-[#3B3A63]" />

                                <h3 className="text-sm font-bold text-[#3B3A63]">
                                    Access Permissions
                                </h3>

                            </div>

                            <div className="p-5">

                                <div className="grid grid-cols-[2fr_1fr_1fr] border-b border-[#3B3A63]/40 pb-3 text-sm font-semibold text-[#3B3A63]">

                                    <span>Module</span>

                                    <span className="text-center">
                                        View
                                    </span>

                                    <span className="text-center">
                                        Edit
                                    </span>

                                </div>

                                {PERMISSION_MODULES.map((module) => (

                                    <div
                                        key={module.key}
                                        className="grid grid-cols-[2fr_1fr_1fr] items-center border-b border-[#3B3A63]/15 py-3 text-sm text-[#3B3A63]"
                                    >

                                        <span>
                                            {module.label}
                                        </span>

                                        <div className="flex justify-center">

                                            <input
                                                type="checkbox"
                                                checked={
                                                    role.permissions?.[module.key]?.view === true
                                                }
                                                disabled
                                                aria-label={`${module.label} view permission`}
                                                className="h-4 w-4 accent-[#3B3A63]"
                                            />

                                        </div>

                                        <div className="flex justify-center">

                                            <input
                                                type="checkbox"
                                                checked={
                                                    role.permissions?.[module.key]?.edit === true
                                                }
                                                disabled
                                                aria-label={`${module.label} edit permission`}
                                                className="h-4 w-4 accent-[#3B3A63]"
                                            />

                                        </div>

                                    </div>

                                ))}

                            </div>

                        </div>

                    </div>

                </div>

            )}

        </section>

    )
}





