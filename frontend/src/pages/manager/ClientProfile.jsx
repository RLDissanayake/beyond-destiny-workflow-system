import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  MdDescription, MdOutlineFavoriteBorder, MdCalendarMonth, MdLocationOn, MdGroups,
  MdOutlineInventory2, MdEdit, MdVisibility, MdPerson, MdInventory2, MdSettings,
  MdInfoOutline, MdCheckCircle,
} from 'react-icons/md'
import { getClientProfile, saveClientProfile } from '../../services/clientService'

const CARD = 'rounded-md border border-[#8f86c9]/80 bg-[#fdfbf6] p-5 shadow-[0_3px_6px_rgba(0,0,0,0.15)]'

const CHECKLIST_BOXES = [
  { key: 'album', title: 'Album Status', button: 'Update Album' },
  { key: 'enlargement', title: 'Enlargement Status', button: 'Enlargement' },
  { key: 'doneAndDusted', title: 'Done & Dusted', button: 'Done & Dusted' },
]

const CHIP = {
  completed: 'bg-[#d4efcf] text-[#2d8a38]',
  'in-progress': 'bg-[#d9d4f2] text-[#3d3b66]',
  'not-started': 'bg-[#e6d5f5] text-[#8a4fc0]',
  locked: 'bg-[#dcdbd8] text-[#5f5e5a]',
}

const CIRCLE_FILL = {
  completed: 'border-transparent bg-[#aaa7b5]',
  'in-progress': 'border-transparent bg-[#d9d6ea]',
  'not-started': 'border-[#c9c6d6]',
  locked: 'border-[#c9c6d6]',
}

function ordinal(n) {
  const suffix = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (suffix[(v - 20) % 10] || suffix[v] || suffix[0])
}

function formatEventDate(iso) {
  const d = new Date(`${iso}T00:00:00`)
  const month = d.toLocaleDateString('en-GB', { month: 'long' })
  return `${ordinal(d.getDate())} ${month} ${d.getFullYear()}`
}

function serviceLabel(services) {
  const photo = services.includes('photography')
  const video = services.includes('videography')
  if (photo && video) return 'Photography & Videography'
  if (photo) return 'Photography only'
  if (video) return 'Videography only'
  return '-'
}

function fromCounts(done, total, started = 0) {
  let status = 'not-started'
  if (total > 0 && done === total) status = 'completed'
  else if (done > 0 || started > 0) status = 'in-progress'
  return { status, done, total }
}


function buildWorkflow(stageTasks, checklists) {
  const fromTasks = (key) => {
    const s = stageTasks[key] || {}
    return fromCounts(s.done ?? 0, s.total ?? 0, s.started ?? 0)
  }
  const fromTicks = (key) => {
    const items = checklists[key]
    return fromCounts(items.filter((i) => i.done).length, items.length)
  }

  const stages = [
    { name: 'Filtering', ...fromTasks('filtering') },
    { name: 'Selecting', ...fromTasks('selecting') },
    { name: 'Editing', ...fromTasks('editing') },
    { name: 'Retouching', ...fromTasks('retouching') },
    { name: 'Album', ...fromTicks('album') },
    { name: 'Enlargement', ...fromTicks('enlargement') },
    { name: 'Video', ...fromTasks('video') },
  ]

  const allReady = stages.every((s) => s.status === 'completed')
  stages.push({ name: 'Ready To Deliver', status: allReady ? 'completed' : 'locked', done: 0, total: 0 })

  const dusted = fromTicks('doneAndDusted')
  stages.push({ name: 'Done & Dusted', ...dusted, status: allReady ? dusted.status : 'locked' })

  return stages.map((s, i) => ({ ...s, no: i + 1 }))
}

function stageLabel(s) {
  if (s.status === 'locked') return 'Locked'
  if (s.status === 'completed') return 'Completed'
  if (s.total > 1) return `${s.done}/${s.total} - Done`
  return s.status === 'in-progress' ? 'In Progress' : 'Not Started'
}

function InfoItem({ icon, label, value }) {
  return (
    <div className="flex flex-1 items-center gap-3 px-5 first:pl-0">
      <span className="text-xl text-[#3d3b66]">{icon}</span>
      <div>
        <p className="text-[10px] text-[#3d3b66]/70">{label}</p>
        <p className="text-xs font-bold text-[#3d3b66]">{value}</p>
      </div>
    </div>
  )
}

function ListBlock({ title, items }) {
  return (
    <div className="mb-3">
      <p className="text-[9px] font-bold uppercase tracking-wide text-[#3d3b66]">{title}</p>
      <ul className="mt-1 space-y-0.5 pl-6 text-[10px] text-[#3d3b66]/80">
        {items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  )
}

function ChecklistBox({ title, buttonLabel, items, editing, canEdit, onToggleEdit, onToggleItem }) {
  return (
    <section className={`${CARD} flex flex-col ${editing ? 'ring-2 ring-[#6a5acd]/40' : ''}`}>
      <h4 className="mb-3 text-xs font-bold text-[#3d3b66]">{title}</h4>

      <ul className="flex-1 space-y-1">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              disabled={!editing}
              onClick={() => onToggleItem(item.id)}
              className={`flex w-full items-center justify-between rounded px-2 py-1.5 text-left text-[11px] text-[#3d3b66] ${
                editing ? 'cursor-pointer hover:bg-[#ece9e3]' : 'cursor-default'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <MdCheckCircle className={`text-lg ${item.done ? 'text-[#3fae4a]' : 'text-[#9a9cab]'}`} />
                {item.label}
              </span>
              <span className="text-[10px] text-[#3d3b66]/70">{item.done ? 'Completed' : 'Pending'}</span>
            </button>
          </li>
        ))}
      </ul>

      {canEdit && (
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onToggleEdit}
            className="flex h-8 cursor-pointer items-center gap-2 rounded bg-[#5b5a8a] px-4 text-[11px] font-semibold text-white hover:bg-[#3d3b66]"
          >
            <MdEdit /> {editing ? 'Finish' : buttonLabel}
          </button>
        </div>
      )}
    </section>
  )
}

export default function ClientProfile({ canEdit = false }) {
  const { id } = useParams()
  const [profile, setProfile] = useState(null)
  const [draft, setDraft] = useState(null) // the ticks the manager is changing
  const [editingBox, setEditingBox] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    let ignore = false
    getClientProfile(id)
      .then((data) => {
        if (ignore) return
        setProfile(data)
        setDraft(data ? data.checklists : null)
      })
      .catch((err) => {
        if (!ignore) setError(err.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })
    return () => {
      ignore = true
    }
  }, [id])

  if (loading) return <p className="text-sm text-[#3d3b66]/70">Loading client profile…</p>
  if (error) return <p className="text-sm text-[#b00020]">{error}</p>
  if (!profile) return <p className="text-sm text-[#3d3b66]">Client not found.</p>

  const dirty = JSON.stringify(draft) !== JSON.stringify(profile.checklists)
  const workflow = buildWorkflow(profile.stageTasks, draft)

  const toggleItem = (boxKey, itemId) => {
    setDraft((prev) => ({
      ...prev,
      [boxKey]: prev[boxKey].map((item) => (item.id === itemId ? { ...item, done: !item.done } : item)),
    }))
    setSaved(false)
  }

  const toggleEdit = (boxKey) => setEditingBox((cur) => (cur === boxKey ? null : boxKey))

  const handleCancel = () => {
    setDraft(profile.checklists)
    setEditingBox(null)
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const updated = await saveClientProfile(id, draft)
      setProfile(updated)
      setDraft(updated.checklists)
      setEditingBox(null)
      setSaved(true)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const { photography, videography } = profile.package
  const packageNames = [photography?.name, videography?.name].filter(Boolean)
  const packageTitle = [...new Set(packageNames)].join(' / ').toUpperCase()
  const bothServices = Boolean(photography && videography)

  return (
    <div className="flex flex-col gap-5">
      <section className={`${CARD} flex gap-5`}>
        {profile.photo ? (
          <img src={profile.photo} alt={profile.clientName} className="h-40 w-36 shrink-0 rounded object-cover" />
        ) : (
          <div className="grid h-40 w-36 shrink-0 place-items-center rounded bg-[#b9b6c6] text-5xl font-bold text-[#3d3b66]">
            {profile.clientName.charAt(0)}
          </div>
        )}

        <div className="flex flex-1 flex-col">
          <div className="flex items-start justify-between">
            <h3 className="text-xl font-bold text-[#3d3b66]">{profile.clientName}</h3>
            <div className="flex gap-2">
              {canEdit && (
                <button className="flex h-7 cursor-pointer items-center gap-1.5 rounded border border-[#3d3b66] px-3 text-[11px] font-semibold text-[#3d3b66] hover:bg-[#ece9e3]">
                  <MdEdit /> Edit Client
                </button>
              )}
              <button className="flex h-7 cursor-pointer items-center gap-1.5 rounded border border-[#3d3b66] px-3 text-[11px] font-semibold text-[#3d3b66] hover:bg-[#ece9e3]">
                <MdVisibility /> View Client
              </button>
            </div>
          </div>

          <div className="mt-3 flex divide-x divide-[#3d3b66]/30 border-b border-[#3d3b66]/30 pb-3">
            <InfoItem icon={<MdDescription />} label="Project ID" value={profile.projectId} />
            <InfoItem icon={<MdOutlineFavoriteBorder />} label="Event Type" value={profile.eventType} />
            <InfoItem icon={<MdCalendarMonth />} label="Event Date" value={formatEventDate(profile.eventDate)} />
          </div>
          <div className="mt-3 flex divide-x divide-[#3d3b66]/30">
            <InfoItem icon={<MdLocationOn />} label="Location" value={profile.location} />
            <InfoItem icon={<MdGroups />} label="Team" value={profile.team} />
            <InfoItem icon={<MdOutlineInventory2 />} label="Package" value={serviceLabel(profile.services)} />
          </div>

          <div className="mt-auto flex justify-end pt-3">
            <span className="rounded bg-[#d9d4f2] px-3 py-1 text-[11px] font-semibold text-[#3d3b66]">
              {profile.projectStatus}
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.4fr]">
        <section className={CARD}>
          <h4 className="mb-4 flex items-center gap-3 text-sm font-bold text-[#3d3b66]">
            <MdPerson className="text-3xl" /> Client Details
          </h4>
          <dl className="grid grid-cols-[110px_1fr] gap-y-4 text-xs text-[#3d3b66]">
            <dt>Phone Number</dt>
            <dd className="border-l border-[#3d3b66]/30 pl-5">{profile.phone}</dd>
            <dt>Email</dt>
            <dd className="border-l border-[#3d3b66]/30 pl-5">{profile.email}</dd>
            <dt>Address</dt>
            <dd className="border-l border-[#3d3b66]/30 pl-5">{profile.address}</dd>
          </dl>
        </section>

        <section className={CARD}>
          <h4 className="mb-3 flex items-center gap-3 text-sm font-bold text-[#3d3b66]">
            <MdInventory2 className="text-2xl" /> Package Details{packageTitle && ` - ${packageTitle}`}
          </h4>
          <div className={`grid gap-4 ${bothServices ? 'grid-cols-2 divide-x divide-[#3d3b66]/30' : 'grid-cols-1'}`}>
            {photography && (
              <div className={bothServices ? 'pr-4' : ''}>
                <ListBlock title="Photography services include" items={photography.services} />
                <ListBlock title="Package included" items={photography.included} />
              </div>
            )}
            {videography && (
              <div className={bothServices ? 'pl-4' : ''}>
                <ListBlock title="Videography services include" items={videography.services} />
                <ListBlock title="Package included" items={videography.included} />
              </div>
            )}
          </div>
        </section>
      </div>

      <section className={CARD}>
        <h4 className="mb-5 flex items-center gap-3 text-sm font-bold text-[#3d3b66]">
          <MdSettings className="text-xl" /> Post Wedding Workflow Status
        </h4>

        <div className="grid grid-cols-9">
          {workflow.map((s, i) => (
            <div key={s.no} className="relative flex flex-col items-center text-center">
              {i < workflow.length - 1 && (
                <span
                  className={`absolute left-1/2 top-6 h-0.5 w-full ${
                    s.status === 'completed' ? 'bg-[#3d3b66]' : 'bg-[#d9d6e4]'
                  }`}
                />
              )}
              <div className="relative z-10 grid h-12 w-12 place-items-center rounded-full border-[3px] border-[#3d3b66] bg-[#faf7f0]">
                <span className={`h-9 w-9 rounded-full border transition ${CIRCLE_FILL[s.status]}`} />
              </div>
              <p className="mt-3 text-[11px] font-bold text-[#7a7d96]">
                {s.no}. {s.name}
              </p>
              <span className={`mt-2 rounded px-2 py-0.5 text-[9px] font-semibold ${CHIP[s.status]}`}>
                {stageLabel(s)}
              </span>
            </div>
          ))}
        </div>

        <p className="mt-5 flex items-center justify-center gap-1.5 text-[10px] text-[#3d3b66]/70">
          <MdInfoOutline />
          Status updates automatically when related Staff tasks are approved. Album and Enlargement
          complete after all Manager checklist items are confirmed.
        </p>
      </section>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {CHECKLIST_BOXES.map((box) => (
          <ChecklistBox
            key={box.key}
            title={box.title}
            buttonLabel={box.button}
            items={draft[box.key]}
            editing={editingBox === box.key}
            canEdit={canEdit}
            onToggleEdit={() => toggleEdit(box.key)}
            onToggleItem={(itemId) => toggleItem(box.key, itemId)}
          />
        ))}
      </div>

      {canEdit && (dirty || editingBox || saved) && (
        <div className="flex items-center justify-end gap-3">
          {saved && !dirty && <span className="text-xs font-semibold text-[#2d8a38]">Changes saved.</span>}
          {(dirty || editingBox) && (
            <>
              <button
                type="button"
                onClick={handleSave}
                disabled={!dirty || saving}
                className="h-8 cursor-pointer rounded-md bg-[#3d3b66] px-6 text-xs font-semibold text-white hover:bg-[#2f2d52] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button
                type="button"
                onClick={handleCancel}
                disabled={saving}
                className="h-8 cursor-pointer rounded-md bg-[#ddd8e6] px-6 text-xs font-semibold text-[#3d3b66] hover:bg-[#cdc7da]"
              >
                Cancel
              </button>
            </>
          )}
        </div>
      )}
    </div>
  )
}