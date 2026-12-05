
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiBell,
  FiGrid,
  FiUsers,
  FiShield,
  FiSettings,
  FiUser,
  FiLogOut,
  FiUserCheck,
} from "react-icons/fi";

const initialForm = {
  employeeId: "",
  name: "",
  email: "",
  userType: "",
  userRole: "",
};

export default function AddUser() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);

  const updateField = (key, value) => {
    setForm((previous) => ({ ...previous, [key]: value }));
  };

  const handleSave = (event) => {
    event.preventDefault();
    setShowPassword(true);
  };

  const navGroups = [
    {
      heading: "OVERVIEW",
      items: [
        { label: "DASHBOARD", icon: FiGrid, path: "/admin" },
      ],
    },
    {
      heading: "ADMINISTRATION",
      items: [
        { label: "USERS", icon: FiUsers, path: "/admin/staff" },
        { label: "ROLES", icon: FiShield },
      ],
    },
    {
      heading: "SYSTEM",
      items: [
        { label: "SETTING", icon: FiSettings },
      ],
    },
    {
      heading: "PROFILE",
      items: [
        { label: "PROFILE", icon: FiUser },
        { label: "Logout", icon: FiLogOut },
      ],
    },
  ];

  const fields = [
    {
      key: "employeeId",
      label: "Employee ID",
      type: "text",
    },
    {
      key: "name",
      label: "Name",
      type: "text",
    },
    {
      key: "email",
      label: "Email",
      type: "email",
    },
    {
      key: "userType",
      label: "User Type",
      type: "text",
    },
    {
      key: "userRole",
      label: "User Role",
      type: "text",
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F1] font-['Inter',sans-serif] text-[#3B3A63]">

      <div className="flex min-h-[1015px]">

        {/* ADMIN SIDEBAR */}
        <aside className="hidden w-[300px] shrink-0 bg-[#3B3A63] text-white lg:block">

          <div className="flex h-[140px] items-center justify-center bg-[#DFD9E3]">
            <div className="text-center text-[28px] font-light leading-[0.96] tracking-[1.4px] text-[#3B3A63]">
              BEYOND
              <br />
              DESTINY
            </div>
          </div>

          <nav className="pt-5">
            {navGroups.map((group) => (
              <div key={group.heading}>
                <h3 className="px-10 py-4 text-[17px] font-extrabold tracking-wide">
                  {group.heading}
                </h3>

                {group.items.map(({ label, icon: Icon, path }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => {
                      if (path) navigate(path);
                    }}
                    className={`flex h-[55px] w-full items-center gap-9 px-[65px] text-left text-[15px] font-semibold tracking-wide ${
                      label === "USERS"
                        ? "bg-[#D8326C]"
                        : "hover:bg-[#504F7B]"
                    }`}
                  >
                    <Icon size={22} />
                    <span>{label}</span>
                  </button>
                ))}

                {group.heading !== "PROFILE" && (
                  <div className="mx-5 my-3 border-t border-white/30" />
                )}
              </div>
            ))}
          </nav>
        </aside>

        {/* PAGE BODY */}
        <div className="min-w-0 flex-1">

          {/* FIGMA HEADER */}
          <header className="flex h-[140px] items-center justify-between border border-[#3B3A63] bg-[#DFD9E3] px-6 md:px-[72px]">

            <div>
              <h1 className="text-[24px] font-semibold">
                Employee Profile
              </h1>

              <p className="mt-2 text-[18px] font-light md:text-[24px]">
                Manage employee information for retouching team
              </p>
            </div>

            <div className="hidden items-center gap-6 sm:flex">
              <div className="flex h-[53px] w-[57px] items-center justify-center rounded-[10px] border border-[#3B3A63]">
                <FiBell size={25} />
              </div>

              <div className="flex h-[53px] w-[57px] items-center justify-center rounded-[5px] border border-[#3B3A63]">
                <FiUser size={25} />
              </div>
            </div>

          </header>

          <main className="px-5 pt-[62px] pb-16 md:px-[72px]">

            {/* EMPLOYEE PROFILE PANEL */}
            <div className="w-full max-w-[995px] rounded-[20px] border border-black/20 bg-[#FAF7F1] px-6 pt-5 pb-12 shadow-[0_4px_4px_rgba(0,0,0,0.25)] md:px-[22px]">

              <div className="flex items-center gap-5 pb-5">
                <FiUserCheck size={43} />

                <h2 className="text-[24px] font-semibold">
                  Employee Profile
                </h2>
              </div>

              <div className="h-px w-full bg-black/25" />

              <form
                id="add-employee-form"
                onSubmit={handleSave}
                className="mt-[25px] px-1 md:px-[50px]"
              >
                <div className="space-y-[23px]">

                  {fields.map(({ key, label, type }) => (
                    <div
                      key={key}
                      className="grid items-center gap-3 md:grid-cols-[195px_minmax(0,1fr)] md:gap-[21px]"
                    >
                      <label
                        htmlFor={key}
                        className="text-[20px] font-semibold md:text-[24px]"
                      >
                        {label}
                        <span className="ml-1 text-[16px] text-red-700">
                          *
                        </span>
                      </label>

                      <input
                        id={key}
                        type={type}
                        required
                        value={form[key]}
                        onChange={(event) =>
                          updateField(key, event.target.value)
                        }
                        className="h-[62px] w-full rounded-[15px] border border-black/30 bg-transparent px-5 text-[18px] text-[#3B3A63] outline-none focus:border-[#3B3A63] focus:ring-2 focus:ring-[#3B3A63]/10"
                      />
                    </div>
                  ))}

                </div>
              </form>
            </div>

            {/* BUTTONS BELOW THE FORM */}
            <div className="mt-[27px] flex flex-wrap justify-end gap-[25px]">

              <button
                type="button"
                onClick={() => navigate("/admin/staff")}
                className="h-[46px] w-[139px] rounded-[15px] border border-[#3B3A63] bg-[#DFD9E3] text-[12px] font-bold"
              >
                Cancel
              </button>

              <button
                type="submit"
                form="add-employee-form"
                className="h-[46px] w-[139px] rounded-[15px] bg-[#3B3A63] text-[12px] font-semibold text-white hover:bg-[#504F7B]"
              >
                Save &amp; Confirm
              </button>

            </div>

          </main>
        </div>
      </div>

      <footer className="flex h-[80px] items-center justify-center border border-[#3B3A63] bg-[#DFD9E3] text-[12px]">
        © 2026 Beyond Destiny (Pvt) Ltd
      </footer>

      {/* OTP PROTOTYPE — NO REAL ACCOUNT CREATED */}
      {showPassword && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="otp-title"
            className="w-full max-w-[460px] rounded-[20px] bg-[#FAF7F1] p-9 text-center shadow-xl"
          >
            <h2
              id="otp-title"
              className="text-[24px] font-semibold"
            >
              One Time Password
            </h2>

            <p className="mt-5 text-sm">
              Employee: {form.name}
            </p>

            <p className="mt-2 text-sm">
              Email: {form.email}
            </p>

            <div className="mt-7 rounded-lg border border-[#3B3A63]/30 p-4 font-mono">
              DEMO ONLY
            </div>

            <p className="mt-3 text-xs text-[#3B3A63]/70">
              No real password or account has been generated.
            </p>

            <button
              type="button"
              onClick={() => navigate("/admin/staff")}
              className="mt-8 rounded-lg bg-[#3B3A63] px-10 py-3 text-sm font-semibold text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
