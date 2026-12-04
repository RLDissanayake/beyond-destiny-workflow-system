
import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { ProjectProvider } from './projectStore';
import './tailwind-project.css';

export function AppIcon({ name, size = 20, className = '' }) {
    const icons = {
        bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 8-3 10h18c0-2-3-3-3-10"/><path d="M10 21h4"/></>,
        profile: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/><circle cx="12" cy="12" r="10"/></>,
        search: <><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></>,
        person: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
        arrow: <path d="M5 12h14m-6-6 6 6-6 6"/>,
        chevron: <path d="m9 6 6 6-6 6"/>,
        calendar: <><rect x="4" y="5" width="16" height="16" rx="2"/><path d="M8 3v4m8-4v4M4 10h16"/></>,
        more: <><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></>,
        check: <path d="m5 12 5 5L20 7"/>,
        phone: <path d="M5 3h4l2 5-3 2a14 14 0 0 0 6 6l2-3 5 2v4c-9 5-21-7-16-16Z"/>,
        mail: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 7 9-7"/></>,
        note: <><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
        plus: <path d="M12 4v16M4 12h16"/>,
    };

    return (
        <svg
            aria-hidden="true"
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            {icons[name] || icons.person}
        </svg>
    );
}

export const primaryButton =
    'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[5px] bg-[#3B3A63] px-5 py-2 text-[13px] font-semibold text-white hover:bg-[#29284c] disabled:cursor-not-allowed disabled:opacity-50';

export const secondaryButton =
    'inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[5px] bg-[#DFD9E3] px-5 py-2 text-[13px] font-medium text-[#3B3A63] hover:bg-[#d0cad6]';

export const cardClass =
    'rounded-[7px] border border-[#aaa5b6] bg-white p-4 shadow-[0_2px_3px_#00000026]';

function LayoutContent() {

    const [notification, setNotification] = useState('');

    return (
        <div className="w-full min-w-0 font-['Inter',Arial,sans-serif] text-[#3B3A63]">

            <Outlet context={{ notify: setNotification }} />

            {notification && (
                <div
                    role="status"
                    className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-4 rounded-lg border border-[#3B3A63] bg-white p-4 shadow-xl"
                >
                    <span>{notification}</span>

                    <button
                        type="button"
                        aria-label="Dismiss"
                        onClick={() => setNotification('')}
                        className="font-bold"
                    >
                        ✕
                    </button>

                </div>
            )}

        </div>
    );
}

export default function ProjectLayout() {
    return (
        <ProjectProvider>
            <LayoutContent />
        </ProjectProvider>
    );
}
