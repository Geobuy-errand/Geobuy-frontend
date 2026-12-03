import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-hot-toast'
import { FaTrashAlt } from 'react-icons/fa'
import { useLazyGetAccountDeletionCheckQuery, useDeleteMyAccountMutation } from '../../redux/services/authApi'
import { baseApi } from '../../redux/services/api'
import { logout } from '../../redux/slices/authSlice'
import { clearAuthToken } from '../../services/authToken'

const linkFor = (role, b) => {
  if (b.kind === 'wallet' || b.kind === 'withdrawal') {
    return role === 'provider' ? '/provider/withdrawals' : role === 'errand_runner' ? '/errand-runner/withdrawals' : null
  }
  if (b.kind === 'errand') return role === 'errand_runner' ? `/errand-runner/job/${b.id}` : `/customer/errand/${b.id}`
  if (b.kind === 'service') return role === 'provider' ? `/provider/job/${b.id}` : `/customer/service-request/${b.id}`
  return null
}

/** Settings → Delete account. Deletes the account and everything that belongs to it. */
const DeleteAccountCard = () => {
  const { user } = useSelector((s) => s.auth)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [password, setPassword] = useState('')
  const [confirmText, setConfirmText] = useState('')
  const [blockers, setBlockers] = useState([])
  const [runCheck, { isFetching: checking }] = useLazyGetAccountDeletionCheckQuery()
  const [deleteAccount, { isLoading: deleting }] = useDeleteMyAccountMutation()

  const start = async () => {
    setOpen(true)
    try {
      const res = await runCheck().unwrap()
      setBlockers(res.blockers || [])
    } catch {
      setBlockers([])
    }
  }

  const submit = async (e) => {
    e.preventDefault()
    try {
      await deleteAccount(password).unwrap()
      clearAuthToken()
      dispatch(logout())
      dispatch(baseApi.util.resetApiState())
      toast.success('Your account and data have been deleted')
      navigate('/')
    } catch (err) {
      if (err?.data?.blockers) setBlockers(err.data.blockers)
      toast.error(err?.data?.message || 'Could not delete your account')
    }
  }

  return (
    <div className="card max-w-2xl border border-red-200 bg-red-50" data-testid="delete-account-card">
      <h2 className="text-lg font-semibold text-red-700 mb-2 flex items-center"><FaTrashAlt className="mr-2" /> Delete account</h2>
      <p className="text-sm text-red-700/80 mb-4">
        This permanently deletes your account and everything in it — your profile, errands, bookings, messages,
        reviews and notifications. It can’t be undone. (We keep payment records without your name, because the law
        requires it.)
      </p>

      {!open ? (
        <button type="button" onClick={start} data-testid="delete-account" className="bg-red-600 text-white px-6 py-2 rounded-xl hover:bg-red-700 transition-colors text-sm">
          Delete my account
        </button>
      ) : checking ? (
        <div className="skeleton h-16 rounded-xl" />
      ) : blockers.length ? (
        <div data-testid="delete-blockers">
          <p className="text-sm font-medium text-red-800 mb-2">You can’t delete your account just yet:</p>
          <ul className="space-y-2 mb-4">
            {blockers.map((b, i) => {
              const to = linkFor(user?.role, b)
              return (
                <li key={i} className="text-sm bg-white rounded-lg px-3 py-2 border border-red-100">
                  {b.message} {to && <Link to={to} className="text-primary underline ml-1">Open</Link>}
                </li>
              )
            })}
          </ul>
          <button type="button" className="btn-outline text-sm" onClick={() => setOpen(false)}>OK</button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1">Your password</label>
            <input type="password" className="input-field" data-testid="delete-password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
          </div>
          <div>
            <label className="block text-sm font-medium text-red-800 mb-1">Type DELETE to confirm</label>
            <input className="input-field" data-testid="delete-confirm-text" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-outline text-sm" onClick={() => { setOpen(false); setPassword(''); setConfirmText('') }}>Cancel</button>
            <button
              type="submit"
              data-testid="delete-account-confirm"
              disabled={deleting || !password || confirmText.trim().toUpperCase() !== 'DELETE'}
              className="bg-red-600 text-white px-6 py-2 rounded-xl hover:bg-red-700 transition-colors text-sm disabled:opacity-50"
            >
              {deleting ? 'Deleting…' : 'Permanently delete'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}

export default DeleteAccountCard
