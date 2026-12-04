
import { useState } from 'react'
import {
    MdAdminPanelSettings, MdClose, MdLockOutline, MdSave,
} from 'react-icons/md'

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

const inputClass =
    'w-full rounded-lg border border-[#3B3A63]/60 bg-[#faf7f0] px-4 py-2.5 text-sm text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/40 focus:border-[#3B3A63]'


function createInitialPermissions() {
    return Object.fromEntries(
        PERMISSION_MODULES.map((module) => [
            module.key,
            {
                view: false,
                edit: false,
            },
        ])
    )
}

export default function AddRoleModal({
    onClose,
    onSave,
}) {


    const [form, setForm] = useState({
        name: '',
        summary: '',
        description: '',
    })

    const [permissions, setPermissions] = useState(
        createInitialPermissions
    )


    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')


    const handleChange = (e) => {

        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }))
    }


    const handlePermissionChange = (
        moduleKey,
        permissionType,
        checked
    ) => {

        setPermissions((prev) => {

            const updated = {
                ...prev[moduleKey],
                [permissionType]: checked,
            }


            if (
                permissionType === 'edit' &&
                checked
            ) {
                updated.view = true
            }

            if (
                permissionType === 'view' &&
                !checked
            ) {
                updated.edit = false
            }

            return {
                ...prev,
                [moduleKey]: updated,
            }
        })
    }


    const handleClose = () => {
        if (!saving) {
            onClose()
        }
    }


    const handleSubmit = async (e) => {

        e.preventDefault()

        if (saving) return

        if (!form.name.trim()) {
            setError('Role name is required.')
            return
        }

        if (!form.description.trim()) {
            setError('Role description is required.')
            return
        }

        setSaving(true)
        setError('')

        try {

            await onSave({
                name: form.name.trim(),
                summary: form.summary.trim(),
                description: form.description.trim(),
                permissions,
            })

        } catch (err) {

            setError(
                err.message || 'Could not create role.'
            )

        } finally {

            setSaving(false)

        }
    }

    return (

        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
            onClick={handleClose}
        >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-role-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[92vh] w-full max-w-[650px] overflow-y-auto rounded-2xl bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >

                <div className="flex items-center justify-between border-b border-[#3B3A63]/40 bg-[#DDD8E2] px-6 py-5">

                    <div className="flex items-center gap-4">

                        <div className="grid h-11 w-11 place-items-center rounded-lg bg-[#3B3A63] text-3xl text-white">

                            <MdAdminPanelSettings />

                        </div>

                        <div>

                            <h2
                                id="add-role-title"
                                className="text-lg font-semibold"
                            >
                                Add New Role
                            </h2>

                            <p className="mt-1 text-xs">
                                Create a role and configure its access permissions
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={saving}
                        aria-label="Close popup"
                        className="cursor-pointer text-2xl hover:text-red-600 disabled:opacity-50"
                    >

                        <MdClose />

                    </button>

                </div>


                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >


                    <div>

                        <label
                            htmlFor="role-name"
                            className="mb-2 block text-sm font-semibold"
                        >
                            Role Name
                            <span className="text-red-500"> *</span>

                        </label>

                        <input
                            id="role-name"
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Enter role name"
                            className={inputClass}
                            required
                        />

                    </div>

                    <div>

                        <label
                            htmlFor="role-summary"
                            className="mb-2 block text-sm font-semibold"
                        >
                            Summary
                        </label>

                        <input
                            id="role-summary"
                            type="text"
                            name="summary"
                            value={form.summary}
                            onChange={handleChange}
                            placeholder="Enter a short role summary"
                            className={inputClass}
                        />

                    </div>

                    <div>

                        <label
                            htmlFor="role-description"
                            className="mb-2 block text-sm font-semibold"
                        >

                            Description
                            <span className="text-red-500"> *</span>

                        </label>

                        <textarea
                            id="role-description"
                            name="description"
                            value={form.description}
                            onChange={handleChange}
                            placeholder="Describe the responsibilities of this role"
                            rows={3}
                            className={`${inputClass} resize-none`}
                            required
                        />

                    </div>

                    <div className="overflow-hidden rounded-xl border border-[#3B3A63]/60">

                        <div className="flex items-center gap-3 border-b border-[#3B3A63]/30 bg-[#EAE5E7] px-5 py-4">

                            <MdLockOutline className="text-2xl" />

                            <div>
                                <h3 className="text-sm font-bold">
                                    Access Permissions
                                </h3>

                                <p className="mt-1 text-xs">
                                    Select the modules this role can access
                                </p>
                            </div>

                        </div>

                        <div className="p-5">

                            <div className="grid grid-cols-[2fr_1fr_1fr] border-b border-[#3B3A63]/40 pb-3 text-sm font-semibold">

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
                                    className="grid grid-cols-[2fr_1fr_1fr] items-center border-b border-[#3B3A63]/15 py-3 text-sm"
                                >

                                    <span>
                                        {module.label}
                                    </span>

                                    <div className="flex justify-center">

                                        <input
                                            type="checkbox"
                                            checked={
                                                permissions[module.key].view
                                            }
                                            onChange={(e) =>
                                                handlePermissionChange(
                                                    module.key,
                                                    'view',
                                                    e.target.checked
                                                )
                                            }
                                            aria-label={`${module.label} view permission`}
                                            className="h-4 w-4 cursor-pointer accent-[#3B3A63]"
                                        />

                                    </div>

                                    <div className="flex justify-center">

                                        <input
                                            type="checkbox"
                                            checked={
                                                permissions[module.key].edit
                                            }
                                            onChange={(e) =>
                                                handlePermissionChange(
                                                    module.key,
                                                    'edit',
                                                    e.target.checked
                                                )
                                            }
                                            aria-label={`${module.label} edit permission`}
                                            className="h-4 w-4 cursor-pointer accent-[#3B3A63]"
                                        />

                                    </div>

                                </div>

                            ))}

                        </div>

                    </div>


                    {error && (

                        <p
                            role="alert"
                            className="text-sm text-red-600"
                        >
                            {error}
                        </p>

                    )}

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={saving}
                            className="min-w-[110px] cursor-pointer rounded-lg border border-[#3B3A63] bg-[#DDD8E2] px-5 py-2.5 text-xs font-semibold hover:bg-[#cbc5d5] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="flex min-w-[130px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#3B3A63] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2f2d52] disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            <MdSave className="text-base" />

                            {saving
                                ? 'Saving...'
                                : 'Save Role'}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    )
}
