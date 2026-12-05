
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    FaUserCircle,
    FaIdBadge,
    FaUserCog,
    FaEye,
    FaEyeSlash,
    FaUserShield
} from 'react-icons/fa'
import photo from '../../assets/login-photo.jpg'

const roles = [
  { id: 'owner', label: 'Owner', icon: <FaUserCircle className="text-xl" /> },
  { id: 'staff', label: 'Staff', icon: <FaIdBadge className="text-xl" /> },
  { id: 'manager', label: 'Manager', icon: <FaUserCog className="text-xl" /> },
  { id: 'admin', label: 'Admin', icon: <FaUserShield className="text-xl" /> },
]

export default function Login() {
  const navigate = useNavigate()
  const [role, setRole] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showContactModal, setShowContactModal] = useState(false)

const adminEmail = import.meta.env.VITE_ADMIN_EMAIL || ''

  const handleLogin = async (e) => {

    e.preventDefault();

    if (!role) {
        return setError("Please select your user type.");
    }

    if (!email || !password) {
        return setError("Please fill in all fields.");
    }

    setError("");

    try {

        const response = await fetch(
            "http://localhost:3000/api/auth/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email.trim(),
                    password
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            return setError(
                data.message || "Invalid email or password."
            );
        }

        const roleMap = {
            Owner: "owner",
            Manager: "manager",
            Staff: "staff",
            Administrator: "admin"
        };

        const actualRole = roleMap[data.user?.role];

        if (!actualRole || !data.token) {
            return setError("Invalid authentication response.");
        }

        if (actualRole !== role) {
            return setError("Please select the correct user type.");
        }

        localStorage.setItem("token", data.token);

        localStorage.setItem(
            "user",
            JSON.stringify(data.user)
        );

        navigate(`/${actualRole}`, {
            replace: true
        });

    } catch (error) {

        console.error(error);

        setError("Unable to connect to server.");

    }
};

  return (
    <div className="flex min-h-screen bg-[#D2D2D2] font-serif">
      <div className="flex w-1/2 flex-col justify-center px-15 py-10 max-[800px]:w-full">
        <div className="mb-5 flex items-center gap-2.5">
          <div className="grid h-9 w-9 place-items-center bg-black text-[#D2D2D2] text-3xl">★</div>
          <div className="flex flex-col gap-0">
            <h3 className="m-0 text-[20px] tracking-[5px] leading-none">BEYOND DESTINY</h3>
            <span className="text-[15px] tracking-[2px] text-[#9A9A9A] leading-none">
              Task Management Workplace
            </span>
          </div>
        </div>

        <h1 className="my-2.5 text-[32px] font-normal">Welcome Back!</h1>
        <p className="mb-2.5 ml-5 mt-5 text-[10px] tracking-[5px]">SELECT USER TYPE</p>

        <div className="mb-7.5 grid grid-cols-2 gap-4 px-5">
          {roles.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setRole(r.id)}
              className={`flex h-25 cursor-pointer items-center justify-center gap-2.5 rounded-lg border-2 tracking-[2px] shadow-[0_3px_6px_rgba(0,0,0,0.25)] transition ${
                role === r.id
                  ? 'border-[#3b3659] bg-[#8d88ad] text-black'
                  : 'border-transparent bg-[#b9b6c6] text-[#222] hover:bg-[#ACABBA]'
              }`}
            >
              {r.icon}
              <span>{r.label}</span>
            </button>
          ))}
        </div>

        <form onSubmit={handleLogin} className="flex flex-col px-5">
          <label className="mb-1.5 mt-3 font-sans text-xs">Email Address</label>
          <input
            type="email"
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="h-[42px] rounded-md border-2 border-transparent bg-white px-4 text-[13px] text-[#222] shadow-[0_2px_5px_rgba(0,0,0,0.2)] outline-none transition focus:border-[#3b3a63]/50"
          />

          <label className="mb-1.5 mt-3 font-sans text-xs">Password</label>

<div className="relative">
    <input
        type={showPassword ? 'text' : 'password'}
        placeholder="Enter your password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="h-[42px] w-full rounded-md border-2 border-transparent bg-white pl-4 pr-12 text-[13px] text-[#222] shadow-[0_2px_5px_rgba(0,0,0,0.2)] outline-none transition focus:border-[#3b3a63]/50"
    />

    <button
        type="button"
        onClick={() => setShowPassword(prev => !prev)}
        aria-label={showPassword ? 'Hide password' : 'Show password'}
        className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-sm text-[#3B3A63]"
    >
        {showPassword ? <FaEyeSlash /> : <FaEye />}
    </button>
</div>

          <div className="mt-4 flex items-center justify-between">
            <label className="flex items-center gap-1.5 font-sans text-xs">
              <input type="checkbox" /> Remember Me
            </label>
            <a href="#" className="text-[11px] text-[#222]">
              Forgot Password?
            </a>
          </div>

          {error && (
            <p className="mt-2.5 font-sans text-xs text-[#b00020]">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="mt-6 h-[38px] cursor-pointer rounded-md bg-[#A5A4B8] font-['Inter'] font-semibold text-white hover:bg-[#8d88ad]"
          >
            Login to Workplace
          </button>
        </form>

        <button
        type="button"
        onClick={() => setShowContactModal(true)}
        className="mt-[30px] cursor-pointer text-center text-xs font-['Crimson Text'] font-bold hover:underline"
        >
          Have an issue? Contact Admin.
          
        </button>
        </div>

      <div className="sticky top-0 h-screen w-1/2 overflow-hidden max-[800px]:hidden">
        <img
          src={photo}
          alt="Login"
          className="block h-full w-full object-cover object-center"
        />
      </div>
      {showContactModal && (
    <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        onClick={() => setShowContactModal(false)}
    >
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="contact-admin-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] rounded-xl border border-[#3B3A63] bg-[#faf7f0] p-6 text-center font-sans text-[#3B3A63] shadow-xl"
        >
            <h2
                id="contact-admin-title"
                className="mb-4 text-lg font-semibold"
            >
                Contact Admin
            </h2>

            {adminEmail ? (
                <a
                    href={`mailto:${adminEmail}`}
                    className="text-sm hover:underline"
                >
                    {adminEmail}
                </a>
            ) : (
                <p className="text-sm">
                    Please contact your system administrator for assistance.
                </p>
            )}

            <div className="mt-6">
                <button
                    type="button"
                    onClick={() => setShowContactModal(false)}
                    className="cursor-pointer rounded-md bg-[#3B3A63] px-8 py-2 text-xs font-semibold text-white"
                >
                    Close
                </button>
            </div>
        </div>
    </div>
)}
    </div>
  )
}
