import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FaSearch, FaPlus, FaArrowRight } from 'react-icons/fa'
import { useGetErrandsQuery } from '../../redux/services/errandApi'
import useCountry from '../../hooks/useCountry'
import useLiveUpdates from '../../hooks/useLiveUpdates'
import {
  matchesErrandView,
  customerErrandAction,
  customerErrandPath,
  ERRAND_STAGES,
  errandStageIndex,
  errandStatusText,
  errandTitle,
} from '../../utils/jobStages'

// Quick filters shown as chips (the dashboard links here with ?view=…)
const CHIPS = [
  ['all', 'All'],
  ['ongoing', 'In progress'],
  ['needs_payment', 'Waiting for payment'],
  ['to_confirm', 'To confirm'],
  ['completed', 'Completed'],
  ['cancelled', 'Cancelled'],
]
const OTHER_VIEWS = { finding: 'Finding a runner', active: 'Runner on the job', open: 'All open' }

const label = (s) => (s ? String(s).replace(/_/g, ' ') : '')

function StageBar({ errand }) {
  const idx = errandStageIndex(errand)
  if (errand.status === 'cancelled') return <p className="text-xs text-red-600 mt-2">Cancelled</p>
  return (
    <div className="mt-3" aria-label={`Stage: ${errandStatusText(errand)}`}>
      <div className="flex gap-1" data-testid="errand-stage-bar">
        {ERRAND_STAGES.map((s, i) => (
          <span key={s.key} title={s.label} className={`h-1.5 flex-1 rounded-full ${i <= idx ? 'bg-primary' : 'bg-gray-200'}`} />
        ))}
      </div>
      <p className="text-xs text-text-light mt-1.5">{errandStatusText(errand)}</p>
    </div>
  )
}

const BookingHistory = () => {
  const { format } = useCountry()
  const [params, setParams] = useSearchParams()
  const view = params.get('view') || 'all'
  const setView = (v) => setParams(v === 'all' ? {} : { view: v }, { replace: true })
  const [searchTerm, setSearchTerm] = useState('')

  // Same data as the dashboard, kept fresh
  const { data, isLoading, isError, refetch } = useGetErrandsQuery(undefined, { pollingInterval: 30000, refetchOnFocus: true })
  useLiveUpdates(['errand-status-updated', 'errand-accepted', 'payment-succeeded'], () => refetch())

  const errands = Array.isArray(data) ? data : data?.errands || []
  const q = searchTerm.trim().toLowerCase()
  const matchesSearch = (e) =>
    !q ||
    [e.serviceType, e.errandId, e.taskDetails, e.pickup?.address, e.dropoff?.address]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(q))

  const shown = errands
    .filter((e) => matchesErrandView(e, view) && matchesSearch(e))
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
  const countFor = (v) => errands.filter((e) => matchesErrandView(e, v)).length
  const viewName = CHIPS.find(([k]) => k === view)?.[1] || OTHER_VIEWS[view] || label(view)

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 mb-6">
        <h1 className="text-2xl md:text-3xl font-bold text-text">My errands</h1>
        <Link to="/customer/create-errand" className="btn-primary text-sm py-2 flex items-center gap-2">
          <FaPlus /> New errand
        </Link>
      </div>

      {/* Filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-1 px-1" role="tablist">
        {CHIPS.map(([k, name]) => (
          <button
            key={k}
            role="tab"
            aria-selected={view === k}
            onClick={() => setView(k)}
            data-testid={`errand-chip-${k}`}
            className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap ${view === k ? 'bg-primary text-white' : 'bg-gray-100 text-text-light hover:bg-gray-200'}`}
          >
            {name} ({k === 'all' ? errands.length : countFor(k)})
          </button>
        ))}
      </div>

      <div className="relative mb-6">
        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-text-lighter" />
        <input
          type="text"
          placeholder="Search by errand number, address or task…"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input-field pl-10"
        />
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card"><div className="skeleton h-20 rounded-xl" /></div>
          ))}
        </div>
      ) : isError ? (
        <div className="text-center py-12">
          <p className="text-text-light">We couldn't load your errands.</p>
          <button onClick={refetch} className="text-primary hover:underline mt-2">Try again</button>
        </div>
      ) : shown.length === 0 ? (
        <div className="text-center py-12" data-testid="errands-empty">
          {errands.length === 0 ? (
            <>
              <p className="text-text-light">You haven't created any errands yet.</p>
              <Link to="/customer/create-errand" className="text-primary hover:underline mt-2 inline-block">Create your first errand</Link>
            </>
          ) : (
            <>
              <p className="text-text-light">No errands {q ? 'match your search' : `in “${viewName}”`}.</p>
              <button onClick={() => { setView('all'); setSearchTerm('') }} className="text-primary hover:underline mt-2">
                Show all {errands.length} errand{errands.length === 1 ? '' : 's'}
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-3" data-testid="errand-list">
          {shown.map((e) => {
            const action = customerErrandAction(e)
            return (
              <Link
                key={e._id}
                to={action?.to || customerErrandPath(e)}
                data-testid="errand-card"
                className="card block hover:shadow-large transition-shadow"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold text-text truncate">
                      {errandTitle(e)} <span className="text-text-lighter font-normal text-sm">#{e.errandId}</span>
                    </p>
                    <p className="text-sm text-text-light truncate">
                      {[e.pickup?.address, e.dropoff?.address].filter(Boolean).join(' → ')}
                    </p>
                    {e.preferredDate && (
                      <p className="text-xs text-text-lighter mt-0.5">
                        {new Date(e.preferredDate).toLocaleDateString()}{e.preferredTime ? ` at ${e.preferredTime}` : ''}
                        {e.providerId?.fullName ? ` · Runner: ${e.providerId.fullName}` : ''}
                      </p>
                    )}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-primary">{format(e.total ?? e.subtotal)}</p>
                    {action ? (
                      <span className={`inline-block mt-1 px-2.5 py-1 rounded-full text-xs font-medium ${action.tone === 'warning' ? 'bg-yellow-100 text-yellow-800' : 'bg-primary text-white'}`}>
                        {action.label}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 mt-1 text-xs text-primary">Track <FaArrowRight /></span>
                    )}
                  </div>
                </div>
                <StageBar errand={e} />
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default BookingHistory
