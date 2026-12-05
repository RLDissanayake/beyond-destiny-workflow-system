import { useEffect, useState } from 'react'
import {
    MdAdd,MdEdit,MdDeleteOutline,
} from 'react-icons/md'

import {
    getStatuses,
    createStatus,
    updateStatus,
    updateStatusActive,
    deleteStatus,

} from '../../../services/statusService'

import AddStatusModal from '../../../components/manager/AddStatusModal'
import DeleteConfirmModal from '../../../components/common/DeleteConfirmModal'

const COLS =
    'grid-cols-[1.4fr_0.8fr_2fr_0.7fr_0.7fr]'

export default function Status() {

    const [rows, setRows] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    const [refreshKey, setRefreshKey] = useState(0)


    const [showAddModal, setShowAddModal] = useState(false)
    const [editingStatus, setEditingStatus] = useState(null)
    const [deletingStatus, setDeletingStatus] = useState(null)

    const [updatingId, setUpdatingId] = useState(null)

    useEffect(() => {
        let ignore = false

        getStatuses()
            .then((data) => {
                if (ignore) return

                setRows(data.statuses)
                setError('')
            })

            .catch((err) => {
                if (!ignore) {
                    setError(err.message)
                }
            })

            .finally(() => {
                if (!ignore) {
                    setLoading(false)
                }
            })

            return () => {
            ignore = true
        }

    }, [refreshKey])

    const handleToggleActive = async (status) => {

        if (updatingId !== null) return

        setUpdatingId(status.id)
        setError('')

        try {

            await updateStatusActive(
                status.id,
                !status.isActive
            )

            setRows((prev) =>
                prev.map((row) =>
                    row.id === status.id
                        ? {
                            ...row,
                            isActive: !status.isActive,
                        }
                        : row
                )
            )

        } catch (err) {

            setError(
                err.message ||
                'Could not update active status.'
            )
            
            } finally {

            setUpdatingId(null)

        }
    }

    const handleRetry = () => {
        setLoading(true)
        setError('')
        setRefreshKey((prev) => prev + 1)
    }

const handleAddStatus = async (data) => {
    await createStatus(data)

    setShowAddModal(false)
    setLoading(true)
    setError('')
    setRefreshKey((prev) => prev + 1)
}

const handleEditStatus = async (data) => {
    await updateStatus(editingStatus.id, data)

    setEditingStatus(null)
    setLoading(true)
    setError('')
    setRefreshKey((prev) => prev + 1)
}


const handleDeleteStatus = async () => {
    await deleteStatus(deletingStatus.id)

    setDeletingStatus(null)
    setLoading(true)
    setError('')
    setRefreshKey((prev) => prev + 1)
}

    return (
        <section className="p-5 text-[#3B3A63]">

            <div className="mb-8 flex items-center justify-between gap-4">

                <h2 className="text-xl font-semibold">
                    Status
                </h2>

                <button
                type="button"
                onClick={() => setShowAddModal(true)}
                disabled={loading || updatingId !== null}
                className="flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-md bg-[#3B3A63] px-5 text-xs font-semibold text-white hover:bg-[#2f2d52] disabled:opacity-50"
                >
                <MdAdd className="text-base" />
                Add New
                </button>

            </div>

            <div className="overflow-x-auto pb-4">

                <div className="min-w-[700px]">


                    <div className={`grid ${COLS} items-center rounded-lg border border-[#3B3A63]/40 bg-[#faf7f0] px-5 py-4 text-sm font-semibold shadow-md`}>

                        <span>Status Name</span>

                        <span className="text-center">
                            Color
                        </span>

                        <span className="pl-5">
                            Description
                        </span>

                        <span className="text-center">
                            Active
                        </span>

                        <span className="text-center">
                            Action
                        </span>

                    </div>

                    {loading && (
                        <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                            Loading statuses…
                        </p>
                    )}

                    {!loading && error && (

                        <div
                            role="alert"
                            className="mt-6 flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600"
                        >

                            <span>{error}</span>

                            <button
                                type="button"
                                onClick={handleRetry}
                                className="cursor-pointer text-xs font-semibold underline"
                            >
                                Retry
                            </button>

                        </div>

                    )}


                    {!loading &&
                        !error &&
                        rows.length === 0 && (

                            <p className="py-10 text-center text-sm text-[#3B3A63]/70">
                                No statuses found.
                            </p>

                        )}

                    {!loading && (

                        <div className="mt-10 space-y-8">

                            {rows.map((status) => (

                                <div
                                    key={status.id}
                                    className={`grid ${COLS} min-h-[58px] items-center rounded-lg border border-[#3B3A63]/40 bg-[#faf7f0] px-5 py-4 text-sm shadow-md transition hover:shadow-lg`}
                                >

                                    <span className="break-words pr-3">
                                        {status.name}
                                    </span>

                                    <div className="flex justify-center">

                                        <span
                                            className="h-7 w-7 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    status.color,
                                            }}
                                            title={status.color}
                                            aria-label={`Status color ${status.color}`}
                                        />

                                    </div>

                                    <span className="break-words pl-5 pr-3 text-xs text-[#3B3A63]/90">
                                        {status.description}
                                    </span>


                                    <div className="flex justify-center">

                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={status.isActive}
                                            aria-label={`${status.name} active status`}
                                            title={
                                                status.isActive
                                                    ? 'Deactivate status'
                                                    : 'Activate status'
                                            }
                                            onClick={() =>
                                                handleToggleActive(status)
                                            }
                                            disabled={
                                                updatingId !== null
                                            }
                                            className={`relative h-5 w-9 cursor-pointer rounded-full transition-colors disabled:cursor-not-allowed ${
                                                status.isActive
                                                    ? 'bg-[#35DF00]'
                                                    : 'bg-gray-400'
                                            } ${
                                                updatingId === status.id
                                                    ? 'opacity-50'
                                                    : ''
                                            }`}
                                        >

                                            <span
                                                className={`absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white transition-transform ${
                                                    status.isActive
                                                        ? 'translate-x-4'
                                                        : 'translate-x-0'
                                                }`}
                                            />

                                        </button>

                                    </div>

                                    <div className="flex items-center justify-center gap-4">


                                        <button
                                            type="button"
                                            onClick={() => setEditingStatus(status)}
                                            disabled={updatingId !== null}
                                            title="Edit status"
                                            aria-label={`Edit ${status.name}`}
                                            className="cursor-pointer text-base text-[#3B3A63] hover:text-[#6B4BB6] disabled:opacity-50"
                                        >
                                            <MdEdit />
                                        </button>


                                        <button
                                            type="button"
                                            onClick={() => setDeletingStatus(status)}
                                            disabled={ updatingId !== null}
                                            title="Delete status"
                                            aria-label={`Delete ${status.name}`}
                                            className="cursor-pointer text-base text-[#990000] hover:text-red-600 disabled:opacity-50"
                                        >
                                            <MdDeleteOutline />
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                    )}

                </div>

            </div>
            
            {showAddModal && (
                <AddStatusModal
                onClose={() => setShowAddModal(false)}
                onSave={handleAddStatus}
                />
            )}


            {editingStatus && (
                <AddStatusModal
                statusData={editingStatus}
                onClose={() => setEditingStatus(null)}
                onSave={handleEditStatus}
                />
            )}


            {deletingStatus && (
                <DeleteConfirmModal
                title="Delete Status"
                itemName={deletingStatus.name}
                onClose={() => setDeletingStatus(null)}
                onConfirm={handleDeleteStatus}
                />
            )}

        </section>
    )
}



