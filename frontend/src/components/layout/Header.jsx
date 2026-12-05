
import { useLocation, useNavigate } from 'react-router-dom'
import { MdNotifications, MdAccountCircle } from 'react-icons/md'
import { navByRole } from './navConfig'

export default function Header({ role }) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const basePath = `/${role}`

  const allItems = navByRole[role].sections.flatMap((s) => s.items)

  const current =
    allItems.find((i) => (i.path ? `${basePath}/${i.path}` : basePath) === pathname) ||
    allItems.find((i) => i.path && pathname.startsWith(`${basePath}/${i.path}`)) ||
    allItems[0]

  return (
    <header className="flex h-24 shrink-0 items-center justify-between border-b border-[#3B3A63]/30 bg-[#ddd8e6] px-8">
      <div>
        <h2 className="text-lg font-semibold text-[#3B3A63]">
          {current.title}
        </h2>
        <p className="text-base text-[#3B3A63]/80">
          {current.subtitle}
        </p>
      </div>

      <div className="flex items-center gap-4">
        <button
          type="button"
          aria-label="Notifications"
          className="grid h-10 w-12 cursor-pointer place-items-center rounded-md border border-[#3B3A63] text-2xl text-[#3B3A63] hover:bg-white/50"
        >
          <MdNotifications />
        </button>

        <button
          type="button"
          aria-label="Profile"
          onClick={() => navigate(`${basePath}/profile`)}
          className="grid h-10 w-12 cursor-pointer place-items-center rounded-md border border-[#3B3A63] text-2xl text-[#3B3A63] hover:bg-white/50"
        >
          <MdAccountCircle />
        </button>
      </div>
    </header>
  )
}

