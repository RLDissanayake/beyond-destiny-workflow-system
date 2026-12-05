
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    FiCalendar,
    FiSearch,
    FiClipboard,
    FiPlayCircle,
    FiCheckSquare,
    FiAlertCircle,
    FiLock,
    FiArrowRight
} from 'react-icons/fi';
import { getMyTasks } from '../../services/taskService';

const months = [
    'Jan', 'Feb', 'Mar', 'Apr',
    'May', 'Jun', 'Jul', 'Aug',
    'Sep', 'Oct', 'Nov', 'Dec'
];

const panel = 'min-w-0 rounded-[16px] border border-[#CDC4DA] bg-[#FAF7F1] p-4';

const pills = {
    Pending: 'bg-[#E4D8F4] text-[#71549B]',
    'In Progress': 'bg-[#D7E9FC] text-[#498EE8]',
    Completed: 'bg-[#D8EBCF] text-[#398B32]',
    Blocked: 'bg-[#F7DBA5] text-[#956512]',
    High: 'bg-[#F8C6C6] text-[#6B0404]',
    Medium: 'bg-[#FBE6B5] text-[#B17E0A]',
    Low: 'bg-[#D8EBCF] text-[#398B32]',
    Urgent: 'bg-[#F8B7B7] text-[#A40000]'
};

function dateKey(value) {
    if (!value) return '';

    if (
        typeof value === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return value;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '';

    const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Asia/Colombo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    }).formatToParts(date);

    const get = type =>
        parts.find(part => part.type === type)?.value;

    return `${get('year')}-${get('month')}-${get('day')}`;
}

function formatDate(value) {
    const key = dateKey(value);

    if (!key) return 'No deadline';

    return new Date(`${key}T00:00:00+05:30`)
        .toLocaleDateString('en-GB', {
            timeZone: 'Asia/Colombo',
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
}

function getStatus(task) {
    if (task.status === 'completed') return 'Completed';
    if (task.isBlocked || task.status === 'blocked') return 'Blocked';
    if (task.status === 'in-progress') return 'In Progress';

    return 'Pending';
}

function isOverdue(task) {
    if (task.status === 'completed' || !task.deadline) {
        return false;
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(task.deadline)) {
        return task.deadline < dateKey(new Date());
    }

    const deadline = new Date(task.deadline).getTime();

    return Number.isFinite(deadline) && deadline < Date.now();
}

function MonthChart({ monthly, year }) {
    const max = Math.max(...monthly, 1);

    return (
        <section
            className={panel}
            aria-label="Tasks completed by month"
        >
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="text-[14px] font-bold">
                    Tasks Completed by Month
                </h2>

                <span className="text-[12px] font-bold">
                    {year}
                </span>
            </div>

            <div className="flex h-[190px] items-end gap-[6px] sm:gap-[10px]">
                {monthly.map((count, index) => (
                    <div
                        key={months[index]}
                        className="flex h-full min-w-0 flex-1 flex-col justify-end gap-[7px] text-center"
                    >
                        <span className="text-[11px] font-medium text-[#66617A]">
                            {count}
                        </span>

                        <div className="flex h-[150px] items-end">
                            <div
                                title={`${months[index]}: ${count} completed tasks`}
                                className="w-full bg-[#B5A7E0]"
                                style={{
                                    height: `${count / max * 100}%`
                                }}
                            />
                        </div>

                        <span className="text-[10px] text-[#66617A]">
                            {months[index]}
                        </span>
                    </div>
                ))}
            </div>
        </section>
    );
}

function Workload({ total, completed }) {
    const percentage = total
        ? Math.round(completed / total * 100)
        : 0;

    return (
        <section
            className={`${panel} flex flex-col justify-between`}
            aria-label="Current Workload"
        >
            <h2 className="text-[14px] font-bold">
                Current Workload
            </h2>

            <div className="flex flex-1 flex-wrap items-center justify-center gap-4 py-5">

                <div
                    role="img"
                    aria-label={`${percentage} percent completed`}
                    className="relative grid size-[170px] shrink-0 place-items-center rounded-full"
                    style={{
                        background: `conic-gradient(
                            #394F73 0% ${percentage}%,
                            #C9C8CF ${percentage}% 100%
                        )`
                    }}
                >
                    <div className="grid size-[155px] place-content-center rounded-full bg-[#FAF7F1] text-center">
                        <strong className="text-[28px] text-[#171849]">
                            {percentage}%
                        </strong>

                        <span className="text-[12px]">
                            Completed
                        </span>
                    </div>
                </div>

                <div className="text-center">
                    <p className="text-[26px] font-bold text-[#171849]">
                        {completed}/{total}
                    </p>

                    <p className="text-[12px]">
                        Tasks
                    </p>
                </div>
            </div>
        </section>
    );
}

function TaskTable({ tasks }) {
    return (
        <section
            className={panel}
            aria-label="Project task table"
        >
            <div className="overflow-x-auto">
                <table className="w-full min-w-[490px] text-left text-[12px]">
                    <thead>
                        <tr className="border-b border-[#D9D4DF] text-[14px]">
                            {['Project', 'Due Date', 'Status', 'Priority'].map(heading => (
                                <th
                                    key={heading}
                                    className="px-2 pb-4 font-semibold"
                                >
                                    {heading}
                                </th>
                            ))}
                        </tr>
                    </thead>

                    <tbody>
                        {tasks.slice(0, 4).map(task => {
                            const status = getStatus(task);

                            return (
                                <tr
                                    key={task.id}
                                    className="border-b border-[#E5E1E8]"
                                >
                                    <td className="px-2 py-4">
                                        <span className="block font-semibold">
                                            {task.title || task.taskType}
                                        </span>

                                        <span className="block text-[11px]">
                                            {task.projectName}
                                        </span>

                                        <span className="block text-[10px] text-[#77738A]">
                                            {task.projectCode}
                                        </span>
                                    </td>

                                    <td className={`whitespace-nowrap px-2 py-4 ${
                                        isOverdue(task) ? 'text-red-600' : ''
                                    }`}>
                                        {formatDate(task.deadline)}
                                    </td>

                                    <td className="px-2 py-4">
                                        <span className={`whitespace-nowrap rounded-full px-3 py-1 ${pills[status]}`}>
                                            {status}
                                        </span>
                                    </td>

                                    <td className="px-2 py-4">
                                        <span className={`rounded-full px-3 py-1 ${pills[task.priority] || pills.Medium}`}>
                                            {task.priority}
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {tasks.length === 0 && (
                    <p className="p-6 text-center text-[#77738A]">
                        No matching tasks.
                    </p>
                )}
            </div>

            <Link
                to="/staff/tasks"
                className="mt-3 inline-flex items-center gap-1 text-[12px] font-semibold"
            >
                View More <FiArrowRight />
            </Link>
        </section>
    );
}

export default function StaffDashboard() {
    const [tasks, setTasks] = useState([]);
    const [search, setSearch] = useState('');
    const [date, setDate] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [hasLoaded, setHasLoaded] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        let ignore = false;
        let busy = false;

        async function loadTasks() {
            if (busy) return;

            busy = true;

            try {
                const data = await getMyTasks();

                if (!ignore) {
                    setTasks(data);
                    setHasLoaded(true);
                    setError('');
                }
            } catch (err) {
                if (!ignore) {
                    setError(
                        err.message || 'Failed to load dashboard.'
                    );
                }
            } finally {
                busy = false;

                if (!ignore) {
                    setLoading(false);
                }
            }
        }

        loadTasks();

        const timer = setInterval(loadTasks, 10000);

        window.addEventListener('focus', loadTasks);

        return () => {
            ignore = true;
            clearInterval(timer);
            window.removeEventListener('focus', loadTasks);
        };
    }, [refreshKey]);

    const today = dateKey(new Date());
    const currentYear = today.slice(0, 4);
    const currentMonth = today.slice(0, 7);
    const selectedDate = date || today;

    const assigned = tasks.length;

    const ongoing = tasks.filter(
        task => task.status === 'in-progress'
    ).length;

    const completed = tasks.filter(
        task => task.status === 'completed'
    ).length;

    const completedThisMonth = tasks.filter(
        task =>
            task.status === 'completed' &&
            dateKey(task.completedAt).startsWith(currentMonth)
    ).length;

    const overdue = tasks.filter(isOverdue).length;

    const blocked = tasks.filter(
        task => getStatus(task) === 'Blocked'
    ).length;

    const monthly = months.map((month, index) => {
        const monthKey = `${currentYear}-${String(index + 1).padStart(2, '0')}`;

        return tasks.filter(
            task =>
                task.status === 'completed' &&
                dateKey(task.completedAt).startsWith(monthKey)
        ).length;
    });

    const query = search.trim().toLowerCase();

    const filteredTasks = tasks.filter(task => {
        const matchesSearch = [
            task.title,
            task.taskType,
            task.projectName,
            task.projectCode,
            getStatus(task),
            task.priority
        ].some(value =>
            String(value || '').toLowerCase().includes(query)
        );

        const matchesDate =
            !date || dateKey(task.deadline) === date;

        return matchesSearch && matchesDate;
    });

    const todayTasks = filteredTasks.filter(
        task =>
            task.status !== 'completed' &&
            dateKey(task.deadline) === selectedDate
    );

    const stats = [
        {
            label: 'Assigned Tasks',
            value: assigned,
            foot: 'Total Tasks Assigned',
            Icon: FiClipboard,
            bubble: 'bg-[#C7B5E1]',
            color: 'text-[#71549B]'
        },
        {
            label: 'Ongoing Tasks',
            value: ongoing,
            foot: 'In Progress',
            Icon: FiPlayCircle,
            bubble: 'bg-[#C8F4C9]',
            color: 'text-[#59B766]'
        },
        {
            label: 'Completed Tasks',
            value: completedThisMonth,
            foot: 'This Month',
            Icon: FiCheckSquare,
            bubble: 'bg-[#B9CBF7]',
            color: 'text-[#4C74D4]'
        },
        {
            label: 'Overdue Tasks',
            value: overdue,
            foot: 'Past Due',
            Icon: FiAlertCircle,
            bubble: 'bg-[#F8B7B7]',
            color: 'text-[#D15B5B]'
        },
        {
            label: 'Blocked Tasks',
            value: blocked,
            foot: 'Waiting for Prerequisite',
            Icon: FiLock,
            bubble: 'bg-[#F7DBA5]',
            color: 'text-[#D5A04D]'
        }
    ];

    if (loading) {
        return (
            <div className="p-6 text-[#3B3A63]">
                Loading dashboard...
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-[1480px] space-y-7">

            <div className="flex flex-wrap items-center justify-between gap-4">
                <label className="flex h-[43px] w-full max-w-[560px] flex-1 items-center gap-3 rounded-[7px] border border-[#8F8BA3] bg-transparent px-4">
                    <FiSearch size={17} />

                    <input
                        aria-label="Search staff tasks"
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        placeholder="Search Bar"
                        type="search"
                        className="w-full bg-transparent text-[13px] outline-none placeholder:text-[#9C9AAD]"
                    />
                </label>

                <label className="flex items-center gap-3 text-[13px]">
                    <FiCalendar size={25} />

                    <input
                        aria-label="Filter by deadline"
                        value={date}
                        onChange={e => setDate(e.target.value)}
                        type="date"
                        className="h-[43px] w-[160px] rounded-[7px] border border-[#8F8BA3] bg-transparent px-2 outline-none"
                    />
                </label>
            </div>

            {error && (
                <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                    <span>
                        {error}
                        {hasLoaded && ' Showing last loaded data.'}
                    </span>

                    <button
                        type="button"
                        onClick={() => setRefreshKey(prev => prev + 1)}
                        className="cursor-pointer underline"
                    >
                        Retry
                    </button>
                </div>
            )}

            <section
                aria-label="Task statistics"
                className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5"
            >
                {stats.map(({ label, value, foot, Icon, bubble, color }) => (
                    <div
                        key={label}
                        className="relative min-h-[125px] rounded-[8px] border border-[#D1CDD5] bg-[#FAF7F1] px-3 py-3 shadow-[2px_3px_3px_#00000040]"
                    >
                        <div className="flex items-start justify-between gap-1">
                            <span className="text-[13px]">
                                {label}
                            </span>

                            <span className={`grid size-[28px] shrink-0 place-items-center rounded-full ${bubble} ${color}`}>
                                <Icon size={17} />
                            </span>
                        </div>

                        <strong className="mt-1 block text-[31px] leading-[1.1] text-[#171849]">
                            {hasLoaded ? value : '-'}
                        </strong>

                        <span className="text-[12px]">
                            {foot}
                        </span>
                    </div>
                ))}
            </section>

            {hasLoaded && (
                <>
                    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.75fr)_minmax(300px,1fr)]">
                        <MonthChart
                            monthly={monthly}
                            year={currentYear}
                        />

                        <Workload
                            total={assigned}
                            completed={completed}
                        />
                    </div>

                    <div className="grid gap-5 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.25fr)]">
                        <section className={panel}>
                            <div className="mb-5 flex items-center justify-between gap-3">
                                <h2 className="text-[16px] font-semibold">
                                    {date && date !== today
                                        ? `Tasks on ${formatDate(date)}`
                                        : 'Today’s Tasks'}
                                </h2>

                                <Link
                                    to="/staff/tasks"
                                    className="rounded-[7px] border border-[#3B3A63] bg-white px-4 py-2 text-[12px] font-bold"
                                >
                                    View All
                                </Link>
                            </div>

                            <div className="space-y-6">
                                {todayTasks.slice(0, 2).map(task => (
                                    <div
                                        key={task.id}
                                        className="flex items-center gap-4"
                                    >
                                        <div className="grid h-[92px] w-[104px] shrink-0 place-items-center overflow-hidden rounded-md bg-[#DAD5DA] text-[#3B3A63]">
                                            {task.clientPhoto ? (
                                                <img
                                                    src={task.clientPhoto}
                                                    alt=""
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                <FiClipboard size={32} />
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="text-[14px] font-bold">
                                                {task.title || task.taskType}
                                            </h3>

                                            <p className="mt-1 text-[13px]">
                                                {task.projectName}
                                            </p>

                                            <p className="text-[12px] text-[#77738A]">
                                                {task.projectCode}
                                            </p>

                                            <p className="mt-1 text-[12px]">
                                                Due: {formatDate(task.deadline)}
                                            </p>

                                            <span className={`mt-2 inline-block rounded-full px-3 py-1 text-[11px] ${pills[getStatus(task)]}`}>
                                                {getStatus(task)}
                                            </span>
                                        </div>
                                    </div>
                                ))}

                                {todayTasks.length === 0 && (
                                    <p className="py-8 text-center text-[13px] text-[#77738A]">
                                        No incomplete tasks due on this date.
                                    </p>
                                )}
                            </div>
                        </section>

                        <TaskTable tasks={filteredTasks} />
                    </div>
                </>
            )}
        </div>
    );
}
