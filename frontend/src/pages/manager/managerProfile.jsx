
import { FiUser, FiLock } from 'react-icons/fi';
export default function ManagerProfile() {
  let manager = {};

  try {
    manager = JSON.parse(localStorage.getItem('user') || '{}') || {};
  } catch {
    manager = {};
  }

  const rows = [
    ['Manager ID', manager.user_id ?? manager.id ?? ''],
    ['Name', manager.user_name || manager.name || ''],
    ['Email', manager.user_email || manager.email || ''],
    ['Role', 'Manager'],
  ];

  return (
    <div className="mx-auto max-w-[1015px] rounded-[8px] bg-[#FAF7F1] px-4 py-7 sm:px-10 md:py-10">

      <div className="mb-9 flex items-center gap-5">
        <div className="grid size-[44px] place-items-center rounded-full bg-[#E2DFEC]">
          <FiUser size={23} />
        </div>

        <h2 className="text-[24px] font-semibold">
          Manager Profile
        </h2>
      </div>

      <div className="space-y-6">

        {rows.map(([label, value]) => (
          <div
            key={label}
            className="grid items-center gap-2 md:grid-cols-[180px_minmax(0,1fr)] md:gap-6"
          >

            <label
              className="text-[16px] font-medium"
              htmlFor={`manager-${label.replaceAll(' ', '-')}`}
            >
              {label}
              <span className="text-[#D8326C]"> *</span>
            </label>

            <input
              id={`manager-${label.replaceAll(' ', '-')}`}
              type="text"
              readOnly
              value={value}
              className="h-[62px] w-full rounded-[6px] border border-[#A9A7BA] bg-[#ECEAEF] px-4 text-[15px] text-[#3B3A63] outline-none"
            />

          </div>
        ))}

      </div>

      <div className="mt-10 flex items-start gap-3 rounded-md border border-[#E2DDE7] bg-[#EAE7ED] px-5 py-4 text-[12px] font-medium">

        <FiLock size={19} className="shrink-0" />

        <p>
          Manager details can only be updated by an administrator.
          Please contact the admin for assistance.
        </p>

      </div>

    </div>
  );
}
