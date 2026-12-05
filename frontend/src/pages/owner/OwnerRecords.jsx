
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import {
    FiSearch,
    FiEye,
    FiLock,
    FiArrowLeft,
    FiChevronLeft,
    FiChevronRight,
    FiUsers,
    FiFolder
} from 'react-icons/fi'

import { getOwnerRecords } from '../../services/ownerService'

const PAGE_SIZE = 10

const CONFIG = {

    clients: {

        title: 'Clients',
        singular: 'Client',
        icon: FiUsers,
        nameKey: 'client_name',

        columns: [
            ['id', 'Client ID'],
            ['client_name', 'Client Name'],
            ['primary_contact', 'Contact Number'],
            ['email', 'Email'],
            ['event_type', 'Event Type'],
            ['function_date', 'Function Date']
        ],

        fields: [
            ['id', 'Client ID'],
            ['bride_full_name', 'Bride Name'],
            ['groom_full_name', 'Groom Name'],
            ['primary_contact', 'Contact Number'],
            ['email', 'Email Address'],
            ['address', 'Address'],
            ['event_type', 'Event Type'],
            ['function_date', 'Function Date'],
            ['session', 'Session'],
            ['location', 'Location'],
            ['selected_package', 'Selected Package'],
            ['additional_details', 'Additional Details']
        ]
    },

    projects: {

        title: 'Projects',
        singular: 'Project',
        icon: FiFolder,
        nameKey: 'project_name',

        columns: [
            ['project_code', 'Project ID'],
            ['project_name', 'Project Name'],
            ['client_name', 'Client'],
            ['event_date', 'Event Date'],
            ['deadline', 'Deadline'],
            ['current_stage', 'Status / Stage']
        ],

        fields: [
            ['id', 'Database Project ID'],
            ['project_code', 'Project Code'],
            ['project_name', 'Project Name'],
            ['client_name', 'Client Name'],
            ['event_date', 'Event Date'],
            ['deadline', 'Deadline'],
            ['current_stage', 'Current Stage'],
            ['notes', 'Notes']
        ]
    }

}

function displayValue(value) {

    return value === null ||
        value === undefined ||
        value === ''
        ? 'N/A'
        : String(value)

}

export default function OwnerRecords({ type }) {

    const { id } = useParams()

    const config = CONFIG[type]
    const PageIcon = config.icon

    const [records, setRecords] = useState([])
    const [record, setRecord] = useState(null)

    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {

        let ignore = false

        const loadRecords = async () => {

            setLoading(true)
            setError('')
            setRecords([])
            setRecord(null)

            try {

                const data = await getOwnerRecords(type, id)

                if (ignore) return

                if (id) {

                    if (!data || Array.isArray(data)) {

                        throw new Error(
                            `${config.singular} not found.`
                        )

                    }

                    setRecord(data)

                } else {

                    if (!Array.isArray(data)) {

                        throw new Error(
                            'Invalid records response.'
                        )

                    }

                    setRecords(data)
                    setPage(1)
                    setSearch('')

                }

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

        loadRecords()

        return () => {
            ignore = true
        }

    }, [type, id])

    const filteredRecords = records.filter(item =>

        config.columns.some(([key]) =>

            String(item[key] ?? '')
                .toLowerCase()
                .includes(search.trim().toLowerCase())

        )

    )

    const totalPages = Math.max(
        1,
        Math.ceil(filteredRecords.length / PAGE_SIZE)
    )

    const visibleRecords = filteredRecords.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
    )

    return (

        <section className="min-h-[500px] rounded-lg border-2 border-[#3B3A63]/30 bg-[#faf7f0] p-6 text-[#3B3A63]">

            {/* Page Heading */}

            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                    <div className="grid h-11 w-11 place-items-center rounded-full bg-[#EAE5E7]">

                        <PageIcon size={23} />

                    </div>

                    <div>

                        <h2 className="text-base font-bold">

                            {id
                                ? `${config.singular} Details`
                                : config.title}

                        </h2>

                        <p className="mt-1 text-xs opacity-70">
                            View registered {type}
                        </p>

                    </div>

                </div>

                <div className="flex items-center gap-2 rounded-md bg-[#EAE5E7] px-3 py-2 text-xs font-medium">

                    <FiLock />

                    View Only

                </div>

            </div>

            {id && (

                <Link
                    to={`/owner/${type}`}
                    className="mb-6 flex w-fit items-center gap-2 text-sm font-medium hover:underline"
                >

                    <FiArrowLeft />

                    Back to {config.title}

                </Link>

            )}

            {/* Loading and Errors */}

            {loading && (

                <p className="py-12 text-center text-sm">
                    Loading {type}...
                </p>

            )}

            {!loading && error && (

                <p className="py-12 text-center text-sm text-red-600">
                    {error}
                </p>

            )}

            {/* Individual Record Details */}

            {!loading && !error && id && record && (

                <div className="space-y-6">

                    <div className="rounded-xl border border-[#3B3A63]/40 p-5">

                        <h3 className="text-xl font-semibold">

                            {displayValue(
                                record[config.nameKey]
                            )}

                        </h3>

                    </div>

                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

                        {config.fields.map(([key, label]) => (

                            <div key={key}>

                                <label
                                    htmlFor={`owner-${key}`}
                                    className="mb-2 block text-sm font-medium"
                                >

                                    {label}

                                </label>

                                <textarea
                                    id={`owner-${key}`}
                                    readOnly
                                    rows={
                                        ['notes', 'additional_details', 'address']
                                            .includes(key)
                                            ? 3
                                            : 1
                                    }
                                    value={displayValue(record[key])}
                                    className="w-full resize-none rounded-lg border border-[#A9A7BA] bg-[#ECEAEF] px-4 py-3 text-sm outline-none"
                                />

                            </div>

                        ))}

                    </div>

                    {type === 'projects' && record.client_id && (

                        <Link
                            to={`/owner/clients/${record.client_id}`}
                            className="inline-flex items-center gap-2 rounded-md bg-[#3B3A63] px-4 py-2 text-sm text-white"
                        >

                            <FiEye />

                            View Client Details

                        </Link>

                    )}

                </div>

            )}

            {/* Records List */}

            {!loading && !error && !id && (

                <>

                    {/* Search */}

                    <div className="mb-6 flex max-w-[320px] items-center gap-3 rounded-md border border-[#3B3A63]/50 bg-white px-3 py-2">

                        <FiSearch className="opacity-60" />

                        <input
                            type="search"
                            placeholder={`Search ${type}...`}
                            value={search}
                            onChange={event => {
                                setSearch(event.target.value)
                                setPage(1)
                            }}
                            className="w-full bg-transparent text-xs outline-none"
                        />

                    </div>

                    {/* Table */}

                    <div className="overflow-x-auto rounded-xl border border-[#3B3A63]/50">

                        <table className="w-full min-w-[850px] text-left text-sm">

                            <thead className="border-b border-[#3B3A63]/40 bg-[#EAE5E7]">

                                <tr>

                                    <th className="px-4 py-4 text-xs">
                                        #
                                    </th>

                                    {config.columns.map(([key, label]) => (

                                        <th
                                            key={key}
                                            className="px-4 py-4 text-xs font-semibold"
                                        >

                                            {label}

                                        </th>

                                    ))}

                                    <th className="px-4 py-4 text-xs">
                                        Actions
                                    </th>

                                </tr>

                            </thead>

                            <tbody>

                                {visibleRecords.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={
                                                config.columns.length + 2
                                            }
                                            className="py-12 text-center"
                                        >

                                            No {type} found.

                                        </td>

                                    </tr>

                                )}

                                {visibleRecords.map((item, index) => (

                                    <tr
                                        key={item.id}
                                        className="border-b border-[#3B3A63]/15 last:border-b-0 hover:bg-[#EAE5E7]/30"
                                    >

                                        <td className="px-4 py-4">

                                            {(page - 1) * PAGE_SIZE + index + 1}

                                        </td>

                                        {config.columns.map(([key]) => (

                                            <td
                                                key={key}
                                                className="px-4 py-4"
                                            >

                                                {displayValue(item[key])}

                                            </td>

                                        ))}

                                        <td className="px-4 py-4">

                                            <Link
                                                to={`/owner/${type}/${encodeURIComponent(item.id)}`}
                                                title={`View ${config.singular}`}
                                                aria-label={`View ${config.singular}`}
                                                className="flex items-center gap-2 text-sm font-medium hover:underline"
                                            >

                                                <FiEye size={18} />

                                                View

                                            </Link>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                    {/* Pagination */}

                    <div className="mt-5 flex items-center justify-between gap-4">

                        <p className="text-xs opacity-70">

                            {filteredRecords.length} {type} found

                        </p>

                        <div className="flex items-center gap-2">

                            <button
                                type="button"
                                disabled={page === 1}
                                onClick={() =>
                                    setPage(previous => previous - 1)
                                }
                                aria-label="Previous page"
                                className="rounded border border-[#3B3A63]/30 p-2 disabled:opacity-30"
                            >

                                <FiChevronLeft />

                            </button>

                            <span className="rounded bg-[#3B3A63] px-3 py-2 text-xs text-white">

                                {page}

                            </span>

                            <button
                                type="button"
                                disabled={page >= totalPages}
                                onClick={() =>
                                    setPage(previous => previous + 1)
                                }
                                aria-label="Next page"
                                className="rounded border border-[#3B3A63]/30 p-2 disabled:opacity-30"
                            >

                                <FiChevronRight />

                            </button>

                        </div>

                    </div>

                </>

            )}

            {/* Read Only Notice */}

            <div className="mt-8 flex items-center gap-3 rounded-md border border-[#E2DDE7] bg-[#EAE7ED] px-5 py-4 text-xs font-medium">

                <FiLock size={18} className="shrink-0" />

                <p>
                    Owner access is read-only.
                    Client and project details can only be modified
                    by authorized users.
                </p>

            </div>

        </section>

    )
}
