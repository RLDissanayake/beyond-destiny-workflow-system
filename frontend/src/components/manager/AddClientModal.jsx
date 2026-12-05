import { useEffect,useState } from 'react'
import { createPortal } from 'react-dom'
import { getPackages } from '../../services/packageService'

import {
    MdPersonOutline,
    MdPhone,
    MdMailOutline,
    MdCalendarToday,
    MdAccessTime,
    MdLocationOn,
    MdInventory2,
    MdDescription,
    MdEvent,
    MdClose,
} from 'react-icons/md'

const inputClass =
    'w-full rounded-xl border border-[#3B3A63]/70 bg-[#faf7f0] px-4 py-2 text-sm text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/40 focus:border-[#3B3A63]'

const labelClass =
    'mb-2 flex items-center gap-3 text-sm text-[#3B3A63]'

export default function AddClientModal({
    onClose,
    onSave,
    client = null,
}) {


    const [form, setForm] = useState({
        groomName: client?.groomName || '',
        brideName: client?.brideName || '',
        phone: client?.phone || '',
        email: client?.email || '',
        eventType: client?.eventType || '',
        functionDate: client?.functionDate || '',
        session: client?.session || '',
        packageId: client?.packageId || '',
        venue: client?.venue || '',
        address: client?.address || '',
        additionalDetails: client?.additionalDetails || '',
    })


    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')
    const [packages, setPackages] = useState([])
    const [loadingPackages, setLoadingPackages] = useState(true)
    const [packageError, setPackageError] = useState('')

useEffect(() => {
    let ignore = false

    getPackages({
        page: 1,
        limit: 1000,
    })
        .then((data) => {
            if (ignore) return

            setPackages(
                data.packages.filter(
                    (pkg) => (pkg.isActive && pkg.categoryActive) || String(pkg.id) === String(client?.packageId)
                )
            )
        })
        .catch((err) => {
            if (!ignore) {
                setPackageError(err.message)
            }
        })
        .finally(() => {
            if (!ignore) {
                setLoadingPackages(false)
            }
        })

    return () => {
        ignore = true
    }

}, [])

const eventTypes = Array.from(
    new Set([
        'Wedding',
        'Minions By BD',
        client?.eventType,
        ...packages.map((pkg) => pkg.eventType),
    ])
).filter(Boolean)


    const handleChange = (e) => {
        const { name, value } = e.target

        setForm((prev) => ({
            ...prev,
            [name]: value,

            ...(name === 'eventType'
                ? { packageId: '' }
                : {}),
        }))
    }

    const availablePackages = packages.filter(
        (pkg) =>
            ((pkg.isActive && pkg.categoryActive) || String(pkg.id) === String(client?.packageId)) &&
            pkg.eventType === form.eventType
    )


    const handleClose = () => {
        if (!saving) onClose()
    }


    const handleSubmit = async (e) => {
        e.preventDefault()

        if (saving) return

        const fields = new FormData(e.currentTarget)
        const data = Object.fromEntries(
            Object.keys(form).map((key) => [key, String(fields.get(key) ?? '').trim()])
        )

        setForm(data)

        const requiredFields = [
            ['groomName', 'Groom / Client Name'],
            ...(data.eventType === 'Wedding' ? [['brideName', 'Bride Name']] : []),
            ['phone', 'Contact Number'],
            ['email', 'Email Address'],
            ['eventType', 'Event Type'],
            ['functionDate', 'Function Date'],
            ['packageId', 'Selected Package'],
        ]

        const missing = requiredFields.filter(([key]) => !data[key]).map(([, label]) => label)

        if (missing.length) {
            setError(`Please complete: ${missing.join(', ')}.`)
            return
        }

        const packageId = Number(data.packageId)

        if (!Number.isSafeInteger(packageId) || packageId <= 0 || !packages.some((pkg) => Number(pkg.id) === packageId && pkg.eventType === data.eventType)) {
            setError('Select a valid package for the selected event type.')
            return
        }

        setSaving(true)
        setError('')

        try {
            await onSave({ ...data, name: [data.groomName, data.brideName].filter(Boolean).join(' & '), packageId })
        } catch (err) {
            setError(err.message || 'Could not save client.')
        } finally {
            setSaving(false)
        }
    }


    return createPortal(
    <div
        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 p-4"
        onClick={handleClose}
    >

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="client-modal-title"
                onClick={(e) => e.stopPropagation()}
                className="max-h-[94vh] w-full max-w-[900px] overflow-y-auto rounded-2xl bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >


                <div className="flex items-center justify-between border-b border-[#3B3A63]/50 bg-[#DDD8E2] px-6 py-5">

                    <div className="flex items-center gap-4">

                        <div className="grid h-11 w-11 place-items-center rounded-md bg-[#3B3A63] text-3xl text-white">
                            <MdPersonOutline />
                        </div>

                        <div>

                            <h2
                                id="client-modal-title"
                                className="text-xl font-semibold"
                            >
                                {client ? 'Edit Client' : 'Add Client'}
                            </h2>

                            <p className="mt-1 text-sm">
                                Enter the client's details below
                            </p>

                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={saving}
                        aria-label="Close modal"
                        className="cursor-pointer text-xl hover:text-red-600 disabled:opacity-50"
                    >
                        <MdClose />
                    </button>

                </div>


                <form
                    onSubmit={handleSubmit}
                    className="space-y-5 p-6"
                >


                    <div className="overflow-hidden rounded-2xl border border-[#3B3A63]/70">


                        <div className="flex items-center gap-3 bg-[#EAE5E7] px-5 py-4">

                            <MdPersonOutline className="text-2xl" />

                            <div>
                                <h3 className="text-sm font-bold">
                                    Client Details
                                </h3>

                                <p className="text-xs">
                                    Basic Information about the client
                                </p>
                            </div>

                        </div>


                        <div className="space-y-5 px-6 py-5">
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>

                                <label
                                    htmlFor="client-name"
                                    className={labelClass}
                                >
                                    <MdPersonOutline className="text-lg" />
                                    {form.eventType === 'Wedding' ? "Groom's Full Name *" : 'Groom / Client Name *'}
                                </label>

                                <input
                                    id="client-name"
                                    type="text"
                                    name="groomName"
                                    value={form.groomName}
                                    onChange={handleChange}
                                    placeholder="Enter full name"
                                    className={`${inputClass} shadow-sm`}
                                    required
                                />

                            </div>

                            <div>
                                <label htmlFor="client-bride" className={labelClass}>
                                    <MdPersonOutline className="text-lg" />
                                    {form.eventType === 'Wedding' ? "Bride's Full Name *" : 'Bride / Second Client Name'}
                                </label>
                                <input id="client-bride" type="text" name="brideName" value={form.brideName} onChange={handleChange} placeholder="Enter bride's name" className={`${inputClass} shadow-sm`} required={form.eventType === 'Wedding'} />
                            </div>
                            </div>
                            <div>
                                <label htmlFor="client-address" className={labelClass}>Address</label>
                                <input id="client-address" name="address" value={form.address} onChange={handleChange} className={inputClass} />
                            </div>
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <div>

                                    <label
                                        htmlFor="client-phone"
                                        className={labelClass}
                                    >
                                        <MdPhone className="text-lg" />
                                        Contact Number
                                    </label>

                                    <input
                                        id="client-phone"
                                        type="tel"
                                        name="phone"
                                        value={form.phone}
                                        onChange={handleChange}
                                        placeholder="ex: 0771234567"
                                        className={`${inputClass} shadow-sm`}
                                        required
                                    />

                                </div>

                                <div>

                                    <label
                                        htmlFor="client-email"
                                        className={labelClass}
                                    >
                                        <MdMailOutline className="text-xl" />
                                        Email Address
                                    </label>

                                    <input
                                        id="client-email"
                                        type="email"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        placeholder="ex: kasun@gmail.com"
                                        className={`${inputClass} shadow-sm`}
                                        required
                                    />

                                </div>

                            </div>

                        </div>

                        <div className="flex items-center gap-3 bg-[#EAE5E7] px-5 py-4">

                            <MdDescription className="text-2xl" />

                            <div>

                                <h3 className="text-sm font-bold">
                                    Event Details
                                </h3>

                                <p className="text-xs">
                                    Details about the event booking
                                </p>

                            </div>

                        </div>


                        <div className="grid grid-cols-1 gap-5 px-6 py-5 sm:grid-cols-2">

                            <div>

                                <label
                                    htmlFor="client-event"
                                    className={labelClass}
                                >
                                    <MdEvent className="text-xl" />
                                    Event Type
                                </label>

<select
    id="client-event"
    name="eventType"
    value={form.eventType}
    onChange={handleChange}
    className={inputClass}
>
    <option value="">
        Select Event Type
    </option>

    {eventTypes.map((type) => (
        <option
            key={type}
            value={type}
        >
            {type}
        </option>
    ))}
</select>

                            </div>

                            <div>

                                <label
                                    htmlFor="function-date"
                                    className={labelClass}
                                >
                                    <MdCalendarToday className="text-xl" />
                                    Function Date
                                </label>

                                <input
                                    id="function-date"
                                    type="date"
                                    name="functionDate"
                                    value={form.functionDate}
                                    onChange={handleChange}
                                    className={inputClass}
                                />

                            </div>

                            <div>

                                <label
                                    htmlFor="client-session"
                                    className={labelClass}
                                >
                                    <MdAccessTime className="text-xl" />
                                    Session
                                </label>

                                <select
                                    id="client-session"
                                    name="session"
                                    value={form.session}
                                    onChange={handleChange}
                                    className={inputClass}
                                >

                                    <option value="">
                                        Select Session
                                    </option>

                                    <option value="Morning">
                                        Morning
                                    </option>

                                    <option value="Afternoon">
                                        Afternoon
                                    </option>

                                    <option value="Night">
                                        Night
                                    </option>

                                </select>

                            </div>

                            <div>

                                <label
                                    htmlFor="client-package"
                                    className={labelClass}
                                >
                                    <MdInventory2 className="text-xl" />
                                    Selected Package
                                </label>

                                <select
    id="client-package"
    name="packageId"
    value={form.packageId}
    onChange={handleChange}
    disabled={
        !form.eventType ||
        loadingPackages ||
        Boolean(packageError)
    }
    className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
>
    <option value="">
        {loadingPackages
            ? 'Loading packages...'
            : !form.eventType
                ? 'Select Event Type First'
                : availablePackages.length === 0
                    ? 'No packages available'
                    : 'Select Package'}
    </option>

    {availablePackages.map((pkg) => (
        <option
            key={pkg.id}
            value={pkg.id}
        >
            {pkg.categoryName} - {pkg.name}
        </option>
    ))}
</select>

{packageError && (
    <p className="mt-1 text-xs text-red-600">
        {packageError}
    </p>
)}
                            </div>


                            <div>

                                <label
                                    htmlFor="client-venue"
                                    className={labelClass}
                                >
                                    <MdLocationOn className="text-xl" />
                                    Venue
                                </label>

                                <input
                                    id="client-venue"
                                    type="text"
                                    name="venue"
                                    value={form.venue}
                                    onChange={handleChange}
                                    placeholder="Location"
                                    className={inputClass}
                                />

                            </div>

                        </div>

                    </div>

                    <div className="overflow-hidden rounded-2xl border border-[#3B3A63]/70">

                        <div className="flex items-center gap-3 bg-[#EAE5E7] px-5 py-4">

                            <MdDescription className="text-2xl" />

                            <div>

                                <h3 className="text-sm font-bold">
                                    Additional Details
                                </h3>

                                <p className="text-xs">
                                    Any special request or additional information
                                </p>

                            </div>

                        </div>

                        <textarea
                            name="additionalDetails"
                            value={form.additionalDetails}
                            onChange={handleChange}
                            aria-label="Additional details"
                            placeholder="Any special requests, preferences or additional information, client requirements..."
                            rows={4}
                            className="w-full resize-none bg-transparent p-5 text-sm outline-none placeholder:text-[#3B3A63]/50"
                        />

                    </div>

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    <div className="flex justify-end gap-4">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={saving}
                            className="min-w-[120px] cursor-pointer rounded-xl border border-[#3B3A63] bg-[#DDD8E2] px-5 py-2.5 text-xs font-semibold hover:bg-[#cbc5d5] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="min-w-[120px] cursor-pointer rounded-xl bg-[#3B3A63] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#2f2d52] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving
                                ? 'Saving...'
                                : 'Save & Confirm'}
                        </button>

                    </div>

                </form>

            </div>

        </div>,
        document.body
    )
}
