import React, { useEffect, useState } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { FaLock, FaCheckCircle, FaSpinner, FaCreditCard, FaHourglassHalf, FaUndo, FaListUl } from 'react-icons/fa'
import http from '../../services/http'
import useCountry from '../../hooks/useCountry'
import usePublicPricing from '../../hooks/usePublicPricing'
import { useCompleteServiceRequestMutation, useCancelServiceRequestMutation } from '../../redux/services/serviceApi'

/**
 * Customer-side booking & payment panel for a provider (service) request.
 *
 *   quotes in        -> "Compare quotes" link
 *   provider chosen  -> "Pay now" (Stripe in the UK, Paystack in Nigeria)
 *   paid             -> provider can start; the customer sees their 4-digit
 *                       completion code and gives it to the provider at the end
 *   provider finishes -> enters the code (or a photo): the job is completed
 *
 * Older bookings (no paymentStatus) were paid to the provider directly.
 */
const ServiceBookingPanel = ({ request, refetch }) => {
  const { format, country } = useCountry()
  const autoHours = usePublicPricing().features.autoCompleteHours ?? '…' // Admin → Settings
  const [searchParams, setSearchParams] = useSearchParams()
  const [busy, setBusy] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [completeRequest, { isLoading: completing }] = useCompleteServiceRequestMutation()
  const [cancelRequest, { isLoading: cancelling }] = useCancelServiceRequestMutation()

  const gatewayName = country.code === 'NG' ? 'Paystack' : 'Stripe'
  const status = request?.status
  const paymentStatus = request?.paymentStatus
  const inAppPayment = paymentStatus !== undefined && paymentStatus !== null
  const price = request?.finalPrice

  // Coming back from the payment page: confirm with the server
  useEffect(() => {
    const reference = searchParams.get('reference') || searchParams.get('trxref') || searchParams.get('session_id')
    if (searchParams.get('payment') === 'cancelled') {
      toast('Payment was cancelled — you can try again any time.')
      setSearchParams({}, { replace: true })
      return
    }
    if (!reference) return
    let cancelled = false
    ;(async () => {
      setBusy(true)
      try {
        const { data } = await http.get(`/payments/verify?reference=${encodeURIComponent(reference)}`)
        if (cancelled) return
        if (data.paid) toast.success('Payment successful! Your provider has been told they can start.')
        else toast.error('Payment not completed yet. If you were charged, it will update shortly.')
      } catch (error) {
        if (!cancelled) toast.error(error.response?.data?.message || 'Could not confirm payment')
      } finally {
        if (!cancelled) {
          setBusy(false)
          setSearchParams({}, { replace: true })
          refetch?.()
        }
      }
    })()
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Close the modal on Escape
  useEffect(() => {
    if (!showConfirmModal) return
    const onKey = (e) => {
      if (e.key === 'Escape') setShowConfirmModal(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [showConfirmModal])

  const handlePay = async () => {
    setBusy(true)
    try {
      const { data } = await http.post('/payments/service-request/checkout', { serviceRequestId: request._id })
      window.location.assign(data.url)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not start payment')
      setBusy(false)
    }
  }

  const handleConfirm = async () => {
    setShowConfirmModal(false)
    try {
      const res = await completeRequest(request._id).unwrap()
      toast.success('Thanks! Job completed.')
      refetch?.()
    } catch (error) {
      toast.error(error.data?.message || 'Could not complete this booking')
    }
  }

  const handleCancel = async () => {
    const reason = window.prompt(
      paymentStatus === 'paid' ? 'Cancel this booking? You will be refunded in full. Reason (optional):' : 'Cancel this request? Reason (optional):'
    )
    if (reason === null) return
    try {
      const res = await cancelRequest({ id: request._id, reason }).unwrap()
      toast.success(res.message || 'Cancelled')
      refetch?.()
    } catch (error) {
      toast.error(error.data?.message || 'Could not cancel')
    }
  }

  if (!request) return null

  const canCompare = ['pending', 'quotes_received', 'negotiating'].includes(status)
  const isClosed = ['completed', 'cancelled', 'expired'].includes(status)

  return (
    <div className="card mb-6 border border-primary/20" data-testid="service-booking-panel">
      <h2 className="text-lg font-semibold text-text mb-3">Booking & payment</h2>

      {canCompare && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-text-light text-sm">
            {status === 'pending'
              ? 'Providers near you are being invited to quote.'
              : status === 'negotiating'
              ? 'You are negotiating the price. Accept an offer, counter it or decline.'
              : 'You have quotes from providers. Accept one, or make a counter-offer.'}
          </p>
          <Link to={`/customer/quote-comparison/${request._id}`} className="btn-primary text-sm py-2 px-4 flex items-center gap-2 justify-center">
            <FaListUl /> <span>{status === 'negotiating' ? 'Review offers' : 'Compare quotes'}</span>
          </Link>
        </div>
      )}

      {!canCompare && price > 0 && (
        <div className="flex items-center justify-between mb-3">
          <span className="text-text-light">Agreed price</span>
          <span className="text-xl font-bold text-primary">{format(price)}</span>
        </div>
      )}

      {/* Needs payment */}
      {status === 'provider_selected' && paymentStatus === 'pending' && (
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
            <FaLock className="text-yellow-600 mt-1 flex-shrink-0" />
            <p className="text-sm text-yellow-800">
              Pay now to confirm your booking. When the job is finished, you give your provider a 4-digit code from this page. If the
              booking is cancelled before the job starts, you get a full refund.
            </p>
          </div>
          <button onClick={handlePay} disabled={busy} className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50">
            {busy ? <FaSpinner className="animate-spin" /> : <FaCreditCard />}
            <span>{busy ? 'Opening secure checkout…' : `Pay ${format(price)} with ${gatewayName}`}</span>
          </button>
        </div>
      )}

      {/* Paid, waiting for / during the job */}
      {paymentStatus === 'paid' && ['provider_selected', 'in_progress'].includes(status) && (
        <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
          <FaCheckCircle className="text-green-600 mt-1 flex-shrink-0" />
          <p className="text-sm text-green-800">
            Paid {format(price)}.{' '}
            {status === 'in_progress' ? 'Your provider is working on the job.' : 'Your provider has been told they can start.'}
          </p>
        </div>
      )}
      {paymentStatus === 'paid' && ['provider_selected', 'in_progress'].includes(status) && request.completionCode && (
        <div className="rounded-xl bg-primary/5 border border-primary/20 p-4 text-center" data-testid="completion-code-card">
          <p className="text-sm text-text-light">Your completion code</p>
          <p className="text-4xl font-bold tracking-[0.4em] text-primary my-1" data-testid="completion-code">{request.completionCode}</p>
          <p className="text-xs text-text-light">Give it to your provider only when the job is finished and you’re happy. Entering it completes the job.</p>
        </div>
      )}

      {/* Message the booked provider */}
      {request.selectedProviderId && ['provider_selected', 'in_progress', 'awaiting_confirmation', 'completed'].includes(status) && (
        <Link to={`/customer/messages?thread=${request._id}`} className="btn-outline w-full block text-center py-2" data-testid="message-provider">
          Message {request.selectedProviderId?.fullName ? request.selectedProviderId.fullName.split(' ')[0] : 'your provider'}
        </Link>
      )}

      {/* Provider says it's done */}
      {status === 'awaiting_confirmation' && (
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
            <FaHourglassHalf className="text-blue-600 mt-1 flex-shrink-0" />
            <p className="text-sm text-blue-800">
              Your provider has marked the job as done. Happy with it? Mark it as completed. If there’s a problem, contact support — if
              you don’t respond, it completes automatically after {autoHours} hours.
            </p>
          </div>
          <button onClick={() => setShowConfirmModal(true)} disabled={completing} className="btn-primary w-full disabled:opacity-50">
            {completing ? 'Saving…' : 'Mark as completed'}
          </button>
        </div>
      )}

      {/* Older bookings paid directly to the provider */}
      {!inAppPayment && ['provider_selected', 'in_progress'].includes(status) && (
        <button onClick={() => setShowConfirmModal(true)} disabled={completing} className="btn-primary w-full disabled:opacity-50">
          {completing ? 'Confirming…' : 'Mark job as completed'}
        </button>
      )}

      {status === 'completed' && (
        <p className="text-sm text-green-700 flex items-center gap-2">
          <FaCheckCircle /> Completed — thanks for using Geobuy.{' '}
          <Link to="/customer/chat-support" className="text-primary underline" data-testid="report-problem">Something not right? Report a problem</Link>
        </p>
      )}

      {['refunded', 'refund_pending'].includes(paymentStatus) && (
        <p className="text-sm text-text-light flex items-center gap-2 mt-2">
          <FaUndo /> {paymentStatus === 'refunded' ? 'Refunded to your original payment method.' : 'Refund in progress.'}
        </p>
      )}

      {!isClosed && ['pending', 'quotes_received', 'negotiating', 'provider_selected'].includes(status) && (
        <button onClick={handleCancel} disabled={cancelling} className="text-sm text-red-600 hover:underline mt-4">
          {cancelling ? 'Cancelling…' : paymentStatus === 'paid' ? 'Cancel booking and get a refund' : 'Cancel request'}
        </button>
      )}

      {/* Confirm-done modal */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => !completing && setShowConfirmModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-done-title"
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 id="confirm-done-title" className="text-lg font-semibold text-text mb-2">
              Mark the job as completed?
            </h3>
            <p className="text-sm text-text-light mb-6">
              This can't be undone. Please make sure you're happy with the work first.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                disabled={completing}
                className="flex-1 py-2 px-4 rounded-lg border border-gray-300 text-text font-medium hover:bg-gray-50 disabled:opacity-50"
              >
                Not yet
              </button>
              <button
                onClick={handleConfirm}
                disabled={completing}
                className="flex-1 py-2 px-4 rounded-lg bg-primary text-white font-medium hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {completing ? <FaSpinner className="animate-spin" /> : null}
                {completing ? 'Confirming…' : 'Yes, confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ServiceBookingPanel