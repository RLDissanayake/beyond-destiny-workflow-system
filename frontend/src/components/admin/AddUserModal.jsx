
import { useEffect, useState } from 'react'

import {
    MdPersonAddAlt1, MdPersonOutline, MdMailOutline, MdPhone, MdBadge, MdWorkOutline, MdAdminPanelSettings, MdClose, MdSave,
} from 'react-icons/md'

import { getRoles } from '../../services/roleService'

const ASSIGNABLE_ROLES = [
    'owner',
    'manager',
    'staff',
]

const inputClass =
    'w-full rounded-lg border border-[#3B3A63]/60 bg-[#faf7f0] py-2.5 pl-10 pr-3 text-sm text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/40 focus:border-[#3B3A63] disabled:bg-[#EAE5E7]'

    const labelClass =
    'mb-2 block text-sm font-semibold text-[#3B3A63]'

const iconClass =
    'pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lg text-[#3B3A63]/70'

export default function AddUserModal({
    onClose,
    onSave,
}) {


    const [form, setForm] = useState({
        name: '',
        email: '',
        phone: '',
        role: '',
        jobType: '',
    })


    const [roles, setRoles] = useState([])
    const [loadingRoles, setLoadingRoles] = useState(true)
    const [rolesError, setRolesError] = useState('')

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')


    useEffect(() => {

        let ignore = false

        getRoles()

            .then((data) => {

                if (ignore) return
                const availableRoles = data.roles.filter(
                    (role) =>
                        ASSIGNABLE_ROLES.includes(role.id)
                )

                setRoles(availableRoles)

            })

            .catch((err) => {

                if (!ignore) {
                    setRolesError(
                        err.message || 'Could not load roles.'
                    )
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

    }, [])

    const handleChange = (e) => {

        const { name, value } = e.target

        setForm((prev) => {

            if (name === 'role') {

                return {
                    ...prev,
                    role: value,
                    jobType:
                        value === 'manager'
                            ? 'Manager'
                            : '',
                }

            }

            return {
                ...prev,
                [name]: value,
            }

        })

        setError('')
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
            setError('Full name is required.')
            return
        }

        if (!form.email.trim()) {
            setError('Email address is required.')
            return
        }

        if (!roles.some((role) => role.id === form.role)) {
            setError('Please select a valid role.')
            return
        }

        if (
            form.role === 'staff' &&
            !form.jobType.trim()
        ) {
            setError('Job type is required for staff members.')
            return
        }

        setSaving(true)
        setError('')

        try {

            await onSave({
                name: form.name.trim(),
                email: form.email.trim().toLowerCase(),
                phone: form.phone.trim(),
                role: form.role,
                jobType: form.jobType.trim(),
            })

        } catch (err) {

            setError(
                err.message || 'Could not create user.'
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
                aria-labelledby="add-user-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[92vh] w-full max-w-[600px] overflow-y-auto rounded-2xl bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >


                <div className="flex items-center justify-between border-b border-[#3B3A63]/40 bg-[#DDD8E2] px-6 py-5">

                    <div className="flex items-center gap-4">

                        <div className="grid h-11 w-11 place-items-center rounded-lg bg-[#3B3A63] text-3xl text-white">

                            <MdPersonAddAlt1 />

                        </div>

                        <div>

                            <h2
                                id="add-user-title"
                                className="text-lg font-semibold"
                            >
                                Add New User
                            </h2>

                            <p className="mt-1 text-xs">
                                Create a user and assign a system role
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
                            htmlFor="new-staff-id"
                            className={labelClass}
                        >
                            Staff ID
                        </label>

                        <div className="relative">

                            <MdBadge className={iconClass} />

                            <input
                                id="new-staff-id"
                                type="text"
                                value="Automatically generated"
                                className={`${inputClass} cursor-not-allowed bg-[#EAE5E7]`}
                                disabled
                            />

                        </div>

                        <p className="mt-1.5 text-xs text-[#3B3A63]/60">
                            Staff ID will be generated when the user is saved.
                        </p>

                    </div>

                    <div>

                        <label
                            htmlFor="new-user-name"
                            className={labelClass}
                        >
                            Full Name
                            <span className="text-red-500"> *</span>

                        </label>

                        <div className="relative">

                            <MdPersonOutline className={iconClass} />

                            <input
                                id="new-user-name"
                                type="text"
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                placeholder="Enter full name"
                                className={inputClass}
                                required
                            />

                        </div>

                    </div>

                    <div>

                        <label
                            htmlFor="new-user-email"
                            className={labelClass}
                        >
                            Email Address
                            <span className="text-red-500"> *</span>

                        </label>

                        <div className="relative">

                            <MdMailOutline className={iconClass} />

                            <input
                                id="new-user-email"
                                type="email"
                                name="email"
                                value={form.email}
                                onChange={handleChange}
                                placeholder="Enter email address"
                                className={inputClass}
                                required
                            />

                        </div>

                    </div>

                    <div>

                        <label
                            htmlFor="new-user-phone"
                            className={labelClass}
                        >
                            Contact Number
                        </label>

                        <div className="relative">

                            <MdPhone className={iconClass} />

                            <input
                                id="new-user-phone"
                                type="tel"
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                placeholder="Enter contact number"
                                className={inputClass}
                            />

                        </div>

                    </div>

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">


                        <div>

                            <label
                                htmlFor="new-user-role"
                                className={labelClass}
                            >
                                Role
                                <span className="text-red-500"> *</span>

                            </label>

                            <div className="relative">

                                <MdAdminPanelSettings className={iconClass} />

                                <select
                                    id="new-user-role"
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                    disabled={
                                        loadingRoles ||
                                        Boolean(rolesError)
                                    }
                                    className={inputClass}
                                    required
                                >

                                    <option value="">

                                        {loadingRoles
                                            ? 'Loading roles...'
                                            : 'Select role'}

                                    </option>

                                    {roles.map((role) => (

                                        <option
                                            key={role.id}
                                            value={role.id}
                                        >

                                            {role.name}

                                        </option>

                                    ))}

                                </select>

                            </div>

                            {rolesError && (

                                <p className="mt-2 text-xs text-red-600">
                                    {rolesError}
                                </p>

                            )}

                        </div>

                        <div>

                            <label
                                htmlFor="new-user-job"
                                className={labelClass}
                            >
                                Job Type

                                {form.role === 'staff' && (
                                    <span className="text-red-500"> *</span>
                                )}

                            </label>

                            <div className="relative">

                                <MdWorkOutline className={iconClass} />

                                <input
                                    id="new-user-job"
                                    type="text"
                                    name="jobType"
                                    value={form.jobType}
                                    onChange={handleChange}
                                    placeholder={
                                        form.role === 'owner'
                                            ? 'Not required'
                                            : 'Enter job type'
                                    }
                                    disabled={
                                        !form.role ||
                                        form.role === 'owner' ||
                                        form.role === 'manager'
                                    }
                                    required={form.role === 'staff'}
                                    className={inputClass}
                                />

                            </div>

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

                    <div className="flex justify-end gap-3 border-t border-[#3B3A63]/20 pt-5">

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
                            disabled={
                                saving ||
                                loadingRoles ||
                                Boolean(rolesError) ||
                                roles.length === 0
                            }
                            className="flex min-w-[130px] cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#3B3A63] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2f2d52] disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            <MdSave className="text-base" />

                            {saving
                                ? 'Saving...'
                                : 'Save User'}

                        </button>

                    </div>

                </form>

            </div>

        </div>

    )
}
