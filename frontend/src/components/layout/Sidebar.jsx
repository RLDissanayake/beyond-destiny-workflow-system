
import { NavLink, useNavigate } from 'react-router-dom'
import { navByRole, logoutIcon } from './navConfig'
import { logout } from '../../services/authService'

export default function Sidebar({ role }) {

    const navigate = useNavigate()
    const basePath = `/${role}`
    const { sections, separateLogout } = navByRole[role]

    const visibleSections = sections
        .map(section => ({
            ...section,
            items: (section.items ?? []).filter(item => {
                if (
                    ['admin', 'owner'].includes(role) &&
                    item.label.toUpperCase() === 'DASHBOARD'
                ) {
                    return false
                }

                return true
            })
        }))
        .filter(section => section.items.length > 0)

    return (
        <aside className="flex w-50 shrink-0 flex-col bg-[#3B3A63] text-white">

            <div className="flex h-24 width-5 items-center justify-start border-r border-b border-[#3B3A63]/30 bg-[#ddd8e6] px-6 text-[#3B3A63]">

                <span className="text-left text-xl font-light leading-5 tracking-[3px]">
                    BEYOND<br />
                    DESTINY
                </span>

            </div>

            <nav className="flex-1 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">

                {visibleSections.map(section => (
                    <div
                        key={section.heading}
                        className="border-b border-white/20 py-2"
                    >

                        <p className="px-4 pb-1 pt-2 text-sm font-bold uppercase tracking-wide">
                            {section.heading}
                        </p>

                        {section.items.map(item => (
                            <NavLink
                                key={item.label}
                                to={
                                    item.path
                                        ? `${basePath}/${item.path}`
                                        : basePath
                                }
                                end={item.path === ''}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-6 py-3 text-xs font-semibold uppercase tracking-wide transition ${
                                        isActive
                                            ? 'bg-[#d6336c]'
                                            : 'hover:bg-white/10'
                                    }`
                                }
                            >

                                <span className="text-lg">
                                    {item.icon}
                                </span>

                                {item.label}

                            </NavLink>
                        ))}

                    </div>
                ))}

                <div className={separateLogout ? 'py-2' : ''}>

                    <button
                        type="button"
                        onClick={() => {
                            logout()
                            navigate('/login', { replace: true })
                        }}
                        className="flex w-full cursor-pointer items-center gap-3 px-6 py-3 text-xs font-semibold tracking-wide hover:bg-white/10"
                    >

                        <span className="text-lg">
                            {logoutIcon}
                        </span>

                        Logout

                    </button>

                </div>

            </nav>

        </aside>
    )
}
