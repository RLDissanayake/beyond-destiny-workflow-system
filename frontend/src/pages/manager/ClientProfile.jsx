import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'

import {
  MdDescription,
  MdOutlineFavoriteBorder,
  MdCalendarMonth,
  MdLocationOn,
  MdGroups,
  MdOutlineInventory2,
  MdEdit,
  MdVisibility,
  MdPerson,
  MdInventory2,
  MdSettings,
  MdInfoOutline,
  MdCheckCircle,
} from 'react-icons/md'

import {
  getClientProfile,
  saveClientProfile,
} from '../../services/clientService'

const CARD =
  'rounded-md border border-[#8f86c9]/80 bg-[#fdfbf6] p-5 shadow-[0_3px_6px_rgba(0,0,0,0.15)]'


const CHECKLIST_BOXES = [
  {
    key: 'album',
    title: 'Album Status',
    button: 'Update Album',
  },
  {
    key: 'enlargement',
    title: 'Enlargement Status',
    button: 'Update Enlargement',
  },
  {
    key: 'doneAndDusted',
    title: 'Done & Dusted',
    button: 'Update Done & Dusted',
  },
]


const CHIP = {
  completed:
    'bg-[#d4efcf] text-[#2d8a38]',

  'in-progress':
    'bg-[#d9d4f2] text-[#3d3b66]',

  'not-started':
    'bg-[#ead9f2] text-[#8353a4]',

  locked:
    'bg-[#d9d9d9] text-[#5f5e5a]',
}

const CIRCLE_FILL = {
  completed:
    'border-transparent bg-[#aaa7b5]',

  'in-progress':
    'border-transparent bg-[#d9d6ea]',

  'not-started':
    'border-[#d2cfda] bg-[#faf7f0]',

  locked:
    'border-[#d2cfda] bg-[#faf7f0]',
}


function ordinal(n) {
  const suffix = [
    'th',
    'st',
    'nd',
    'rd',
  ]

  const v = n % 100

  return (
    n +
    (suffix[(v - 20) % 10] ||
      suffix[v] ||
      suffix[0])
  )
}

function formatEventDate(iso) {
  if (!iso) {
    return '-'
  }

  const date =
    new Date(`${iso}T00:00:00`)

  const month =
    date.toLocaleDateString(
      'en-GB',
      {
        month: 'long',
      }
    )

  return `${ordinal(
    date.getDate()
  )} ${month} ${date.getFullYear()}`
}

function serviceLabel(
  services = []
) {
  const photography =
    services.includes(
      'photography'
    )

  const videography =
    services.includes(
      'videography'
    )

  if (
    photography &&
    videography
  ) {
    return 'Photography & Videography'
  }

  if (photography) {
    return 'Photography only'
  }

  if (videography) {
    return 'Videography only'
  }

  return '-'
}



function fromCounts(
  done,
  total,
  started = 0
) {
  if (
    total > 0 &&
    done === total
  ) {
    return {
      status: 'completed',
      done,
      total,
    }
  }

  if (
    done > 0 ||
    started > 0
  ) {
    return {
      status: 'in-progress',
      done,
      total,
    }
  }

  return {
    status: 'not-started',
    done,
    total,
  }
}

const LOCKED_STAGE = {
  status: 'locked',
  done: 0,
  total: 0,
}


function buildStaffWorkflow(
  stageTasks
) {
  const getStaffStage = (
    key
  ) => {
    const stage =
      stageTasks?.[key] || {}

    return fromCounts(
      stage.done ?? 0,
      stage.total ?? 0,
      stage.started ?? 0
    )
  }

  const filtering =
    getStaffStage(
      'filtering'
    )

  const selecting =
    getStaffStage(
      'selecting'
    )

  const editing =
    getStaffStage(
      'editing'
    )

  const retouching =
    getStaffStage(
      'retouching'
    )

  const album =
    getStaffStage(
      'album'
    )

  const enlargement =
    getStaffStage(
      'enlargement'
    )

  const video =
    getStaffStage(
      'video'
    )


  const stage1 = {
    no: 1,
    name: 'Filtering',
    ...filtering,
  }


  const stage2 = {
    no: 2,
    name: 'Selecting',

    ...(stage1.status ===
    'completed'
      ? selecting
      : LOCKED_STAGE),
  }


  const stage3 = {
    no: 3,
    name: 'Editing',

    ...(stage2.status ===
    'completed'
      ? editing
      : LOCKED_STAGE),
  }

  const stage4 = {
    no: 4,
    name: 'Retouching',

    ...(stage3.status ===
    'completed'
      ? retouching
      : LOCKED_STAGE),
  }

  const stage5Data =
    album.total > 0
      ? album
      : {
          status:
            'not-started',
          done: 0,
          total: 0,
        }

  const stage5 = {
    no: 5,
    name: 'Album',

    ...(stage4.status ===
    'completed'
      ? stage5Data
      : LOCKED_STAGE),
  }

  const stage6Data =
    enlargement.total > 0
      ? enlargement
      : {
          status:
            'not-started',
          done: 0,
          total: 0,
        }

  const stage6 = {
    no: 6,
    name: 'Enlargement',

    ...(stage5.status ===
    'completed'
      ? stage6Data
      : LOCKED_STAGE),
  }



  const stage7 = {
    no: 7,
    name: 'Video',

    ...(stage6.status ===
    'completed'
      ? video
      : LOCKED_STAGE),
  }

  const stage8 = {
    no: 8,
    name:
      'Ready To Deliver',

    ...(stage7.status ===
    'completed'
      ? {
          status:
            'not-started',
          done: 0,
          total: 0,
        }
      : LOCKED_STAGE),
  }

  const stage9 = {
    no: 9,
    name:
      'Done & Dusted',

    ...(stage8.status ===
    'completed'
      ? {
          status:
            'not-started',
          done: 0,
          total: 0,
        }
      : LOCKED_STAGE),
  }

  return [
    stage1,
    stage2,
    stage3,
    stage4,
    stage5,
    stage6,
    stage7,
    stage8,
    stage9,
  ]
}


function workflowStageLabel(
  stage
) {
  if (
    stage.status ===
    'locked'
  ) {
    return 'Locked'
  }

  if (
    stage.status ===
    'completed'
  ) {
    return 'Completed'
  }

  if (
    stage.total > 1
  ) {
    return `${stage.done}/${stage.total} - Done`
  }

  if (
    stage.status ===
    'in-progress'
  ) {
    return 'In Progress'
  }

  return 'Not Started'
}


function workflowLineColor(
  status
) {
  if (
    status ===
    'completed'
  ) {
    return 'bg-[#3d3b66]'
  }

  if (
    status ===
    'in-progress'
  ) {
    return 'bg-[#bcb7dc]'
  }

  return 'bg-[#dedce5]'
}


function InfoItem({
  icon,
  label,
  value,
}) {
  return (
    <div className="flex flex-1 items-center gap-3 px-5 first:pl-0">
      <span className="text-xl text-[#3d3b66]">
        {icon}
      </span>

      <div>
        <p className="text-[10px] text-[#3d3b66]/70">
          {label}
        </p>

        <p className="text-xs font-bold text-[#3d3b66]">
          {value}
        </p>
      </div>
    </div>
  )
}



function ListBlock({
  title,
  items = [],
}) {
  return (
    <div className="mb-3">
      <p className="text-[9px] font-bold uppercase tracking-wide text-[#3d3b66]">
        {title}
      </p>

      <ul className="mt-1 space-y-0.5 pl-6 text-[10px] text-[#3d3b66]/80">
        {items.map(
          (
            item,
            index
          ) => (
            <li key={index}>
              {item}
            </li>
          )
        )}
      </ul>
    </div>
  )
}


function ChecklistBox({
  title,
  buttonLabel,
  items = [],
  editing,
  canEdit,
  disabled,
  saving,
  onStartEdit,
  onToggleItem,
  onDone,
  onCancel,
}) {
  return (
    <section
      className={`
        ${CARD}
        flex
        min-h-[250px]
        flex-col

        ${
          editing
            ? 'ring-2 ring-[#6a5acd]/30'
            : ''
        }
      `}
    >
      <h4 className="mb-4 text-xs font-bold text-[#3d3b66]">
        {title}
      </h4>

      <ul className="flex-1 space-y-1">
        {items.map(
          (item) => (
            <li
              key={
                item.id
              }
            >
              <button
                type="button"
                disabled={
                  !editing
                }
                onClick={() =>
                  onToggleItem(
                    item.id
                  )
                }
                className={`
                  flex
                  w-full
                  items-center
                  justify-between
                  rounded-md
                  px-2
                  py-1.5
                  text-left
                  text-[11px]
                  text-[#3d3b66]

                  ${
                    editing
                      ? 'cursor-pointer hover:bg-[#ece9e3]'
                      : 'cursor-default'
                  }
                `}
              >
                <span className="flex items-center gap-2.5">
                  <MdCheckCircle
                    className={`
                      text-lg

                      ${
                        item.done
                          ? 'text-[#43bd55]'
                          : 'text-[#9699a5]'
                      }
                    `}
                  />

                  {
                    item.label
                  }
                </span>

                <span className="text-[10px] text-[#3d3b66]/70">
                  {item.done
                    ? 'Completed'
                    : 'Pending'}
                </span>
              </button>
            </li>
          )
        )}
      </ul>

      {canEdit && (
        <div className="mt-5 flex justify-end gap-2">
          {!editing ? (
            <button
              type="button"
              disabled={
                disabled
              }
              onClick={
                onStartEdit
              }
              className="
                flex
                h-8
                cursor-pointer
                items-center
                gap-2
                rounded-md
                bg-[#5b5a8a]
                px-4
                text-[11px]
                font-semibold
                text-white
                hover:bg-[#3d3b66]
                disabled:cursor-not-allowed
                disabled:opacity-40
              "
            >
              <MdEdit />

              {
                buttonLabel
              }
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={
                  saving
                }
                onClick={
                  onDone
                }
                className="
                  h-8
                  cursor-pointer
                  rounded-md
                  bg-[#5b5a8a]
                  px-5
                  text-[11px]
                  font-semibold
                  text-white
                  hover:bg-[#3d3b66]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                {saving
                  ? 'Saving...'
                  : 'Done'}
              </button>

              <button
                type="button"
                disabled={
                  saving
                }
                onClick={
                  onCancel
                }
                className="
                  h-8
                  cursor-pointer
                  rounded-md
                  border
                  border-[#5b5a8a]
                  bg-white
                  px-5
                  text-[11px]
                  font-semibold
                  text-[#5b5a8a]
                  hover:bg-[#ece9e3]
                  disabled:cursor-not-allowed
                  disabled:opacity-50
                "
              >
                Cancel
              </button>
            </>
          )}
        </div>
      )}
    </section>
  )
}



export default function ClientProfile({
  canEdit = false,
}) {
  const { id } =
    useParams()

  const [
    profile,
    setProfile,
  ] = useState(null)


  const [
    staffStageTasks,
    setStaffStageTasks,
  ] = useState(null)



  const [
    managerDraft,
    setManagerDraft,
  ] = useState(null)

  const [
    editingBox,
    setEditingBox,
  ] = useState(null)

  const [
    editBackup,
    setEditBackup,
  ] = useState(null)

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    error,
    setError,
  ] = useState('')

  const [
    saving,
    setSaving,
  ] = useState(false)

  useEffect(() => {
    let ignore = false

    getClientProfile(id)
      .then(
        (data) => {
          if (ignore) {
            return
          }

          if (!data) {
            setProfile(null)
            setStaffStageTasks(null)
            setManagerDraft(null)

            return
          }

          setProfile(
            data
          )



          setStaffStageTasks(
            JSON.parse(
              JSON.stringify(
                data.stageTasks ||
                  {}
              )
            )
          )


          setManagerDraft(
            JSON.parse(
              JSON.stringify(
                data.checklists ||
                  {}
              )
            )
          )

          setError('')
        }
      )
      .catch(
        (err) => {
          if (!ignore) {
            setError(
              err.message
            )
          }
        }
      )
      .finally(
        () => {
          if (!ignore) {
            setLoading(
              false
            )
          }
        }
      )

    return () => {
      ignore = true
    }
  }, [id])


  if (loading) {
    return (
      <p className="text-sm text-[#3d3b66]/70">
        Loading client profile...
      </p>
    )
  }

  if (
    error &&
    !profile
  ) {
    return (
      <p className="text-sm text-[#b00020]">
        {error}
      </p>
    )
  }

  if (
    !profile ||
    !staffStageTasks ||
    !managerDraft
  ) {
    return (
      <p className="text-sm text-[#3d3b66]">
        Client not found.
      </p>
    )
  }


  const staffWorkflow =
    buildStaffWorkflow(
      staffStageTasks
    )



  function toggleManagerItem(
    boxKey,
    itemId
  ) {

    setManagerDraft(
      (current) => ({
        ...current,

        [boxKey]:
          current[
            boxKey
          ].map(
            (item) =>
              item.id ===
              itemId
                ? {
                    ...item,

                    done:
                      !item.done,
                  }
                : item
          ),
      })
    )
  }

  function startManagerEdit(
    boxKey
  ) {
    setEditBackup(
      JSON.parse(
        JSON.stringify(
          managerDraft[
            boxKey
          ]
        )
      )
    )

    setEditingBox(
      boxKey
    )

    setError('')
  }

  function cancelManagerEdit(
    boxKey
  ) {
    if (editBackup) {
      setManagerDraft(
        (current) => ({
          ...current,

          [boxKey]:
            JSON.parse(
              JSON.stringify(
                editBackup
              )
            ),
        })
      )
    }

    setEditingBox(
      null
    )

    setEditBackup(
      null
    )

    setError('')
  }

  async function saveManagerChecklist() {
    try {
      setSaving(
        true
      )

      const updated =
        await saveClientProfile(
          id,
          managerDraft
        )

      if (
        updated?.checklists
      ) {
        const savedChecklists =
          JSON.parse(
            JSON.stringify(
              updated.checklists
            )
          )

        setManagerDraft(
          savedChecklists
        )

        setProfile(
          (current) => ({
            ...current,

            checklists:
              savedChecklists,
          })
        )
      }

      setEditingBox(
        null
      )

      setEditBackup(
        null
      )

      setError('')
    } catch (err) {
      setError(
        err.message
      )
    } finally {
      setSaving(
        false
      )
    }
  }



  const {
    photography,
    videography,
  } =
    profile.package || {}

  const packageNames = [
    photography?.name,
    videography?.name,
  ].filter(Boolean)

  const packageTitle = [
    ...new Set(
      packageNames
    ),
  ]
    .join(' / ')
    .toUpperCase()

  const bothServices =
    Boolean(
      photography &&
        videography
    )



  return (
    <div className="flex flex-col gap-5">


      <section
        className={`${CARD} flex gap-5`}
      >
        {profile.photo ? (
          <img
            src={
              profile.photo
            }
            alt={
              profile.clientName
            }
            className="h-40 w-36 shrink-0 rounded object-cover"
          />
        ) : (
          <div className="grid h-40 w-36 shrink-0 place-items-center rounded bg-[#b9b6c6] text-5xl font-bold text-[#3d3b66]">
            {profile.clientName?.charAt(
              0
            ) || '?'}
          </div>
        )}

        <div className="flex flex-1 flex-col">
          <div className="flex items-start justify-between">
            <h3 className="text-xl font-bold text-[#3d3b66]">
              {
                profile.clientName
              }
            </h3>

            <div className="flex gap-2">
              {canEdit && (
                <button
                  type="button"
                  className="flex h-7 cursor-pointer items-center gap-1.5 rounded border border-[#3d3b66] px-3 text-[11px] font-semibold text-[#3d3b66] hover:bg-[#ece9e3]"
                >
                  <MdEdit />

                  Edit Client
                </button>
              )}

              <button
                type="button"
                className="flex h-7 cursor-pointer items-center gap-1.5 rounded border border-[#3d3b66] px-3 text-[11px] font-semibold text-[#3d3b66] hover:bg-[#ece9e3]"
              >
                <MdVisibility />

                View Client
              </button>
            </div>
          </div>

          <div className="mt-3 flex divide-x divide-[#3d3b66]/30 border-b border-[#3d3b66]/30 pb-3">
            <InfoItem
              icon={
                <MdDescription />
              }
              label="Project ID"
              value={
                profile.projectId
              }
            />

            <InfoItem
              icon={
                <MdOutlineFavoriteBorder />
              }
              label="Event Type"
              value={
                profile.eventType
              }
            />

            <InfoItem
              icon={
                <MdCalendarMonth />
              }
              label="Event Date"
              value={formatEventDate(
                profile.eventDate
              )}
            />
          </div>

          <div className="mt-3 flex divide-x divide-[#3d3b66]/30">
            <InfoItem
              icon={
                <MdLocationOn />
              }
              label="Location"
              value={
                profile.location
              }
            />

            <InfoItem
              icon={
                <MdGroups />
              }
              label="Team"
              value={
                profile.team
              }
            />

            <InfoItem
              icon={
                <MdOutlineInventory2 />
              }
              label="Package"
              value={serviceLabel(
                profile.services
              )}
            />
          </div>

          <div className="mt-auto flex justify-end pt-3">
            <span className="rounded bg-[#d9d4f2] px-3 py-1 text-[11px] font-semibold text-[#3d3b66]">
              {
                profile.projectStatus
              }
            </span>
          </div>
        </div>
      </section>


      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_1.4fr]">


        <section
          className={
            CARD
          }
        >
          <h4 className="mb-4 flex items-center gap-3 text-sm font-bold text-[#3d3b66]">
            <MdPerson className="text-3xl" />

            Client Details
          </h4>

          <dl className="grid grid-cols-[110px_1fr] gap-y-4 text-xs text-[#3d3b66]">
            <dt>
              Phone Number
            </dt>

            <dd className="border-l border-[#3d3b66]/30 pl-5">
              {
                profile.phone
              }
            </dd>

            <dt>
              Email
            </dt>

            <dd className="border-l border-[#3d3b66]/30 pl-5">
              {
                profile.email
              }
            </dd>

            <dt>
              Address
            </dt>

            <dd className="border-l border-[#3d3b66]/30 pl-5">
              {
                profile.address
              }
            </dd>
          </dl>
        </section>

        <section
          className={
            CARD
          }
        >
          <h4 className="mb-3 flex items-center gap-3 text-sm font-bold text-[#3d3b66]">
            <MdInventory2 className="text-2xl" />

            Package Details

            {packageTitle
              ? ` - ${packageTitle}`
              : ''}
          </h4>

          <div
            className={`
              grid
              gap-4

              ${
                bothServices
                  ? 'grid-cols-2 divide-x divide-[#3d3b66]/30'
                  : 'grid-cols-1'
              }
            `}
          >
            {photography && (
              <div
                className={
                  bothServices
                    ? 'pr-4'
                    : ''
                }
              >
                <ListBlock
                  title="Photography services include"
                  items={
                    photography.services
                  }
                />

                <ListBlock
                  title="Package included"
                  items={
                    photography.included
                  }
                />
              </div>
            )}

            {videography && (
              <div
                className={
                  bothServices
                    ? 'pl-4'
                    : ''
                }
              >
                <ListBlock
                  title="Videography services include"
                  items={
                    videography.services
                  }
                />

                <ListBlock
                  title="Package included"
                  items={
                    videography.included
                  }
                />
              </div>
            )}
          </div>
        </section>
      </div>


      <section
        className={
          CARD
        }
      >
        <h4 className="mb-7 flex items-center gap-3 text-sm font-bold text-[#3d3b66]">
          <MdSettings className="text-xl" />

          Post Wedding Workflow Status
        </h4>

        <div className="overflow-x-auto pb-2">
          <div className="grid min-w-[1000px] grid-cols-9">
            {staffWorkflow.map(
              (
                stage,
                index
              ) => (
                <div
                  key={
                    stage.no
                  }
                  className="relative flex flex-col items-center text-center"
                >

                  {index <
                    staffWorkflow.length -
                      1 && (
                    <span
                      className={`
                        absolute
                        left-1/2
                        top-7
                        h-[3px]
                        w-full
                        transition-colors
                        duration-300

                        ${workflowLineColor(
                          stage.status
                        )}
                      `}
                    />
                  )}


                  <div className="relative z-10 grid h-14 w-14 place-items-center rounded-full border-[4px] border-[#3d3b66] bg-[#faf7f0]">
                    <span
                      className={`
                        h-10
                        w-10
                        rounded-full
                        border
                        transition-all
                        duration-300

                        ${
                          CIRCLE_FILL[
                            stage.status
                          ]
                        }
                      `}
                    />
                  </div>


                  <p className="mt-4 min-h-[30px] px-1 text-[10px] font-bold text-[#7a7d96]">
                    {stage.no}.{' '}
                    {
                      stage.name
                    }
                  </p>


                  <span
                    className={`
                      mt-2
                      whitespace-nowrap
                      rounded-md
                      px-2
                      py-1
                      text-[9px]
                      font-semibold

                      ${
                        CHIP[
                          stage.status
                        ]
                      }
                    `}
                  >
                    {workflowStageLabel(
                      stage
                    )}
                  </span>
                </div>
              )
            )}
          </div>
        </div>

        <p className="mt-7 flex items-center justify-center gap-1.5 text-center text-[10px] text-[#3d3b66]/70">
          <MdInfoOutline />

          Each workflow stage becomes
          available only after the
          previous stage is completed.
          Status updates are based on
          Staff tasks only.
        </p>
      </section>


      {error && (
        <p className="text-right text-xs font-medium text-[#b00020]">
          {error}
        </p>
      )}


      <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {CHECKLIST_BOXES.map(
          (box) => {
            const anotherBoxEditing =
              Boolean(
                editingBox &&
                  editingBox !==
                    box.key
              )

            return (
              <ChecklistBox
                key={
                  box.key
                }
                title={
                  box.title
                }
                buttonLabel={
                  box.button
                }
                items={
                  managerDraft[
                    box.key
                  ] || []
                }
                editing={
                  editingBox ===
                  box.key
                }
                canEdit={
                  canEdit
                }
                saving={
                  saving
                }
                disabled={
                  anotherBoxEditing
                }
                onStartEdit={() =>
                  startManagerEdit(
                    box.key
                  )
                }
                onToggleItem={(
                  itemId
                ) =>
                  toggleManagerItem(
                    box.key,
                    itemId
                  )
                }
                onDone={
                  saveManagerChecklist
                }
                onCancel={() =>
                  cancelManagerEdit(
                    box.key
                  )
                }
              />
            )
          }
        )}
      </div>
    </div>
  )
}