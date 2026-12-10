/** Where tapping a notification should take the user (null = nowhere specific). */
export default function notificationLink(n, role) {
  const d = n?.data || {}
  const id = (v) => (v && typeof v === 'object' ? v._id || v.id : v)
  const sr = id(d.serviceRequestId)
  const errand = id(d.errandId) || (/errand/i.test(n?.type || '') ? id(d.bookingId) : null)
  const thread = sr || errand || id(d.bookingId)

  if (n?.type === 'new_message' && thread) {
    const base = role === 'provider' ? '/provider' : role === 'errand_runner' ? '/errand-runner' : '/customer'
    return `${base}/messages?thread=${thread}`
  }
  if (/payout|withdrawal/i.test(n?.type || '')) {
    if (role === 'provider') return '/provider/earnings'
    if (role === 'errand_runner') return '/errand-runner/earnings'
    if (role === 'admin') return '/admin/payouts'
  }
  if (sr) return role === 'provider' ? `/provider/job/${sr}` : `/customer/service-request/${sr}`
  if (errand) return role === 'errand_runner' ? `/errand-runner/job/${errand}` : `/customer/errand/${errand}`
  return null
}
