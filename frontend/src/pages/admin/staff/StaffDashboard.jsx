import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiSearch, FiClipboard, FiPlayCircle, FiCheckSquare, FiAlertCircle, FiClock, FiArrowRight } from 'react-icons/fi';
import { photos } from '../../manager/project/projectData';

// Frontend demonstration values matching the approved Figma dashboard.
const stats = [
  { label: 'Assigned Tasks', value: 10, foot: 'Total Task Assigned', Icon: FiClipboard, bubble: 'bg-[#C7B5E1]', color: 'text-[#71549B]' },
  { label: 'Ongoing Tasks', value: 8, foot: 'In Progress', Icon: FiPlayCircle, bubble: 'bg-[#C8F4C9]', color: 'text-[#59B766]' },
  { label: 'Completed Tasks', value: 23, foot: 'This Month', Icon: FiCheckSquare, bubble: 'bg-[#B9CBF7]', color: 'text-[#4C74D4]' },
  { label: 'Overdue Tasks', value: 12, foot: 'Past Due', Icon: FiAlertCircle, bubble: 'bg-[#F8B7B7]', color: 'text-[#D15B5B]' },
  { label: 'Awaiting Review', value: 3, foot: 'Need Review', Icon: FiClock, bubble: 'bg-[#F7DBA5]', color: 'text-[#D5A04D]' },
];
const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monthly = [14,19,8,11,13,10,11,13,6,9,11,18];
const tasks = [
  { task:'Album Design', project:'Diana & Joss Wedding', due:'2026-08-29', status:'In Progress', priority:'High' },
  { task:'Photo Retouching', project:'Wendy & Sanuka Preshoot', due:'2026-10-20', status:'In Progress', priority:'Medium' },
  { task:'Editing', project:'Dilani & Hasini Wedding', due:'2026-09-01', status:'Completed', priority:'High' },
  { task:'Video Editing', project:'Dilani & Hasini Wedding', due:'2026-09-01', status:'Completed', priority:'Medium' },
];
const today = [
  { name:'Inami & Dimuth Wedding', time:'9.00 AM - 6.00 PM', place:'Heritance Hotel Colombo', photo:photos.P001 },
  { name:'Sanushki & Ridham Wedding', time:'9.00 AM - 6.00 PM', place:'Shangri-La Colombo', photo:photos.P002 },
];
const panel = 'min-w-0 rounded-[16px] border border-[#CDC4DA] bg-[#FAF7F1] p-4';
const pills = {
  'In Progress':'bg-[#D7E9FC] text-[#498EE8]',
  'Completed':'bg-[#E0E0E0] text-[#47464F]',
  High:'bg-[#F8C6C6] text-[#6B0404]',
  Medium:'bg-[#FBE6B5] text-[#B17E0A]',
};

function MonthChart() {
  return <section className={panel} aria-label="Tasks completed by month">
    <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-[14px] font-bold">Tasks Completed by Month</h2><span className="text-[12px] font-bold">2025</span></div>
    <div className="flex h-[190px] items-end gap-[6px] sm:gap-[10px]">
      {monthly.map((n,i) => <div key={months[i]} className="flex h-full min-w-0 flex-1 flex-col justify-end gap-[7px] text-center">
        <div className="flex h-[161px] items-end"><div title={`${months[i]}: ${n} completed tasks`} className="w-full bg-[#B5A7E0]" style={{height:`${n/19*100}%`}}/></div>
        <span className="text-[10px] text-[#66617A]">{months[i]}</span>
      </div>)}
    </div>
  </section>;
}
function Workload() {
  return <section className={`${panel} flex flex-col justify-between`} aria-label="Current Workload">
    <h2 className="text-[14px] font-bold">Current Workload</h2>
    <div className="flex flex-1 items-center justify-center gap-4 py-5">
      <div role="img" aria-label="68 percent completed" className="relative grid size-[170px] shrink-0 place-items-center rounded-full" style={{background:'conic-gradient(#394F73 0% 68%, #C9C8CF 68% 100%)'}}>
        <div className="grid size-[155px] place-content-center rounded-full bg-[#FAF7F1] text-center"><strong className="text-[28px] text-[#171849]">68%</strong><span className="text-[12px]">Completed</span></div>
      </div>
      <div className="text-center"><p className="text-[26px] font-bold text-[#171849]">25/30</p><p className="text-[12px]">Tasks</p></div>
    </div>
  </section>;
}
function TaskTable({filter}) {
  const displayed = useMemo(() => tasks.filter(t => [t.task,t.project,t.status,t.priority].some(v=>v.toLowerCase().includes(filter.toLowerCase().trim()))),[filter]);
  return <section className={panel} aria-label="Project task table">
    <div className="overflow-x-auto"><table className="w-full min-w-[490px] text-left text-[12px]"><thead><tr className="border-b border-[#D9D4DF] text-[14px]">{['Project','Due Date','Status','Priority'].map(h=><th key={h} className="px-2 pb-4 font-semibold">{h}</th>)}</tr></thead>
    <tbody>{displayed.map(t=><tr key={`${t.project}-${t.task}`} className="border-b border-[#E5E1E8]"><td className="px-2 py-4"><span className="block font-semibold">{t.task}</span><span className="block text-[11px]">{t.project}</span></td><td className="whitespace-nowrap px-2 py-4">{new Date(`${t.due}T00:00:00`).toLocaleDateString('en-US',{month:'short',day:'2-digit',year:'numeric'})}</td><td className="px-2 py-4"><span className={`whitespace-nowrap rounded-full px-3 py-1 ${pills[t.status]}`}>{t.status}</span></td><td className="px-2 py-4"><span className={`rounded-full px-3 py-1 ${pills[t.priority]}`}>{t.priority}</span></td></tr>)}</tbody></table>
    {displayed.length===0&&<p role="status" className="p-6 text-center">No matching tasks.</p>}</div>
    <Link to="/staff/tasks" className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold">View More <FiArrowRight/></Link>
  </section>;
}
export default function StaffDashboard() {
  const [search,setSearch] = useState('');
  const [date,setDate] = useState('');
  return <div className="mx-auto w-full max-w-[1480px] space-y-7">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <label className="flex h-[43px] w-full max-w-[560px] flex-1 items-center gap-3 rounded-[7px] border border-[#8F8BA3] bg-transparent px-4"><FiSearch size={17}/><input aria-label="Search staff tasks" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search Bar" type="search" className="w-full bg-transparent text-[13px] outline-none placeholder:text-[#9C9AAD]"/></label>
      <label className="flex items-center gap-3 text-[13px]"><FiCalendar size={25}/><input aria-label="Reference date" value={date} onChange={e=>setDate(e.target.value)} type="date" className="h-[43px] w-[160px] rounded-[7px] border border-[#8F8BA3] bg-transparent px-2 outline-none"/></label>
    </div>
    <section aria-label="Task statistics" className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
      {stats.map(({label,value,foot,Icon,bubble,color}) => <div key={label} className="relative min-h-[125px] rounded-[8px] border border-[#D1CDD5] bg-[#FAF7F1] px-3 py-3 shadow-[2px_3px_3px_#00000040]">
        <div className="flex items-start justify-between gap-1"><span className="text-[13px]">{label}</span><span className={`grid size-[28px] shrink-0 place-items-center rounded-full ${bubble} ${color}`}><Icon size={17}/></span></div>
        <strong className="mt-1 block text-[31px] leading-[1.1] text-[#171849]">{value}</strong><span className="text-[12px]">{foot}</span>
      </div>)}
    </section>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)]"><MonthChart/><Workload/></div>
    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
      <section className={panel}>
        <div className="mb-5 flex items-center justify-between"><h2 className="text-[16px] font-semibold">Today’s Tasks</h2><Link to="/staff/tasks" className="rounded-[7px] border border-[#3B3A63] bg-white px-4 py-2 text-[12px] font-bold">View All</Link></div>
        <div className="space-y-6">{today.map(item=><div key={item.name} className="flex items-center gap-4"><div className="h-[92px] w-[104px] shrink-0 overflow-hidden rounded-md bg-[#DAD5DA]">{item.photo&&<img src={item.photo} alt="" className="size-full object-cover"/>}</div><div className="min-w-0"><h3 className="text-[14px] font-bold">{item.name}</h3><p className="mt-2 text-[13px]">{item.time}</p><p className="text-[13px]">{item.place}</p></div></div>)}</div>
      </section>
      <TaskTable filter={search}/>
    </div>
  </div>;
}
