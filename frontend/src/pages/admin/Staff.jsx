
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiBell,
  FiEye,
  FiEdit2,
  FiTrash2,
  FiChevronLeft,
  FiChevronRight,
  FiGrid,
  FiPlus,
  FiSearch,
  FiUser,
  FiUsers,
} from "react-icons/fi";


// Sample frontend data only
const initialUsers = [
  {
    id: 1,
    staffId: "BD - 001",
    name: "Mahesh Kaushalya",
    email: "mahesh@beyonddestiny.lk",
    role: "owner",
    jobType: "",
    phone: "",
    isActive: true,
  },
  {
    id: 2,
    staffId: "BD - 002",
    name: "Nirosha Perera",
    email: "nirosha@beyonddestiny.lk",
    role: "manager",
    jobType: "Manager",
    phone: "",
    isActive: true,
  },
  {
    id: 3,
    staffId: "BD - 003",
    name: "Sahan Fernando",
    email: "sahan@example.com",
    role: "staff",
    jobType: "Photographer",
    phone: "",
    isActive: true,
  },
  {
    id: 4,
    staffId: "BD - 004",
    name: "Marshi Perera",
    email: "marshi@example.com",
    role: "staff",
    jobType: "Photo Editor",
    phone: "",
    isActive: true,
  },
];

const roleLabels = {
  owner: "Owner",
  manager: "Manager",
  staff: "Staff",
  admin: "Administrator",
};

export default function Staff() {
  const navigate = useNavigate();

  const [users] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  // Search user records
  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((user) =>
      [
        user.staffId,
        user.name,
        user.email,
        user.role,
        user.jobType,
      ]
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }, [users, search]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const menu = [
    {
      label: "DASHBOARD",
      Icon: FiGrid,
      path: "/admin",
    },
    {
      label: "USERS",
      Icon: FiUsers,
      path: "/admin/staff",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F1] font-['Inter',sans-serif] text-[#3B3A63]">
      <div className="flex min-h-screen">

        {/* ADMIN SIDEBAR */}
        <aside className="hidden w-[270px] shrink-0 bg-[#3B3A63] text-white lg:block">

          <div className="flex h-[140px] items-center justify-center bg-[#DFD9E3] text-center text-[#3B3A63]">
            <div className="text-[27px] font-light leading-[1.05] tracking-[2px]">
              BEYOND
              <br />
              DESTINY
            </div>
          </div>

          <nav className="pt-12">
            {menu.map(({ label, Icon, path }) => (
              <button
                key={label}
                type="button"
                onClick={() => navigate(path)}
                className={`flex h-[55px] w-full cursor-pointer items-center gap-5 px-12 text-sm font-semibold tracking-wide transition ${
                  label === "USERS"
                    ? "bg-[#D8326C]"
                    : "hover:bg-[#504F7B]"
                }`}
              >
                <Icon size={21} />
                {label}
              </button>
            ))}
          </nav>

          <div className="mt-12 px-8">
            <div className="border-t border-white/25 pt-5 text-xs text-white/70">
              Admin Workspace
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <div className="flex min-w-0 flex-1 flex-col">

          {/* HEADER */}
          <header className="flex min-h-[140px] items-center justify-between border-b border-[#3B3A63] bg-[#DFD9E3] px-6 md:px-14">

            <div>
              <h1 className="text-[24px] font-semibold tracking-wide">
                USER PROFILES
              </h1>

              <p className="mt-2 text-base font-light md:text-xl">
                View and manage all system users
              </p>
            </div>

            <div className="flex gap-3">
              <span
                aria-label="Notifications"
                className="grid h-12 w-12 place-items-center rounded-lg border border-[#3B3A63]"
              >
                <FiBell size={22} />
              </span>

              <span
                aria-label="Admin profile"
                className="grid h-12 w-12 place-items-center rounded-lg border border-[#3B3A63]"
              >
                <FiUser size={22} />
              </span>
            </div>
          </header>

          {/* USER LIST */}
          <main className="w-full flex-1 px-5 py-12 md:px-14">

            <div className="mx-auto max-w-[1100px]">

              {/* SEARCH + ADD USER */}
              <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

                <div className="relative w-full max-w-[500px]">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2" />

                  <input
                    type="search"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by ID, name, email or job type"
                    className="h-10 w-full rounded-lg border border-[#3B3A63] bg-transparent pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#3B3A63]/20"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => navigate("/admin/add-user")}
                  className="flex h-10 cursor-pointer items-center gap-2 rounded-lg bg-[#3B3A63] px-5 text-sm font-semibold text-white hover:bg-[#504F7B]"
                >
                  <FiPlus />
                  Add User
                </button>

              </div>

              {/* TABLE */}
              <div className="overflow-x-auto rounded-xl border border-[#3B3A63] bg-[#FAF7F1]">

                <table className="w-full min-w-[950px] border-collapse text-left text-xs">

                  <thead>
                    <tr className="border-b border-[#3B3A63]/20 text-[11px] font-bold uppercase tracking-wider">
                      <th className="px-4 py-6">#</th>
                      <th className="px-4 py-6">Employee ID</th>
                      <th className="px-4 py-6">Name</th>
                      <th className="px-4 py-6">Email</th>
                      <th className="px-4 py-6">Role</th>
                      <th className="px-4 py-6">Job Type</th>
                      <th className="px-4 py-6">Status</th>
                      <th className="px-4 py-6">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {paginatedUsers.map((user, index) => (
                      <tr
                        key={user.id}
                        className="border-b border-[#3B3A63]/10 last:border-b-0 hover:bg-[#DFD9E3]/30"
                      >

                        <td className="px-4 py-5 text-[#94A3B8]">
                          {(currentPage - 1) * pageSize + index + 1}
                        </td>

                        <td className="px-4 py-5">
                          {user.staffId}
                        </td>

                        <td className="px-4 py-5 font-medium">
                          {user.name}
                        </td>

                        <td className="px-4 py-5">
                          {user.email}
                        </td>

                        <td className="px-4 py-5">
                          {roleLabels[user.role] || user.role}
                        </td>

                        <td className="px-4 py-5">
                          {user.jobType || "-"}
                        </td>

                        <td className="px-4 py-5">
                          <span
                            className={`inline-flex items-center gap-2 ${
                              user.isActive
                                ? "text-green-700"
                                : "text-red-700"
                            }`}
                          >
                            <span
                              className={`h-2 w-2 rounded-full ${
                                user.isActive
                                  ? "bg-green-500"
                                  : "bg-red-500"
                              }`}
                            />
                            {user.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-4 py-5">
                          <div className="flex items-center gap-4">
                            {/* Figma shows these controls, but their destinations are not yet defined. */}
                            <button type="button" disabled title="View: not connected yet"
                              aria-label={`View ${user.name} (not connected)`}
                              className="cursor-not-allowed text-[#8292A5]">
                              <FiEye size={17} />
                            </button>
                            <button
                              type="button"
                              title="Edit User"
                              aria-label={`Edit ${user.name}`}
                              onClick={() => navigate(`/admin/add-user?edit=${user.id}`)}
                              className="cursor-pointer text-[#8292A5] hover:text-[#3B3A63]"
>
                              <FiEdit2 size={17} />
                            </button>
                            <button type="button" disabled title="Delete: not connected yet"
                              aria-label={`Delete ${user.name} (not connected)`}
                              className="cursor-not-allowed text-[#FF5269]">
                              <FiTrash2 size={17} />
                            </button>
                          </div>
                        </td>

                      </tr>
                    ))}

                    {filteredUsers.length === 0 && (
                      <tr>
                        <td
                          colSpan={8}
                          className="px-4 py-16 text-center text-sm text-[#6B7280]"
                        >
                          No matching users found.
                        </td>
                      </tr>
                    )}
                  </tbody>

                </table>
              </div>

              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="text-xs text-[#6B7280]">
                  Showing {filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
                  {" - "}
                  {Math.min(currentPage * pageSize, filteredUsers.length)} of {filteredUsers.length} users
                </p>
                <div className="flex items-center gap-3">
                  <button type="button" aria-label="Previous page"
                    disabled={currentPage === 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="text-[#8292A5] disabled:opacity-30">
                    <FiChevronLeft size={18} />
                  </button>
                  <span className="grid h-7 min-w-7 place-items-center rounded bg-[#3B3A63] px-2 text-xs font-semibold text-white">
                    {currentPage}
                  </span>
                  <button type="button" aria-label="Next page"
                    disabled={currentPage === totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    className="text-[#8292A5] disabled:opacity-30">
                    <FiChevronRight size={18} />
                  </button>
                </div>
              </div>

            </div>
          </main>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="flex h-20 items-center justify-center border-t border-[#3B3A63] bg-[#DFD9E3] text-xs">
        © 2026 Beyond Destiny (Pvt) Ltd
      </footer>


    </div>
  );
}
