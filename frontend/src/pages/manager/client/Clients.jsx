import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
    MdPersonAddAlt1,
    MdSearch,
    MdPhone,
    MdMailOutline,
    MdChevronLeft,
    MdChevronRight,
} from 'react-icons/md'

import {
    getClients,
    createClient,
} from '../../../services/clientService'

import AddClientModal from '../../../components/manager/AddClientModal'

const PAGE_SIZE = 5
const COLS = 'grid-cols-[1.1fr_1.5fr_2fr_2.2fr_0.9fr]'

export default function Clients() {

    const navigate = useNavigate()


    const [query, setQuery] = useState('')
    const [page, setPage] = useState(1)

    const [showAddModal, setShowAddModal] = useState(false)
    const [refreshKey, setRefreshKey] = useState(0)

    const [rows, setRows] = useState([])
    const [total, setTotal] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let ignore = false

        getClients({
            search: query,
            page,
            limit: PAGE_SIZE,
        })
            .then((data) => {
                if (ignore) return

                setRows(data.clients)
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

    }, [query, page, refreshKey])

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

    const handleAddClient = async (data) => {
        await createClient(data)

        setShowAddModal(false)
        setLoading(true)
        setError('')
        setQuery('')
        setPage(1)
        setRefreshKey((prev) => prev + 1)
    }

    return (
        <section className="rounded-md border-2 border-[#3B3A63]/30 bg-[#faf7f0] p-5">

            <div className="flex flex-wrap items-center gap-3">

                <span className="grid h-9 w-9 place-items-center rounded-full bg-[#ece9e3] text-lg text-[#3B3A63]">
                    <MdPersonAddAlt1 />
                </span>

                <div className="mr-auto">

                    <h3 className="text-base font-bold text-[#3B3A63]">
                        Select Client
                    </h3>

                    <p className="max-w-xs text-[10px] leading-3 text-[#3B3A63]/70">
                        Search for an existing client or create a
                        new client if they are not in the system
                    </p>

                </div>

                <label className="flex h-8 w-56 items-center gap-2 rounded-md border border-[#3B3A63]/50 bg-white px-3">

                    <MdSearch className="text-[#3B3A63]/60" />

                    <input
                        type="text"
                        value={query}
                        onChange={handleSearch}
                        placeholder="Search Bar"
                        aria-label="Search clients"
                        className="w-full bg-transparent text-xs text-[#3B3A63] outline-none placeholder:text-[#3B3A63]/50"
                    />

                </label>

                <button
                    type="button"
                    onClick={() => setShowAddModal(true)}
                    className="h-8 cursor-pointer rounded-md bg-[#3B3A63] px-4 text-xs font-semibold text-white hover:bg-[#2f2d52]"
                >
                    +Add Client
                </button>


                <button
                    type="button"
                    onClick={() => navigate('/manager/projects/new')}
                    className="h-8 cursor-pointer rounded-md border border-[#3B3A63] bg-white px-4 text-xs font-semibold text-[#3B3A63] hover:bg-[#ece9e3]"
                >
                    +New Project
                </button>

            </div>

            <div className={`mt-5 grid ${COLS} rounded-md border border-[#3B3A63]/60 py-2 text-center text-[11px] font-bold text-[#3B3A63]`}>

                <span>Client ID</span>
                <span>Client Name</span>
                <span>Contact</span>
                <span>Package Type</span>
                <span>VIEW</span>

            </div>


            <div className="mt-3 flex min-h-[380px] flex-col gap-3">


                {loading && (
                    <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                        Loading clients…
                    </p>
                )}

                {!loading && error && (
                    <p
                        role="alert"
                        className="py-10 text-center text-sm text-[#b00020]"
                    >
                        {error}
                    </p>
                )}


                {!loading && !error && rows.length === 0 && (
                    <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                        No clients found.
                    </p>
                )}


                {!loading && !error && rows.map((c) => (

                    <div
                        key={c.id}
                        className={`grid ${COLS} items-center rounded-lg border border-[#3B3A63]/60 bg-[#faf7f0] py-3 transition hover:bg-[#D9D9D9]/50`}
                    >


                        <div className="flex items-center gap-3 border-r border-[#3B3A63]/30 px-3">

                            {c.photo ? (

                                <img
                                    src={c.photo}
                                    alt={c.name}
                                    className="h-14 w-11 rounded object-cover"
                                />

                            ) : (

                                <div className="grid h-14 w-11 place-items-center rounded bg-[#b9b6c6] text-lg font-bold text-[#3B3A63]">

                                    {c.name?.charAt(0)?.toUpperCase() || '?'}

                                </div>

                            )}

                            <span className="text-xs text-[#3B3A63]">
                                {c.id}
                            </span>

                        </div>

                        <div className="border-r border-[#3B3A63]/30 px-4 text-xs font-bold text-[#3B3A63]">

                            {c.name}

                        </div>

                        <div className="flex flex-col gap-2 border-r border-[#3B3A63]/30 px-4 text-[11px] text-[#3B3A63]">

                            <span className="flex items-center gap-2">

                                <MdPhone className="shrink-0 text-sm" />

                                {c.phone}

                            </span>

                            <span className="flex items-center gap-2">

                                <MdMailOutline className="shrink-0 text-sm" />

                                <span className="break-all">
                                    {c.email}
                                </span>

                            </span>

                        </div>

                        <div className="flex flex-col gap-2 border-r border-[#3B3A63]/30 px-4 text-[11px] text-[#3B3A63]">

                            <span>
                                <b>Photography :</b> {c.photography || '—'}
                            </span>

                            <span>
                                <b>Videography :</b> {c.videography || '—'}
                            </span>
                            {c.packageName &&
                                (!c.photography || c.photography === '—') &&
                                (!c.videography || c.videography === '—') && (
                                    <span>
                                        <b>{c.packageCategory || 'Package'} :</b>{' '}
                                        {c.packageName}
                                    </span>

                                )}

                        </div>

                        <div className="flex justify-center px-3">

                            <button
                                type="button"
                                onClick={() => navigate(String(c.id))}
                                className="h-6 w-20 cursor-pointer rounded bg-[#3B3A63] text-[11px] font-semibold text-white hover:bg-[#2f2d52]"
                            >
                                View
                            </button>

                        </div>

                    </div>

                ))}

            </div>


            <div className="mt-4 flex items-center justify-between border-t border-[#3B3A63]/40 pt-3">


                <span className="text-[10px] text-[#3B3A63]/70">

                    {loading
                        ? 'Loading clients...'
                        : error
                            ? 'Unable to load clients'
                            : total === 0
                                ? 'Showing 0 clients'
                                : `Showing ${start + 1} - ${start + rows.length} of ${total} clients`}

                </span>

                <div className="flex items-center gap-1.5">

                    <button
                        type="button"
                        onClick={() => handlePageChange(page - 1)}
                        disabled={page === 1 || loading}
                        aria-label="Previous page"
                        className="grid h-6 w-6 cursor-pointer place-items-center rounded border border-[#3B3A63]/60 text-[#3B3A63] disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <MdChevronLeft />
                    </button>

                    {Array.from(
                        { length: totalPages },
                        (_, i) => i + 1
                    ).map((n) => (

                        <button
                            key={n}
                            type="button"
                            onClick={() => handlePageChange(n)}
                            disabled={loading}
                            className={`grid h-6 w-6 cursor-pointer place-items-center rounded border border-[#3B3A63]/60 text-[11px] ${
                                page === n
                                    ? 'bg-[#c9c3e6] font-bold text-[#3B3A63]'
                                    : 'text-[#3B3A63] hover:bg-[#ece9e3]'
                            }`}
                        >

                            {n}

                        </button>

                    ))}

                    <button
                        type="button"
                        onClick={() => handlePageChange(page + 1)}
                        disabled={page >= totalPages || loading}
                        aria-label="Next page"
                        className="grid h-6 w-6 cursor-pointer place-items-center rounded border border-[#3B3A63]/60 text-[#3B3A63] disabled:cursor-not-allowed disabled:opacity-40"
                    >

                        <MdChevronRight />

                    </button>

                </div>

            </div>


            {showAddModal && (

                <AddClientModal
                    onClose={() => setShowAddModal(false)}
                    onSave={handleAddClient}
                />

            )}

        </section>
    )
}
