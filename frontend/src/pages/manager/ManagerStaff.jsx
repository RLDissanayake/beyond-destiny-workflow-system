import { useEffect, useState } from 'react'
import {
    MdSearch,
    MdPersonOutline,
    MdPeople,
    MdRefresh
} from 'react-icons/md'

import { getStaffList } from '../../services/taskService'

export default function ManagerStaff() {
    const [staff, setStaff] = useState([])
    const [search, setSearch] = useState('')
    const [jobRole, setJobRole] = useState('')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [refresh, setRefresh] = useState(0)

    useEffect(() => {
        let ignore = false

        async function loadStaff() {
            setLoading(true)
            setError('')

            try {
                const data = await getStaffList()

                if (!ignore) {
                    setStaff(data)
                }
            } catch (err) {
                if (!ignore) {
                    setError(err.message)
                }
            } finally {
                if (!ignore) {
                    setLoading(false)
                }
            }
        }

        loadStaff()

        return () => {
            ignore = true
        }
    }, [refresh])

    const jobRoles = [
        ...new Set(
            staff.map(person => person.staffType).filter(Boolean)
        )
    ].sort()

    const filteredStaff = staff.filter(person => {
        const query = search.trim().toLowerCase()

        const matchesSearch = [
            person.name,
            person.email,
            person.phone,
            person.staffType,
            person.id
        ].some(value =>
            String(value || '').toLowerCase().includes(query)
        )

        const matchesRole =
            !jobRole || person.staffType === jobRole

        return matchesSearch && matchesRole
    })

    return (
        <div className="space-y-6 text-[#3B3A63]">

            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-semibold">
                        Staff Members
                    </h2>

                    <p className="mt-1 text-sm text-[#77758F]">
                        View registered staff and their assigned job roles.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => setRefresh(prev => prev + 1)}
                    disabled={loading}
                    className="flex cursor-pointer items-center gap-2 rounded-md border border-[#3B3A63] px-4 py-2 text-sm hover:bg-[#E4E0EB] disabled:opacity-50"
                >
                    <MdRefresh className="text-xl" />
                    Refresh
                </button>
            </div>

            <div className="flex w-full max-w-[300px] items-center justify-between rounded-xl border border-[#C8C6D7] bg-[#FCFAF5] p-5 shadow-md">
                <div>
                    <p className="text-sm">
                        Active Staff
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {loading ? '—' : staff.length}
                    </p>
                </div>

                <div className="grid h-12 w-12 place-items-center rounded-full bg-[#DCEFCF]">
                    <MdPeople className="text-2xl text-green-700" />
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-4">

                <div className="relative w-full max-w-[350px]">
                    <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-xl" />

                    <input
                        type="text"
                        placeholder="Search staff members"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="h-10 w-full rounded-md border border-[#9290B3] bg-transparent pl-10 pr-4 text-sm outline-none"
                    />
                </div>

                <select
                    value={jobRole}
                    onChange={e => setJobRole(e.target.value)}
                    className="h-10 min-w-[180px] rounded-md border border-[#9290B3] bg-white px-4 text-sm"
                >
                    <option value="">All Job Roles</option>

                    {jobRoles.map(role => (
                        <option key={role} value={role}>
                            {role}
                        </option>
                    ))}
                </select>

                <button
                    type="button"
                    onClick={() => {
                        setSearch('')
                        setJobRole('')
                    }}
                    className="h-10 cursor-pointer rounded-md bg-[#D4D1DF] px-5 text-sm font-semibold hover:bg-[#C8C4D6]"
                >
                    Clear Filters
                </button>
            </div>

            {error && (
                <p className="text-sm text-red-600">
                    {error}
                </p>
            )}

            <div className="overflow-x-auto rounded-xl border border-[#9290B3]">

                <table className="w-full text-left text-sm">

                    <thead className="bg-[#D4D1DF]">
                        <tr>
                            <th className="px-5 py-4">Staff ID</th>
                            <th className="px-5 py-4">Staff Name</th>
                            <th className="px-5 py-4">Job Role</th>
                            <th className="px-5 py-4">Email Address</th>
                            <th className="px-5 py-4">Contact Number</th>
                            <th className="px-5 py-4">Status</th>
                        </tr>
                    </thead>

                    <tbody>

                        {loading && (
                            <tr>
                                <td colSpan={6} className="p-8 text-center">
                                    Loading staff members...
                                </td>
                            </tr>
                        )}

                        {!loading && !error &&
                            filteredStaff.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="p-8 text-center">
                                        No staff members found.
                                    </td>
                                </tr>
                            )}

                        {!loading && !error &&
                            filteredStaff.map(person => (
                                <tr
                                    key={person.id}
                                    className="border-t border-[#D4D1DF] bg-[#FCFAF5] hover:bg-[#F0EDF5]"
                                >
                                    <td className="px-5 py-4 font-semibold">
                                        STF{String(person.id).padStart(3, '0')}
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex items-center gap-3">

                                            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#D4D1DF]">
                                                <MdPersonOutline className="text-xl" />
                                            </div>

                                            <span className="font-semibold">
                                                {person.name}
                                            </span>

                                        </div>
                                    </td>

                                    <td className="px-5 py-4">
                                        {person.staffType || 'Not assigned'}
                                    </td>

                                    <td className="px-5 py-4">
                                        {person.email || '—'}
                                    </td>

                                    <td className="px-5 py-4">
                                        {person.phone || '—'}
                                    </td>

                                    <td className="px-5 py-4">
                                        <span className="rounded-full bg-[#DCEFCF] px-3 py-1 text-xs font-semibold text-green-700">
                                            Active
                                        </span>
                                    </td>
                                </tr>
                            ))}

                    </tbody>

                </table>

            </div>

            {!loading && !error && (
                <p className="text-xs text-[#77758F]">
                    Showing {filteredStaff.length} of {staff.length} staff members
                </p>
            )}

        </div>
    )
}