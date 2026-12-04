import { FiUser, FiLock } from 'react-icons/fi';

// This page is intentionally read-only, as in the Figma design.
// Replace the demonstration values below with authenticated staff data later.
const demoStaff = { id: 'STF001', name: 'Staff Name', email: 'staff@example.com', jobType: 'Retouching' };

export default function StaffProfile({ staff = demoStaff }) {
  const rows = [
    ['Staff ID', staff.id],
    ['Name', staff.name],
    ['Email', staff.email],
    ['Job Type', staff.jobType],
  ];
  return <div className="mx-auto max-w-[1015px] rounded-[8px] bg-[#FAF7F1] px-4 py-7 sm:px-10 md:py-10">
    <div className="mb-9 flex items-center gap-5"><div className="grid size-[44px] place-items-center rounded-full bg-[#E2DFEC]"><FiUser size={23}/></div><h2 className="text-[24px] font-semibold">Staff Profile</h2></div>
    <div className="space-y-6">
      {rows.map(([label,value])=><div key={label} className="grid items-center gap-2 md:grid-cols-[180px_minmax(0,1fr)] md:gap-6">
        <label className="text-[16px] font-medium" htmlFor={`staff-${label.replaceAll(' ','-')}`}>{label} <span className="text-[#D8326C]">*</span></label>
        <input id={`staff-${label.replaceAll(' ','-')}`} type="text" readOnly value={value||''} className="h-[62px] w-full rounded-[6px] border border-[#A9A7BA] bg-[#ECEAEF] px-4 text-[15px] text-[#3B3A63] outline-none"/>
      </div>)}
    </div>
    <div className="mt-10 flex items-start gap-3 rounded-md border border-[#E2DDE7] bg-[#EAE7ED] px-5 py-4 text-[12px] font-medium"><FiLock size={19} className="shrink-0"/><p>Staff details can only be updated by an administrator. Please contact the admin for assistance.</p></div>
  </div>;
}
