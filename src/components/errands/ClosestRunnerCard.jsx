import React from 'react'
import { FaRunning, FaStar, FaMapMarkerAlt, FaExclamationTriangle } from 'react-icons/fa'

/**
 * The closest errand runner to the pickup, from the price quote.
 * There is always someone to show if any runner exists in the country —
 * when the nearest is far away, we say so instead of showing nothing.
 */
export default function ClosestRunnerCard({ data }) {
  if (!data) return null
  const { closest, runners = [], message } = data

  if (!closest) {
    return (
      <div className="card border border-amber-200 bg-amber-50" data-testid="closest-runner">
        <p className="text-sm text-amber-900 flex items-start gap-2">
          <FaExclamationTriangle className="mt-0.5 flex-shrink-0" /> {message}
        </p>
      </div>
    )
  }

  const tone = closest.offline || closest.far ? 'border-amber-200 bg-amber-50' : 'border-green-200 bg-green-50'
  const others = runners.slice(1)

  return (
    <div className={`card border ${tone}`} data-testid="closest-runner">
      <div className="flex items-start gap-3">
        <span className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${closest.far || closest.offline ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
          <FaRunning />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-text flex flex-wrap items-center gap-x-2">
            Closest runner: {closest.name}
            {closest.rating ? (
              <span className="text-sm font-normal text-text-light flex items-center gap-1">
                <FaStar className="text-yellow-500" /> {Number(closest.rating).toFixed(1)}
              </span>
            ) : (
              <span className="text-xs font-normal text-text-lighter">New runner</span>
            )}
          </p>
          <p className="text-sm text-text-light mt-0.5" data-testid="closest-runner-message">{message}</p>
          {others.length > 0 && (
            <p className="text-xs text-text-lighter mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
              <FaMapMarkerAlt />
              {others.map((r) => (
                <span key={r.id}>
                  {r.name}
                  {r.distanceText ? ` · ${r.distanceText}` : r.town ? ` · ${r.town}` : ''}
                </span>
              ))}
            </p>
          )}
          <p className="text-xs text-text-lighter mt-2">When you pay, the closest runners are alerted first. Whoever accepts first takes the errand.</p>
        </div>
      </div>
    </div>
  )
}
