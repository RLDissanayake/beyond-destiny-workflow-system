
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProjectStore } from './projectStore';
import {
  AppIcon,
  primaryButton,
  secondaryButton
} from './ProjectLayout';

export default function NewProject() {
  const navigate = useNavigate();

  const {
  clients,
  clientsLoading,
  clientsError,
  projects,
  projectsLoading,
  projectsError
} = useProjectStore();

const loading = clientsLoading || projectsLoading;
const loadError = clientsError || projectsError;

  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState('');

 const availableClients = useMemo(() => {
  if (loading || loadError) return [];

  const assignedClientIds = new Set(
    projects.map(project => String(project.clientId))
  );

  return clients.filter(
    client => !assignedClientIds.has(String(client.id))
  );
}, [clients, projects, loading, loadError]);

const filtered = useMemo(
  () =>
    availableClients.filter((client) =>
      Object.values(client).some((value) =>
        String(value)
          .toLowerCase()
          .includes(search.toLowerCase().trim())
      )
    ),
  [availableClients, search]
);

  const pages = Math.max(
    1,
    Math.ceil(filtered.length / 5)
  );

  const currentPage = Math.min(page, pages);

 const selectedClient = availableClients.find(
  client => client.id === selected
);

  return (
    <>
      <section className="rounded-[3px] border border-[#3B3A63] bg-[#FAF7F1] p-5 shadow-[0_2px_3px_#00000025] lg:p-6">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <span className="grid size-[44px] place-items-center rounded-full bg-[#D9D9D9]">
              <AppIcon name="person" size={25} />
            </span>

            <div>
              <h2 className="text-[20px] font-semibold">
                Select Client
              </h2>

              <p className="text-[10px]">
                Search for an existing client or create a new client if they are not in the system
              </p>
            </div>

          </div>

          <div className="flex flex-wrap gap-3">

            <label className="flex h-10 items-center gap-2 rounded-lg border border-[#3B3A63] px-3">

              <AppIcon name="search" size={18} />

              <span className="sr-only">
                Search clients
              </span>

              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search Bar"
                className="w-[175px] bg-transparent text-[13px] outline-none"
              />

            </label>

            <button
              onClick={() => navigate('/manager/clients')}
              className={primaryButton}
            >
              + Add Client
            </button>

          </div>

        </div>

        <div className="overflow-x-auto">

          <div className="min-w-[790px]">

            <div className="mb-4 grid grid-cols-[12%_19%_24%_28%_17%] rounded-md border border-[#3B3A63] px-4 py-2 text-center text-[12px] font-bold">

              {[
                'Client ID',
                'Client Name',
                'Contact',
                'Package Type',
                'ACTION'
              ].map((name) => (
                <span key={name}>{name}</span>
              ))}

            </div>

            <div className="flex flex-col gap-[12px]">

              {filtered
                .slice(
                  (currentPage - 1) * 5,
                  currentPage * 5
                )
                .map((client) => (

                  <div
                    key={client.id}
                    className={`grid min-h-[117px] grid-cols-[12%_19%_24%_28%_17%] items-center rounded-[9px] border border-[#3B3A63] px-3 text-[11px] ${
                      selected === client.id
                        ? 'bg-[#DFD9E3]'
                        : 'bg-[#FAF7F1]'
                    }`}
                  >

                    <div className="flex items-center gap-2 border-r border-[#B6B2BD] pr-1">

                      <div className="grid h-[78px] w-[54px] shrink-0 place-items-center overflow-hidden rounded-md bg-[#D9D9D9]">
                        <AppIcon name="person" size={25} />
                      </div>

                      <span>{client.id}</span>

                    </div>

                    <div className="flex h-[75px] items-center border-r border-[#B6B2BD] px-3 font-semibold">

                      {client.name}

                    </div>

                    <div className="flex h-[75px] flex-col justify-center gap-3 border-r border-[#B6B2BD] px-3">

                      <span className="flex items-center gap-2">

                        <AppIcon name="phone" size={16} />

                        {client.phone}

                      </span>

                      <span className="flex items-center gap-2 break-all">

                        <AppIcon name="mail" size={16} />

                        {client.email}

                      </span>

                    </div>

                    <div className="flex h-[75px] flex-col justify-center gap-3 border-r border-[#B6B2BD] px-3">

                      <span>
                        <b>Package :</b>{' '}
                        {client.packageName || '—'}
                      </span>

                      <span>
                        <b>Event Type :</b>{' '}
                        {client.eventType || '—'}
                      </span>

                    </div>

                    <div className="grid place-items-center px-2">

                      <button
                        onClick={() => setSelected(client.id)}
                        className={`${primaryButton} min-h-[30px] px-5 py-1 text-[11px]`}
                      >

                        {selected === client.id
                          ? 'Selected ✓'
                          : 'Select'}

                      </button>

                    </div>

                  </div>

                ))}

            </div>

            {loading && (
  <p className="py-10 text-center">
    Loading available clients...
  </p>
)}

{loadError && (
  <p className="py-10 text-center text-red-600">
    {loadError}
  </p>
)}

{!loading && !loadError && !filtered.length && (
  <p className="py-10 text-center">
    {availableClients.length === 0
      ? 'No clients available for project creation.'
      : 'No matching clients found.'}
  </p>
)}

          </div>

        </div>

        <div className="mt-6 flex items-center justify-between border-t border-[#aaa5b6] pt-4 text-[10px]">

          <span>

            Showing{' '}

            {filtered.length
              ? (currentPage - 1) * 5 + 1
              : 0}

            {' - '}

            {Math.min(
              currentPage * 5,
              filtered.length
            )}

            {' of '}

            {filtered.length} clients

          </span>

          <div className="flex gap-2">

            {[
              '‹',
              ...Array.from(
                { length: pages },
                (_, i) => String(i + 1)
              ),
              '›'
            ].map((label, i) => (

              <button
                key={`${label}-${i}`}
                disabled={
                  (label === '‹' && currentPage === 1) ||
                  (label === '›' && currentPage === pages)
                }
                onClick={() =>
                  setPage(
                    label === '‹'
                      ? currentPage - 1
                      : label === '›'
                        ? currentPage + 1
                        : Number(label)
                  )
                }
                className={`size-7 cursor-pointer rounded-md border border-[#3B3A63] disabled:opacity-40 ${
                  Number(label) === currentPage
                    ? 'bg-[#8C72D9]'
                    : ''
                }`}
              >

                {label}

              </button>

            ))}

          </div>

        </div>

      </section>

      <div className="mt-8 flex justify-end gap-3">

        <button
          className={secondaryButton}
          onClick={() => navigate('/manager/projects')}
        >
          Cancel
        </button>

        <button
          className={primaryButton}
         disabled={
  !selectedClient ||
  loading ||
  Boolean(loadError)
}
          onClick={() =>
            navigate(
              `/manager/projects/new/details?client=${selected}`
            )
          }
        >

          Select Client

          <AppIcon name="arrow" size={17} />

        </button>

      </div>

    </>
  );
}
