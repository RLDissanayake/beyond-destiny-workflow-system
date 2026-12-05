
import {
    Outlet,
    NavLink,
    Link,
    useNavigate,
    useLocation
} from 'react-router-dom'

import './staff-tailwind.css'

import {
    FiGrid,
    FiCheckSquare,
    FiUser,
    FiLogOut,
    FiBell,
    FiChevronRight
} from 'react-icons/fi'

import { logout } from '../../services/authService'

const navigation = [
    {
        heading: 'OVERVIEW',
        links: [
            {
                name: 'DASHBOARD',
                to: '/staff',
                icon: FiGrid,
                end: true
            }
        ]
    },
    {
        heading: 'WORK',
        links: [
            {
                name: 'TASK',
                to: '/staff/tasks',
                icon: FiCheckSquare
            }
        ]
    },
    {
        heading: 'PROFILE',
        links: [
            {
                name: 'MY PROFILE',
                to: '/staff/profile',
                icon: FiUser
            }
        ]
    }
]

export default function StaffLayout() {

    const navigate = useNavigate()

    return (
        <div className="flex min-h-screen flex-col bg-[#FAF7F1] font-['Inter',Arial,sans-serif] text-[#3B3A63] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden">

            {/* Header */}
            <header className="flex shrink-0 flex-wrap bg-[#DFD9E3] lg:flex-nowrap">

                {/* Logo */}
                <Link
                    to="/staff"
                    aria-label="Beyond Destiny staff dashboard"
                    className="flex h-[114px] w-full shrink-0 items-center justify-center border-b border-[#3B3A63]/30 lg:w-[234px] lg:border-r lg:border-b-0"
                >
                    <img
                        src="/branding/beyond-destiny-logo.png"
                        alt="Beyond Destiny"
                        className="h-[52px] w-[128px] object-contain"
                    />
                </Link>

                {/* Top Header */}
                <div className="flex min-h-[114px] min-w-0 flex-1 items-center justify-between gap-4 border-b border-[#3B3A63]/30 px-6 md:px-8 lg:px-[38px]">

                    <div>
                        <h1 className="text-[22px] font-semibold">
                            <HeaderTitle />
                        </h1>

                        <p className="mt-1 text-[18px] font-light">
                            <HeaderSubtitle />
                        </p>
                    </div>

                    <div className="flex shrink-0 gap-4">

                        <button
                            type="button"
                            title="Notifications"
                            aria-label="Notifications"
                            className="grid size-[48px] place-items-center rounded-lg border border-[#3B3A63]"
                            onClick={() =>
                                window.alert(
                                    'Notifications will be connected later.'
                                )
                            }
                        >
                            <FiBell size={22} />
                        </button>

                        <button
                            type="button"
                            title="My Profile"
                            aria-label="My Profile"
                            className="grid size-[48px] place-items-center rounded-lg border border-[#3B3A63]"
                            onClick={() =>
                                navigate('/staff/profile')
                            }
                        >
                            <FiUser size={22} />
                        </button>

                    </div>

                </div>

            </header>

            {/* Sidebar and Main Content */}
            <div className="flex min-h-0 flex-1 flex-col lg:flex-row lg:overflow-hidden">

                {/* Sidebar */}
                <aside className="w-full shrink-0 bg-[#3B3A63] text-white lg:w-[234px] lg:overflow-y-auto">

                    <nav
                        aria-label="Staff navigation"
                        className="py-2"
                    >

                        {navigation.map(section => (
                            <section
                                key={section.heading}
                                className="border-b border-white/30 pb-2 pt-3"
                            >

                                <h2 className="px-[18px] py-3 text-[16px] font-extrabold">
                                    {section.heading}
                                </h2>

                                {section.links.map(item => (
                                    <NavLink
                                        key={item.name}
                                        to={item.to}
                                        end={item.end}
                                        className={({ isActive }) =>
                                            `flex h-[50px] items-center gap-4 px-7 text-[13px] font-semibold transition-colors hover:bg-white/10 ${
                                                isActive
                                                    ? 'bg-[#D8326C] hover:bg-[#D8326C]'
                                                    : ''
                                            }`
                                        }
                                    >

                                        <item.icon
                                            size={19}
                                            className="shrink-0"
                                        />

                                        <span>{item.name}</span>

                                    </NavLink>
                                ))}

                            </section>
                        ))}

                        {/* Logout */}
                        <button
                            type="button"
                            onClick={() => {
                                logout()
                                navigate('/login', {
                                    replace: true
                                })
                            }}
                            className="flex h-[50px] w-full items-center gap-4 px-7 text-[13px] font-semibold transition-colors hover:bg-white/10"
                        >

                            <FiLogOut size={19} />

                            <span>Logout</span>

                            <FiChevronRight
                                size={16}
                                className="ml-auto"
                            />

                        </button>

                    </nav>

                </aside>

                {/* Scrollable Main Content */}
                <main className="min-h-0 min-w-0 flex-1 px-5 py-7 md:px-8 lg:overflow-y-auto lg:px-[38px] lg:py-[30px]">

                    <Outlet />

                </main>

            </div>

            {/* Footer */}
            <footer className="flex h-[64px] shrink-0 items-center justify-center border-t border-[#3B3A63]/20 bg-[#DFD9E3] text-[12px]">

                © 2026 Beyond Destiny (Pvt) Ltd

            </footer>

        </div>
    )
}

function HeaderTitle() {

    const { pathname } = useLocation()

    return pathname.includes('profile')
        ? 'Staff Profile'
        : 'DASHBOARD!'
}

function HeaderSubtitle() {

    const { pathname } = useLocation()

    return pathname.includes('profile')
        ? 'Manage staff information for retouching team'
        : 'Good Morning, Staff Member'
}
