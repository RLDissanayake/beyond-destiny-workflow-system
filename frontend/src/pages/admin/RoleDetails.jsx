
import { useEffect, useState } from 'react'
import {
    useNavigate,
    useParams,
    useSearchParams
} from 'react-router-dom'

import {
    MdPersonOutline,
    MdGroups,
    MdManageAccounts,
    MdAdminPanelSettings,
    MdBadge,
    MdArrowBack,
    MdInfoOutline,
    MdLockOutline,
    MdEdit,
    MdSave,
    MdClose
} from 'react-icons/md'

import {
    getRoleById,
    updateRole
} from '../../services/roleService'

const ROLE_ICONS = {
    owner: MdPersonOutline,
    staff: MdGroups,
    manager: MdManageAccounts,
    admin: MdAdminPanelSettings,
    custom: MdBadge
}

const MODULE_ORDER = [
    'dashboard',
    'clients',
    'projects',
    'tasks',
    'staff',
    'feedback',
    'deliverables',
    'users',
    'roles',
    'settings',
    'profile'
]

function formatModuleName(name) {

    return name
        .replace(/[-_]/g, ' ')
        .replace(/\b\w/g, letter => letter.toUpperCase())
}

function createDraft(role) {

    return {
        name: role.name,
        summary: role.summary ?? '',
        description: role.description ?? '',
        permissions: structuredClone(role.permissions ?? {})
    }
}

export default function RoleDetails() {

    const navigate = useNavigate()
    const { roleId } = useParams()
    const [searchParams, setSearchParams] = useSearchParams()

    const editing = searchParams.get('edit') === '1'

    const [role, setRole] = useState(null)
    const [draft, setDraft] = useState(null)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)

    const [error, setError] = useState('')
    const [saveError, setSaveError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {

        let ignore = false

        const loadRole = async () => {

            setLoading(true)
            setError('')
            setSaveError('')
            setSuccess('')
            setRole(null)
            setDraft(null)

            try {

                const data = await getRoleById(roleId)
                const roleData = data?.role ?? data

                if (ignore) return

                if (!roleData?.name) {
                    throw new Error('Role not found.')
                }

                setRole(roleData)
                setDraft(createDraft(roleData))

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

        loadRole()

        return () => {
            ignore = true
        }

    }, [roleId])

    const RoleIcon = ROLE_ICONS[role?.icon] || MdBadge

    const isAdminRole = role?.icon === 'admin'

    const permissionModules = Object.keys(
        draft?.permissions ?? {}
    ).sort((a, b) => {

        const indexA = MODULE_ORDER.indexOf(a)
        const indexB = MODULE_ORDER.indexOf(b)

        const orderA = indexA === -1 ? Infinity : indexA
        const orderB = indexB === -1 ? Infinity : indexB

        return orderA === orderB
            ? a.localeCompare(b)
            : orderA - orderB
    })

    const startEditing = () => {

        setDraft(createDraft(role))
        setSaveError('')
        setSuccess('')
        setSearchParams({ edit: '1' })
    }

    const cancelEditing = () => {

        setDraft(createDraft(role))
        setSaveError('')
        setSearchParams({}, { replace: true })
    }

    const handleChange = (field, value) => {

        setDraft(previous => ({
            ...previous,
            [field]: value
        }))
    }

    const isPermissionLocked = (module, action) => {

        if (!isAdminRole) return false

        // Administrator has no dashboard
        if (module === 'dashboard') return true

        // Prevent Administrator lockout
        if (module === 'roles') return true

        if (
            action === 'view' &&
            ['users', 'profile'].includes(module)
        ) {
            return true
        }

        return false
    }

    const handlePermissionChange = (module, action, checked) => {

        if (!editing || isPermissionLocked(module, action)) {
            return
        }

        setDraft(previous => {

            const permission = {
                ...previous.permissions[module],
                [action]: checked
            }

            // Edit permission requires View permission
            if (action === 'edit' && checked) {
                permission.view = true
            }

            // Removing View also removes Edit
            if (action === 'view' && !checked) {
                permission.edit = false
            }

            return {
                ...previous,
                permissions: {
                    ...previous.permissions,
                    [module]: permission
                }
            }
        })
    }

    const handleSave = async () => {

        if (saving) return

        setSaveError('')
        setSuccess('')

        if (!draft.name.trim() || !draft.description.trim()) {

            setSaveError(
                'Role name and description are required.'
            )

            return
        }

        setSaving(true)

        try {

            const updated = await updateRole(
                role.roleId ?? roleId,
                draft
            )

            const updatedRole = {
                ...role,
                name: updated.name,
                summary: updated.summary,
                description: updated.description,
                permissions: updated.permissions
            }

            setRole(updatedRole)
            setDraft(createDraft(updatedRole))

            setSearchParams({}, { replace: true })

            setSuccess('Role updated successfully.')

        } catch (error) {

            setSaveError(error.message)

        } finally {

            setSaving(false)
        }
    }

    const fieldClass =
        'w-full rounded-lg border border-[#3B3A63]/50 bg-transparent px-4 py-3 text-sm text-[#3B3A63] outline-none'

    return (

        <section className="min-h-[500px] rounded-lg border-2 border-[#3B3A63]/30 bg-[#faf7f0] p-6">

            <button
                type="button"
                onClick={() => navigate('/admin/roles')}
                disabled={saving}
                className="mb-5 flex items-center gap-2 text-sm font-medium text-[#3B3A63] hover:underline"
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

            {!loading && !error && role && draft && (

                <div className="space-y-6">

                    {/* Header */}

                    <div className="flex flex-wrap items-center justify-between gap-4">

                        <div>

                            <h2 className="text-lg font-bold text-[#3B3A63]">
                                {editing ? 'Edit Role' : 'Role Details'} - {role.name}
                            </h2>

                            <p className="mt-1 text-xs text-[#3B3A63]/70">
                                View and manage role information and access permissions
                            </p>

                        </div>

                        {!editing && (

                            <button
                                type="button"
                                onClick={startEditing}
                                className="flex items-center gap-2 rounded-md bg-[#3B3A63] px-4 py-2 text-sm font-semibold text-white"
                            >
                                <MdEdit />
                                Edit Permissions
                            </button>

                        )}

                    </div>

                    {success && (
                        <p className="rounded-md bg-green-100 p-3 text-sm text-green-800">
                            {success}
                        </p>
                    )}

                    {saveError && (
                        <p className="rounded-md bg-red-100 p-3 text-sm text-red-700">
                            {saveError}
                        </p>
                    )}

                    {/* Role Overview */}

                    <div className="flex flex-wrap items-center gap-6 rounded-xl border border-[#3B3A63]/60 bg-[#faf7f0] p-6">

                        <div className="grid h-24 w-24 shrink-0 place-items-center rounded-full border border-[#3B3A63] bg-[#EAE5E7]">

                            <RoleIcon className="text-6xl text-[#3B3A63]" />

                        </div>

                        <div className="flex-1">

                            <h3 className="text-xl font-semibold text-[#3B3A63]">
                                {role.name}
                            </h3>

                            <p className="mt-2 text-sm text-[#3B3A63]/80">
                                {role.summary}
                            </p>

                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">

                        {/* Role Information */}

                        <div className="overflow-hidden rounded-xl border border-[#3B3A63]/60">

                            <div className="flex items-center gap-3 border-b border-[#3B3A63]/30 bg-[#EAE5E7] px-5 py-4">

                                <MdInfoOutline className="text-2xl text-[#3B3A63]" />

                                <h3 className="text-sm font-bold text-[#3B3A63]">
                                    Role Information
                                </h3>

                            </div>

                            <div className="space-y-5 p-5">

                                <div>

                                    <label
                                        htmlFor="role-name"
                                        className="mb-2 block text-sm font-semibold text-[#3B3A63]"
                                    >
                                        Role Name
                                    </label>

                                    <input
                                        id="role-name"
                                        type="text"
                                        value={draft.name}
                                        readOnly={!editing || role.isSystemRole}
                                        disabled={saving}
                                        maxLength={50}
                                        onChange={event =>
                                            handleChange('name', event.target.value)
                                        }
                                        className={fieldClass}
                                    />

                                    {editing && role.isSystemRole && (

                                        <p className="mt-2 flex items-center gap-1 text-xs text-[#3B3A63]/70">
                                            <MdLockOutline />
                                            System role names cannot be changed.
                                        </p>

                                    )}

                                </div>

                                {editing && (

                                    <div>

                                        <label
                                            htmlFor="role-summary"
                                            className="mb-2 block text-sm font-semibold text-[#3B3A63]"
                                        >
                                            Summary
                                        </label>

                                        <input
                                            id="role-summary"
                                            type="text"
                                            value={draft.summary}
                                            disabled={saving}
                                            onChange={event =>
                                                handleChange('summary', event.target.value)
                                            }
                                            className={fieldClass}
                                        />

                                    </div>

                                )}

                                <div>

                                    <label
                                        htmlFor="role-description"
                                        className="mb-2 block text-sm font-semibold text-[#3B3A63]"
                                    >
                                        Description
                                    </label>

                                    <textarea
                                        id="role-description"
                                        rows={5}
                                        value={draft.description}
                                        readOnly={!editing}
                                        disabled={saving}
                                        onChange={event =>
                                            handleChange('description', event.target.value)
                                        }
                                        className={`${fieldClass} min-h-[120px] leading-relaxed`}
                                    />

                                </div>

                            </div>

                        </div>

                        {/* Access Permissions */}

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

                                {permissionModules.length === 0 && (

                                    <p className="py-6 text-center text-sm">
                                        No permission records found.
                                    </p>

                                )}

                                {permissionModules.map(module => (

                                    <div
                                        key={module}
                                        className="grid grid-cols-[2fr_1fr_1fr] items-center border-b border-[#3B3A63]/15 py-3 text-sm text-[#3B3A63]"
                                    >

                                        <span>
                                            {formatModuleName(module)}
                                        </span>

                                        {['view', 'edit'].map(action => (

                                            <div
                                                key={action}
                                                className="flex justify-center"
                                            >

                                                <input
                                                    type="checkbox"
                                                    checked={
                                                        draft.permissions[module]?.[action] === true
                                                    }
                                                    disabled={
                                                        !editing ||
                                                        saving ||
                                                        isPermissionLocked(module, action)
                                                    }
                                                    aria-label={`${formatModuleName(module)} ${action} permission`}
                                                    onChange={event =>
                                                        handlePermissionChange(
                                                            module,
                                                            action,
                                                            event.target.checked
                                                        )
                                                    }
                                                    className="h-4 w-4 accent-[#3B3A63] disabled:cursor-not-allowed"
                                                />

                                            </div>

                                        ))}

                                    </div>

                                ))}

                                {editing && isAdminRole && (

                                    <p className="mt-4 text-xs text-[#3B3A63]/70">
                                        Essential Administrator permissions are protected.
                                    </p>

                                )}

                            </div>

                        </div>

                    </div>

                    {/* Save and Cancel Buttons */}

                    {editing && (

                        <div className="flex flex-wrap justify-end gap-3">

                            <button
                                type="button"
                                onClick={cancelEditing}
                                disabled={saving}
                                className="flex items-center gap-2 rounded-md border border-[#3B3A63] px-5 py-3 text-sm font-semibold text-[#3B3A63]"
                            >

                                <MdClose />

                                Cancel

                            </button>

                            <button
                                type="button"
                                onClick={handleSave}
                                disabled={saving}
                                className="flex items-center gap-2 rounded-md bg-[#3B3A63] px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                            >

                                <MdSave />

                                {saving ? 'Saving...' : 'Save Changes'}

                            </button>

                        </div>

                    )}

                </div>

            )}

        </section>

    )
}
