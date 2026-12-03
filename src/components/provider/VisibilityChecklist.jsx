import React from 'react'
import { Link } from 'react-router-dom'
import { FaCheckCircle, FaRegCircle, FaSearch } from 'react-icons/fa'
import { useGetCurrentUserQuery } from '../../redux/services/authApi'

/** "Customers can't find you yet" — what a provider still has to do to appear in search. */
const VisibilityChecklist = () => {
  const { data } = useGetCurrentUserQuery(undefined, { refetchOnMountOrArgChange: true, refetchOnFocus: true })
  const v = data?.visibility
  if (!v || v.visible) return null
  return (
    <div className="card mb-6 border border-amber-200 bg-amber-50" data-testid="visibility-checklist">
      <h2 className="font-semibold text-text flex items-center gap-2 mb-1">
        <FaSearch className="text-amber-600" /> Customers can’t find you in search yet
      </h2>
      <p className="text-sm text-text-light mb-3">Finish these and you’ll show up when customers look for your services.</p>
      <ul className="space-y-2">
        {v.items.map((i) => (
          <li key={i.key} className="flex items-center gap-2 text-sm">
            {i.done ? <FaCheckCircle className="text-green-600 shrink-0" /> : <FaRegCircle className="text-amber-600 shrink-0" />}
            {i.done ? (
              <span className="text-text-light line-through">{i.label}</span>
            ) : (
              <Link to={i.to} className="text-primary font-medium underline" data-testid={`todo-${i.key}`}>{i.label}</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default VisibilityChecklist
