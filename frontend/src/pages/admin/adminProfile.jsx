
import { FiUser, FiLock } from 'react-icons/fi'
import { useEffect, useState } from 'react'

export default function AdminProfile() {

    const [profile, setProfile] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {

        const loadProfile = async () => {

            try {

                const token = localStorage.getItem('token')

                const API_URL =
                    import.meta.env.VITE_API_URL ||
                    'http://localhost:3000/api'

                const response = await fetch(
                    `${API_URL}/auth/admin-profile`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`
                        }
                    }
                )

                if (!response.ok) {
                    throw new Error('Failed to load admin profile')
                }

                const data = await response.json()

                setProfile(data)

            } catch (error) {

                setError(error.message)

            } finally {

                setLoading(false)

            }
        }

        loadProfile()

    }, [])

    const rows = [
        ['Admin ID', profile?.user_id],
        ['Name', profile?.user_name],
        ['Email', profile?.user_email],
        ['Role', profile?.role_name]
    ]

    return (
        <div className="mx-auto max-w-[1015px] rounded-[8px] bg-[#FAF7F1] px-4 py-7 sm:px-10 md:py-10">

            <div className="mb-9 flex items-center gap-5">

                <div className="grid size-[44px] place-items-center rounded-full bg-[#E2DFEC]">

                    <FiUser size={23} />

                </div>

                <h2 className="text-[24px] font-semibold">
                    Admin Profile
                </h2>

            </div>

            {loading ? (

                <p>Loading admin profile...</p>

            ) : error ? (

                <p className="text-red-600">
                    {error}
                </p>

            ) : (

                <div className="space-y-6">

                    {rows.map(([label, value]) => (

                        <div
                            key={label}
                            className="grid items-center gap-2 md:grid-cols-[180px_minmax(0,1fr)] md:gap-6"
                        >

                            <label
                                className="text-[16px] font-medium"
                                htmlFor={`admin-${label.replaceAll(' ', '-')}`}
                            >

                                {label}{' '}

                                <span className="text-[#D8326C]">
                                    *
                                </span>

                            </label>

                            <input
                                id={`admin-${label.replaceAll(' ', '-')}`}
                                type="text"
                                readOnly
                                value={value ?? ''}
                                className="h-[62px] w-full rounded-[6px] border border-[#A9A7BA] bg-[#ECEAEF] px-4 text-[15px] text-[#3B3A63] outline-none"
                            />

                        </div>

                    ))}

                </div>

            )}

            <div className="mt-10 flex items-start gap-3 rounded-md border border-[#E2DDE7] bg-[#EAE7ED] px-5 py-4 text-[12px] font-medium">

                <FiLock size={19} className="shrink-0" />

                <p>
                    Administrator account details are read-only
                    on this page.
                </p>

            </div>

        </div>
    )
}
