import React, { useState } from 'react'
import { useGetServiceCategoriesQuery } from '../../redux/services/serviceApi'

/** "deep_cleaning" → "Deep cleaning" */
export const prettyService = (s = '') => {
  const t = String(s).replace(/_/g, ' ').trim()
  return t.charAt(0).toUpperCase() + t.slice(1)
}

/**
 * Pick the services a provider offers: tap a category, then (optionally) the
 * specific services inside it. `value` is a list of category names and
 * specific services, e.g. ['cleaning', 'deep_cleaning'].
 */
const ServicePicker = ({ value = [], onChange }) => {
  const { data, isLoading } = useGetServiceCategoriesQuery()
  const categories = (Array.isArray(data) ? data : data?.categories || []).filter((c) => !c.type || c.type === 'provider')
  const has = (v) => value.some((x) => String(x).toLowerCase() === String(v).toLowerCase())
  const [open, setOpen] = useState(() => categories.find((c) => has(c.name))?.name || null)

  const toggleCategory = (cat) => {
    if (has(cat.name)) {
      // Removing a category removes its specific services too
      const subs = new Set((cat.subCategories || []).map((s) => s.toLowerCase()))
      onChange(value.filter((v) => v.toLowerCase() !== cat.name.toLowerCase() && !subs.has(String(v).toLowerCase())))
      if (open === cat.name) setOpen(null)
    } else {
      onChange([...value, cat.name])
      setOpen(cat.name)
    }
  }
  const toggleSub = (cat, sub) => {
    if (has(sub)) onChange(value.filter((v) => v.toLowerCase() !== sub.toLowerCase()))
    else onChange([...(has(cat.name) ? value : [...value, cat.name]), sub])
  }

  if (isLoading) return <div className="skeleton h-24 rounded-xl" />
  if (!categories.length) {
    return <p className="text-sm text-text-light">No service categories have been set up yet.</p>
  }

  const openCat = categories.find((c) => c.name === open)

  return (
    <div data-testid="service-picker">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {categories.map((cat) => {
          const on = has(cat.name)
          const count = (cat.subCategories || []).filter(has).length
          return (
            <button
              type="button"
              key={cat._id || cat.name}
              data-testid="service-category"
              data-name={cat.name}
              aria-pressed={on}
              onClick={() => (on && open !== cat.name ? setOpen(cat.name) : toggleCategory(cat))}
              className={`text-left rounded-xl border-2 px-3 py-2 transition-colors ${on ? 'border-primary bg-primary/5' : 'border-gray-200 hover:border-primary/40'}`}
            >
              <span className="mr-1">{cat.icon || '📋'}</span>
              <span className="text-sm font-medium">{cat.label || prettyService(cat.name)}</span>
              {on && <span className="block text-xs text-primary mt-0.5">{count ? `${count} selected` : 'All services'}</span>}
            </button>
          )
        })}
      </div>

      {openCat && has(openCat.name) && (openCat.subCategories || []).length > 0 && (
        <div className="mt-3 rounded-xl bg-gray-50 p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm font-medium text-text">{openCat.label || prettyService(openCat.name)}: what exactly do you do? <span className="text-text-lighter font-normal">(optional)</span></p>
            <button type="button" className="text-xs text-red-500" onClick={() => toggleCategory(openCat)}>Remove</button>
          </div>
          <div className="flex flex-wrap gap-2">
            {openCat.subCategories.map((sub) => (
              <button
                type="button"
                key={sub}
                data-testid="service-sub"
                aria-pressed={has(sub)}
                onClick={() => toggleSub(openCat, sub)}
                className={`text-xs rounded-full px-3 py-1.5 border ${has(sub) ? 'bg-primary text-white border-primary' : 'bg-white border-gray-200 text-text-light'}`}
              >
                {prettyService(sub)}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default ServicePicker
