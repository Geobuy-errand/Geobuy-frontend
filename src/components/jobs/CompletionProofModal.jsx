import React, { useState } from 'react'
import { toast } from 'react-hot-toast'
import { FaCamera, FaKey, FaSpinner, FaTimes, FaCheckCircle } from 'react-icons/fa'
import http from '../../services/http'

/**
 * Runner / provider finishes a job: they enter the 4-digit code the customer
 * gives them at handover, or — if the customer isn't there — add a photo.
 * onSubmit receives { code, proofPhotoUrl, proofNote } and should throw (with
 * a server message) if the code is wrong.
 */
const CompletionProofModal = ({ open, kind = 'errand', amountText, onClose, onSubmit }) => {
  const [code, setCode] = useState('')
  const [usePhoto, setUsePhoto] = useState(false)
  const [photoUrl, setPhotoUrl] = useState('')
  const [note, setNote] = useState('')
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  if (!open) return null
  const isErrand = kind === 'errand'
  const codeName = isErrand ? 'delivery code' : 'completion code'

  const upload = async (file) => {
    if (!file) return
    setUploading(true)
    setError('')
    try {
      const form = new FormData()
      form.append('file', file)
      const { data } = await http.post('/upload/single', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      setPhotoUrl(data.fileUrl || data.url || '')
    } catch (e) {
      toast.error(e.response?.data?.message || 'Could not upload the photo')
    } finally {
      setUploading(false)
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!usePhoto && !/^\d{4}$/.test(code.trim())) return setError(`Enter the 4-digit ${codeName}`)
    if (usePhoto && !photoUrl) return setError('Add a photo first')
    setSubmitting(true)
    try {
      await onSubmit(usePhoto ? { proofPhotoUrl: photoUrl, proofNote: note } : { code: code.trim() })
      setCode('')
      setPhotoUrl('')
      setNote('')
      setUsePhoto(false)
    } catch (err) {
      setError(err?.data?.message || err?.message || 'Something went wrong')
      if (err?.data?.code === 'CODE_LOCKED') setUsePhoto(true)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50" data-testid="completion-modal">
      <form onSubmit={submit} className="bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-w-md w-full p-6 sm:mx-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-xl font-bold text-text">{isErrand ? 'Hand over the errand' : 'Finish the job'}</h3>
          <button type="button" onClick={onClose} className="text-text-lighter p-1" aria-label="Close"><FaTimes /></button>
        </div>

        {!usePhoto ? (
          <>
            <p className="text-sm text-text-light mb-4">
              Ask the customer for the 4-digit {codeName} shown in their Geobuy app. Entering it completes the {isErrand ? 'errand' : 'job'}
              {amountText ? ` and adds ${amountText} to your next payout` : ''}.
            </p>
            <label className="block text-sm font-medium text-text mb-1"><FaKey className="inline mr-1 text-primary" /> {isErrand ? 'Delivery code' : 'Completion code'}</label>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={4}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 4))}
              className="input-field text-center text-2xl tracking-[0.5em] font-bold"
              placeholder="••••"
              data-testid="proof-code"
              autoFocus
            />
            <button type="button" onClick={() => setUsePhoto(true)} className="text-sm text-primary mt-3 underline" data-testid="proof-use-photo">
              Customer not there? Add a photo instead
            </button>
          </>
        ) : (
          <>
            <p className="text-sm text-text-light mb-4">
              Take a clear photo showing the {isErrand ? 'delivery (e.g. at the door or with the person who received it)' : 'finished job'}. We may contact the
              customer to check.
            </p>
            <label className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl p-4 cursor-pointer hover:border-primary">
              {uploading ? <FaSpinner className="animate-spin text-primary" /> : photoUrl ? <FaCheckCircle className="text-green-600" /> : <FaCamera className="text-primary" />}
              <span className="text-sm">{uploading ? 'Uploading…' : photoUrl ? 'Photo added — tap to change' : 'Take or choose a photo'}</span>
              <input type="file" accept="image/*" capture="environment" className="hidden" data-testid="proof-photo" onChange={(e) => upload(e.target.files?.[0])} />
            </label>
            {photoUrl && <img src={photoUrl} alt="Proof" className="mt-3 rounded-lg max-h-40 mx-auto" />}
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={2}
              maxLength={300}
              className="input-field mt-3 resize-none text-sm"
              placeholder={isErrand ? 'Where did you leave it? (e.g. with the gate man)' : 'Anything the customer should know?'}
            />
            <button type="button" onClick={() => setUsePhoto(false)} className="text-sm text-primary mt-2 underline">Use the code instead</button>
          </>
        )}

        {error && <p className="text-sm text-red-600 mt-3" data-testid="proof-error">{error}</p>}

        <button type="submit" disabled={submitting || uploading} className="btn-primary w-full mt-5 disabled:opacity-50" data-testid="proof-submit">
          {submitting ? 'Checking…' : isErrand ? 'Complete delivery' : 'Complete job'}
        </button>
      </form>
    </div>
  )
}

export default CompletionProofModal
