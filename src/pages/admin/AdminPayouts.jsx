
import React, { useMemo, useState } from 'react'
import { toast } from 'react-hot-toast'
import { FaMoneyBillWave, FaPaperPlane, FaCheck, FaTimes, FaSpinner } from 'react-icons/fa'
import { useGetAdminPayoutsQuery, useProcessPayoutMutation } from '../../redux/services/payoutApi'
import { formatMoney } from '../../utils/money'

const STATUS = {
  scheduled: ['Next payout run', 'bg-primary/10 text-primary'],
  pending: ['To send', 'bg-yellow-100 text-yellow-800'],
  needs_bank_details: ['Waiting for bank details', 'bg-amber-100 text-amber-800'],
  failed: ['Failed — retry', 'bg-red-100 text-red-700'],
  processing: ['Sending', 'bg-blue-100 text-blue-700'],
  completed: ['Paid', 'bg-green-100 text-green-700'],
  rejected: ['Cancelled', 'bg-gray-100 text-gray-600'],
}

const jobLabel = (p) =>
  p.errandId?.errandId
    ? `Errand #${p.errandId.errandId}`
    : p.serviceRequestId?.serviceType
    ? `${p.serviceRequestId.serviceType}${p.serviceRequestId.requestId ? ` #${p.serviceRequestId.requestId}` : ''}`
    : p.source === 'earlier_balance'
    ? 'Earlier balance'
    : p.description || 'Payout'

/**
 * Admin → Payouts. Runners and providers are paid after each completed job.
 *  - Nigeria: sent automatically with Paystack. "Send now" retries a failed one
 *    (or sends it when automatic payouts are switched off in Settings).
 *  - UK: pay by bank transfer yourself, then "Mark paid".
 */
const AdminPayouts = () => {
  const [status, setStatus] = useState('owed')
  const [country, setCountry] = useState('')
  const { data: payouts = [], isLoading, refetch } = useGetAdminPayoutsQuery({ status, country })
  const [process] = useProcessPayoutMutation()
  const [busyId, setBusyId] = useState(null)

  const totals = useMemo(() => {
    const t = {}
    payouts.forEach((p) => {
      t[p.currency || 'GBP'] = (t[p.currency || 'GBP'] || 0) + (p.amount || 0)
    })
    return t
  }, [payouts])

  const run = async (p, action) => {
    const who = p.userId?.fullName || 'this worker'
    const amount = formatMoney(p.amount, p.currency)
    let note
    if (action === 'mark_paid' && !window.confirm(`Mark ${amount} to ${who} as paid? Only do this after you've sent the bank transfer.`)) return
    if (action === 'send' && !window.confirm(`Send ${amount} to ${who} with Paystack now?`)) return
    if (action === 'cancel') {
      note = window.prompt(`Cancel the ${amount} payout to ${who}? It will no longer be owed. Reason:`, 'Job refunded to the customer')
      if (note === null) return
    }
    setBusyId(p._id)
    try {
      const res = await process({ id: p._id, action, note }).unwrap()
      toast.success(res.message || 'Done')
    } catch (e) {
      toast.error(e.data?.message || 'Could not update the payout')
    } finally {
      setBusyId(null)
      refetch()
    }
  }

  return (
    <div data-testid="admin-payouts">
      <h1 className="text-2xl md:text-3xl font-bold text-text mb-2 flex items-center gap-2">
        <FaMoneyBillWave className="text-primary" /> Payouts
      </h1>
      <p className="text-sm text-text-light mb-6">
        Completed jobs are paid on a fixed payout cycle (Settings → payout cycle, every 48 hours by default). At each run, Nigerian payouts
        go out automatically through Paystack; UK payouts appear under “Owed” — send the bank transfer, then mark it paid.
      </p>

      <div className="card mb-4 flex flex-wrap gap-3 items-end">
        <label className="text-sm">
          <span className="block text-text-light mb-1">Show</span>
          <select className="input-field" value={status} onChange={(e) => setStatus(e.target.value)} data-testid="payout-filter">
            <option value="owed">Owed (to send)</option>
            <option value="scheduled">Next payout run</option>
            <option value="processing">Sending</option>
            <option value="completed">Paid</option>
            <option value="rejected">Cancelled</option>
            <option value="">All</option>
          </select>
        </label>
        <label className="text-sm">
          <span className="block text-text-light mb-1">Country</span>
          <select className="input-field" value={country} onChange={(e) => setCountry(e.target.value)}>
            <option value="">Both</option>
            <option value="GB">UK</option>
            <option value="NG">Nigeria</option>
          </select>
        </label>
        <p className="text-sm text-text-light ml-auto">
          {Object.entries(totals).map(([cur, n]) => (
            <span key={cur} className="ml-3 font-semibold text-text">{formatMoney(n, cur)}</span>
          ))}
        </p>
      </div>

      <div className="card overflow-x-auto">
        {isLoading ? (
          <div className="skeleton h-40 rounded-xl" />
        ) : !payouts.length ? (
          <p className="text-text-light text-sm py-8 text-center">Nothing here</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-text-light border-b">
                <th className="py-2 pr-3">Worker</th>
                <th className="py-2 pr-3">For</th>
                <th className="py-2 pr-3">Amount</th>
                <th className="py-2 pr-3">Bank</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map((p) => {
                const [label, cls] = STATUS[p.status] || STATUS.pending
                const open = ['scheduled', 'pending', 'needs_bank_details', 'failed'].includes(p.status)
                const isNG = p.country === 'NG'
                const b = p.bankDetails || {}
                return (
                  <tr key={p._id} className="border-b last:border-0 align-top" data-testid="admin-payout">
                    <td className="py-3 pr-3">
                      <p className="font-medium text-text">{p.userId?.fullName || 'Deleted account'}</p>
                      <p className="text-xs text-text-lighter">{p.userId?.email} · {isNG ? 'Nigeria' : 'UK'}</p>
                    </td>
                    <td className="py-3 pr-3">
                      {jobLabel(p)}
                      <p className="text-xs text-text-lighter">{new Date(p.createdAt).toLocaleDateString()}</p>
                    </td>
                    <td className="py-3 pr-3 font-semibold">{formatMoney(p.amount, p.currency)}</td>
                    <td className="py-3 pr-3 text-xs text-text-light">
                      {b.accountNumber ? (
                        <>
                          {b.accountName && <p className="text-text">{b.accountName}</p>}
                          <p>{b.bankName || ''} {b.sortCode ? `· ${b.sortCode}` : ''} · {b.accountNumber}</p>
                        </>
                      ) : (
                        'No bank details yet'
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs ${cls}`}>{label}</span>
                      {p.status === 'scheduled' && p.payoutDueAt && <p className="text-xs text-text-lighter mt-1">{new Date(p.payoutDueAt).toLocaleString()}</p>}
                      {p.failureReason && <p className="text-xs text-red-600 mt-1 max-w-[220px]">{p.failureReason}</p>}
                    </td>
                    <td className="py-3">
                      {busyId === p._id ? (
                        <FaSpinner className="animate-spin text-primary" />
                      ) : open ? (
                        <div className="flex flex-wrap gap-2">
                          {isNG && p.status !== 'needs_bank_details' && (
                            <button type="button" onClick={() => run(p, 'send')} className="btn-primary text-xs py-1 px-2 inline-flex items-center gap-1" data-testid="payout-send">
                              <FaPaperPlane /> Send now
                            </button>
                          )}
                          <button type="button" onClick={() => run(p, 'mark_paid')} className="btn-outline text-xs py-1 px-2 inline-flex items-center gap-1" data-testid="payout-mark-paid">
                            <FaCheck /> Mark paid
                          </button>
                          <button type="button" onClick={() => run(p, 'cancel')} className="text-xs text-red-600 inline-flex items-center gap-1" data-testid="payout-cancel">
                            <FaTimes /> Cancel
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-text-lighter">—</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default AdminPayouts
