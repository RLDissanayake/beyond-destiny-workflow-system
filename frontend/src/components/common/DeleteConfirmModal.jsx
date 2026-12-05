import { useState } from 'react'
import {
    MdDeleteOutline, MdClose,
} from 'react-icons/md'

export default function DeleteConfirmModal({
    title = 'Delete Item',
    itemName,
    onClose,
    onConfirm,
}) {
    const [deleting, setDeleting] = useState(false)
    const [error, setError] = useState('')

    const handleClose = () => {
        if (!deleting) onClose()
    }

    const handleDelete = async () => {
        if (deleting) return

        setDeleting(true)
        setError('')

        try {
            await onConfirm()
        } catch (err) {
            setError(err.message || 'Could not delete item.')
        } finally {
            setDeleting(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="delete-modal-title"
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-[450px] rounded-2xl bg-[#faf7f0] text-[#3B3A63] shadow-xl"
            >

                {/* Modal Header */}

                <div className="flex items-center justify-between border-b border-[#3B3A63]/40 px-6 py-4">

                    <div className="flex items-center gap-3">

                        <MdDeleteOutline className="text-xl text-red-600" />

                        <h2
                            id="delete-modal-title"
                            className="text-base font-medium"
                        >
                            {title}
                        </h2>

                    </div>

                    <button
                        type="button"
                        onClick={handleClose}
                        disabled={deleting}
                        aria-label="Close modal"
                        className="cursor-pointer text-xl hover:text-red-600 disabled:opacity-50"
                    >
                        <MdClose />
                    </button>

                </div>

                {/* Confirmation Message */}

                <div className="space-y-4 px-6 py-6">

                    <p className="text-sm">
                        Are you sure you want to delete
                        {' '}
                        <strong>{itemName}</strong>?
                    </p>

                    <p className="text-xs text-[#3B3A63]/70">
                        This action cannot be undone.
                    </p>

                    {/* Error Message */}

                    {error && (
                        <p
                            role="alert"
                            className="text-sm text-red-600"
                        >
                            {error}
                        </p>
                    )}

                    {/* Footer Buttons */}

                    <div className="flex justify-end gap-2 pt-4">

                        <button
                            type="button"
                            onClick={handleClose}
                            disabled={deleting}
                            className="cursor-pointer rounded-lg border border-[#3B3A63]/40 bg-white px-4 py-2 text-sm shadow-sm hover:bg-[#ece9e3] disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleDelete}
                            disabled={deleting}
                            className="flex cursor-pointer items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm text-white shadow-sm hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            <MdDeleteOutline className="text-lg" />

                            {deleting ? 'Deleting...' : 'Delete'}

                        </button>

                    </div>

                </div>

            </div>
        </div>
    )
}