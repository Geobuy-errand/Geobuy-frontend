import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { toast } from 'react-hot-toast'
import { FaCheck, FaClock, FaTimes, FaUniversity, FaCheckCircle, FaSpinner, FaRedo, FaExclamationTriangle, FaHourglassHalf } from 'react-icons/fa'
import { useGetEarningsQuery, useGetMyPayoutsQuery, useRetryPayoutMutation } from '../../redux/services/payoutApi'
import { updateUser } from '../../redux/slices/authSlice'
import { useGetCurrentUserQuery } from '../../redux/services/authApi'
import useCountry from '../../hooks/useCountry'
import useLiveUpdates from '../../hooks/useLiveUpdates'
import http from '../../services/http'
import BankDetailsFields from '../forms/BankDetailsFields'

/** Saved payout account + edit form (UK sort code / Nigeria NUBAN verified with Paystack). */
const BankAccountCard = ({ onSaved }) => {
  const dispatch = useDispatch()
  const { user } = useSelector((s) => s.auth)
  // The login response doesn't include bank details, so read them fresh
  const { data: me, refetch: refetchMe } = useGetCurrentUserQuery()
  const { code, isNigeria } = useCountry()
  const saved = me?.user?.bankDetails || user?.bankDetails || {}
  const hasSaved = Boolean(saved.accountNumber)
  const [editing, setEditing] = useState(!hasSaved)
  const [bank, setBank] = useState({ bankName: '', bankCode: '', sortCode: '', accountNumber: '' })
  const [resolvedName, setResolvedName] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => setEditing(!hasSaved), [hasSaved])

  const onChange = (e) => {
    const key = e.target.name.split('.')[1]
    setBank((b) => ({ ...b, [key]: e.target.value }))
    setResolvedName('')
  }

  // Nigeria: look up the account name as soon as we have bank + 10 digits
  useEffect(() => {
    if (!isNigeria || !bank.bankCode || !/^\d{10}$/.test(bank.accountNumber)) return undefined
    let cancelled = false
    setBusy(true)
    http
      .post('/payouts/bank-account/resolve', { accountNumber: bank.accountNumber, bankCode: bank.bankCode })
      .then((r) => !cancelled && setResolvedName(r.data.accountName))
      .catch((err) => !cancelled && toast.error(err.response?.data?.message || 'Could not verify account'))
      .finally(() => !cancelled && setBusy(false))
    return () => {
      cancelled = true
    }
  }, [isNigeria, bank.bankCode, bank.accountNumber])

  const save = async (e) => {
    e.preventDefault()
    setBusy(true)
    try {
      const { data } = await http.put('/payouts/bank-account', { ...bank, accountName: resolvedName || undefined })
      dispatch(updateUser({ bankDetails: data.bankDetails }))
      refetchMe()
      onSaved?.()
      toast.success(data.message || 'Bank account saved')
      setEditing(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save bank account')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="card" id="bank" data-testid="bank-account-card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold text-text flex items-center gap-2">
          <FaUniversity className="text-primary" /> Payout account
        </h2>
        {hasSaved && !editing && (
          <button type="button" onClick={() => setEditing(true)} className="text-sm text-primary hover:underline">
            Change
          </button>
        )}
      </div>

      {!editing ? (
        <div className="text-sm text-text-light">
          <p className="font-medium text-text">{saved.accountName || saved.bankName}</p>
          <p>
            {saved.bankName} • ****{String(saved.accountNumber).slice(-4)}
            {!isNigeria && saved.sortCode ? ` • ${saved.sortCode}` : ''}
          </p>
          {isNigeria &&
            (saved.isVerified ? (
              <p className="text-green-600 text-xs mt-1 flex items-center gap-1">
                <FaCheckCircle /> Verified with your bank
              </p>
            ) : (
              <p className="text-amber-600 text-xs mt-1">Not verified yet — re-save to verify</p>
            ))}
        </div>
      ) : (
        <form onSubmit={save} className="space-y-3">
          <BankDetailsFields
            country={code}
            bankDetails={bank}
            onChange={onChange}
            setBankDetails={(b) => {
              setBank((prev) => ({ ...prev, ...b }))
              setResolvedName('')
            }}
          />
          {isNigeria && (
            <p className="text-sm">
              {busy && !resolvedName ? (
                <span className="text-text-lighter flex items-center gap-2">
                  <FaSpinner className="animate-spin" /> Checking account name...
                </span>
              ) : resolvedName ? (
                <span className="text-green-700 flex items-center gap-2">
                  <FaCheckCircle /> {resolvedName}
                </span>
              ) : null}
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" disabled={busy || (isNigeria && !resolvedName)} className="btn-primary text-sm py-2 px-4 disabled:opacity-50">
              Save account
            </button>
            {hasSaved && (
              <button type="button" onClick={() => setEditing(false)} className="btn-outline text-sm py-2 px-4">
                Cancel
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  )
}

const STATUS = {
  scheduled: { label: 'Next payout run', cls: 'text-primary bg-primary/10', icon: <FaHourglassHalf /> },
  completed: { label: 'Sent to your bank', cls: 'text-green-700 bg-green-100', icon: <FaCheck /> },
  processing: { label: 'On its way', cls: 'text-blue-700 bg-blue-100', icon: <FaClock /> },
  pending: { label: 'On its way', cls: 'text-blue-700 bg-blue-100', icon: <FaClock /> },
  needs_bank_details: { label: 'Add your bank details', cls: 'text-amber-800 bg-amber-100', icon: <FaExclamationTriangle /> },
  failed: { label: 'Not sent yet', cls: 'text-red-700 bg-red-100', icon: <FaExclamationTriangle /> },
  rejected: { label: 'Cancelled', cls: 'text-gray-600 bg-gray-100', icon: <FaTimes /> },
}

const jobLabel = (p) => {
  if (p.errandId?.errandId) return `Errand #${p.errandId.errandId}`
  if (p.serviceRequestId?.serviceType) return `${p.serviceRequestId.serviceType}${p.serviceRequestId.requestId ? ` #${p.serviceRequestId.requestId}` : ''}`
  if (p.source === 'earlier_balance') return 'Earlier earnings'
  if (p.source === 'withdrawal') return 'Payout'
  return p.description?.replace(/^Earnings for /, '') || 'Payout'
}

/**
 * Earnings page shared by errand runners and service providers (UK and Nigeria).
 * Geobuy pays each completed job straight to the worker's bank — there is no balance to withdraw.
 */
const EarningsPage = () => {
  const { format, isNigeria } = useCountry()
  const { data: earnings, isLoading, refetch } = useGetEarningsQuery()
  const { data: payouts = [], isLoading: payoutsLoading, refetch: refetchPayouts } = useGetMyPayoutsQuery()
  const [retry, { isLoading: retrying }] = useRetryPayoutMutation()
  const [retryingId, setRetryingId] = useState(null)

  const refresh = () => {
    refetch()
    refetchPayouts()
  }
  useLiveUpdates(['job-paid', 'payout-updated'], refresh)

  const onRetry = async (p) => {
    setRetryingId(p._id)
    try {
      const res = await retry(p._id).unwrap()
      toast.success(res.message || 'Sending again')
    } catch (e) {
      toast.error(e.data?.message || 'Could not send it yet')
    } finally {
      setRetryingId(null)
      refresh()
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-40 rounded-2xl" />
        <div className="skeleton h-64 rounded-2xl" />
      </div>
    )
  }

  const cycle = earnings?.payoutCycleHours || 48
  const nextRun = earnings?.nextPayoutAt
    ? new Date(earnings.nextPayoutAt).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
    : null
  const howWePay = `Every job you complete (with the customer’s code or a photo) is paid in the next payout run. Payout runs happen every ${cycle} hours${
    isNigeria
      ? earnings?.automatic
        ? ' and go straight to your bank through Paystack — usually within minutes.'
        : ' and go straight to your bank.'
      : ' by bank transfer, usually arriving within 1–2 working days.'
  }`

  return (
    <div data-testid="earnings-page">
      <h1 className="text-2xl md:text-3xl font-bold text-text mb-2">Earnings</h1>
      <p className="text-sm text-text-light mb-6">{howWePay}</p>

      {nextRun && (
        <div className="card mb-4 flex items-center justify-between gap-3" data-testid="next-payout">
          <div>
            <p className="text-sm text-text-light">Next payout run</p>
            <p className="font-semibold text-text">{nextRun}</p>
          </div>
          <p className="text-xl font-bold text-primary" data-testid="scheduled-amount">{format(earnings?.scheduled || 0)}</p>
        </div>
      )}

      <div className="card bg-gradient-to-br from-primary to-primary-dark text-white mb-6" data-testid="earnings-summary">
        <p className="text-white/80 text-sm">Paid to your bank</p>
        <p className="text-3xl md:text-4xl font-bold mb-4" data-testid="paid-out">{format(earnings?.paidOut || 0)}</p>
        <div className="grid grid-cols-3 gap-2 sm:gap-4 pt-4 border-t border-white/20">
          <div className="min-w-0">
            <p className="text-white/80 text-xs sm:text-sm">On its way</p>
            <p className="text-sm sm:text-lg font-semibold break-words" data-testid="on-the-way">{format(earnings?.onTheWay || 0)}</p>
          </div>
          <div className="min-w-0">
            <p className="text-white/80 text-xs sm:text-sm flex items-center gap-1"><FaHourglassHalf className="text-[10px]" /> Jobs in progress</p>
            <p className="text-sm sm:text-lg font-semibold break-words" data-testid="upcoming">{format(earnings?.upcoming || 0)}</p>
          </div>
          <div className="min-w-0">
            <p className="text-white/80 text-xs sm:text-sm">Total earned</p>
            <p className="text-sm sm:text-lg font-semibold break-words">{format(earnings?.totalEarned || 0)}</p>
          </div>
        </div>
      </div>

      {earnings?.needsAction > 0 && (
        <div className="card mb-6 border border-amber-200 bg-amber-50 text-sm text-amber-900" data-testid="payout-needs-action">
          <p className="font-semibold flex items-center gap-2 mb-1"><FaExclamationTriangle /> We owe you {format(earnings.needsAction)}</p>
          <p>
            {earnings.hasBankDetails
              ? 'We couldn’t send it to your bank. Check your bank details below, then tap “Try again”.'
              : 'Add your bank account below and we’ll send it straight away.'}
          </p>
        </div>
      )}

      {earnings?.upcomingJobs > 0 && (
        <p className="text-sm text-text-light mb-6">
          {earnings.upcomingJobs} paid job{earnings.upcomingJobs > 1 ? 's' : ''} in progress: finish {earnings.upcomingJobs > 1 ? 'them' : 'it'} and {format(earnings.upcoming)} joins the next payout run.
        </p>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BankAccountCard onSaved={refresh} />

        <div className="card">
          <h2 className="text-lg font-semibold text-text mb-4">Payouts</h2>
          {payoutsLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => <div key={i} className="skeleton h-14 rounded-lg" />)}
            </div>
          ) : !payouts.length ? (
            <p className="text-text-light text-sm">No payouts yet. Finish a job and you’ll see it here.</p>
          ) : (
            <ul className="space-y-3" data-testid="payout-list">
              {payouts.map((p) => {
                const st = STATUS[p.status] || STATUS.pending
                const canRetry = ['failed', 'needs_bank_details'].includes(p.status)
                return (
                  <li key={p._id} className="p-3 bg-gray-50 rounded-lg" data-testid="payout">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-text truncate">{jobLabel(p)}</p>
                        <p className="text-xs text-text-lighter">
                          {p.status === 'scheduled' && p.payoutDueAt
                            ? `Pays ${new Date(p.payoutDueAt).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}`
                            : new Date(p.processedAt || p.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-semibold text-text">{format(p.amount)}</p>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs ${st.cls}`} data-testid="payout-status">
                          {st.icon} {st.label}
                        </span>
                      </div>
                    </div>
                    {p.status === 'failed' && p.failureReason && <p className="text-xs text-red-600 mt-2">{p.failureReason}</p>}
                    {canRetry && (
                      <button
                        type="button"
                        data-testid="payout-retry"
                        onClick={() => onRetry(p)}
                        disabled={retrying && retryingId === p._id}
                        className="mt-2 text-sm text-primary font-medium inline-flex items-center gap-1 disabled:opacity-50"
                      >
                        <FaRedo className={retrying && retryingId === p._id ? 'animate-spin' : ''} /> Try again
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export default EarningsPage
