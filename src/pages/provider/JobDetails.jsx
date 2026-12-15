import React, { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useGetServiceRequestByIdQuery, useStartServiceRequestMutation, useMarkServiceDoneMutation, useSubmitQuoteMutation, useDeclineServiceRequestMutation } from '../../redux/services/serviceApi'
import NegotiationPanel from '../../components/services/NegotiationPanel'
import IdentityBanner from '../../components/verification/IdentityBanner'
import useLiveUpdates from '../../hooks/useLiveUpdates'
import { useGetIdentityStatusQuery } from '../../redux/services/identityApi'
import { useGetMessagesQuery, useSendMessageMutation } from '../../redux/services/messageApi'
import { useSelector } from 'react-redux'
import CompletionProofModal from '../../components/jobs/CompletionProofModal'
import { toast } from 'react-hot-toast'
import { 
  FaMapMarkerAlt, 
  FaCalendar, 
  FaClock, 
  FaUser, 
  FaPhone, 
  FaEnvelope, 
  FaDollarSign, 
  FaComment, 
  FaPlay, 
  FaCheck, 
  FaTimes,
  FaInfoCircle
} from 'react-icons/fa'
import useCountry from '../../hooks/useCountry'

const ServiceProviderJobDetails = () => {
  const { format, country: userCountry, distanceUnitLabel } = useCountry()
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const { data: request, isLoading, refetch, error: loadError } = useGetServiceRequestByIdQuery(id, { pollingInterval: 30000 })
  const { data: messages, refetch: refetchMessages } = useGetMessagesQuery(id, { skip: !request?.isMine })
  const { data: identity } = useGetIdentityStatusQuery()
  const needsIdentity = identity?.required && !identity?.verified
  const [submitQuote, { isLoading: submittingQuote }] = useSubmitQuoteMutation()
  const [quoteForm, setQuoteForm] = useState({ amount: '', duration: '', message: '' })
  const [declineRequest, { isLoading: isDeclining }] = useDeclineServiceRequestMutation()
  const handleDeclineRequest = async () => {
    if (!window.confirm('Decline this request? It will leave your list and the customer can invite someone else.')) return
    try {
      await declineRequest(id).unwrap()
      toast.success('Request declined')
      navigate('/provider/available-jobs')
    } catch (error) {
      toast.error(error.data?.message || 'Could not decline the request')
    }
  }

  // Counter-offers, bookings and payments show up without reloading
  useLiveUpdates(['negotiation-update', 'quote-accepted', 'service-paid', 'job-paid'], (name, data) => {
    if (data?.serviceRequestId && String(data.serviceRequestId) !== String(id)) return
    if (name === 'negotiation-update' && data?.from === 'customer') toast(data.declined ? 'The customer declined your quote' : 'The customer sent a counter-offer', { icon: '🔄' })
    if (name === 'quote-accepted') toast.success('Booked! Wait for the customer to pay before starting.')
    refetch()
  }, { rooms: [{ type: 'booking', id }] })

  const handleSubmitQuote = async (e) => {
    e.preventDefault()
    const amount = parseFloat(quoteForm.amount)
    if (!Number.isFinite(amount) || amount <= 0) return toast.error('Enter a valid amount')
    try {
      await submitQuote({
        serviceRequestId: id,
        amount,
        message: quoteForm.message,
        estimatedDuration: parseFloat(quoteForm.duration) || 1,
        availabilityStart: new Date().toISOString(),
        availabilityEnd: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      }).unwrap()
      toast.success('Quote sent to the customer')
      setQuoteForm({ amount: '', duration: '', message: '' })
      refetch()
    } catch (error) {
      toast.error(error.data?.message || 'Failed to send quote')
    }
  }
  const [startService] = useStartServiceRequestMutation()
  const [markDone] = useMarkServiceDoneMutation()
  const [sendMessage] = useSendMessageMutation()
  const [newMessage, setNewMessage] = useState('')

  const handleStart = async () => {
    try {
      await startService(id).unwrap()
      toast.success('Service started successfully')
      refetch()
    } catch (error) {
      toast.error(error.data?.message || 'Failed to start service')
    }
  }

  // Finishing the job needs the customer's completion code (or a photo).
  // That completes it; the provider's share joins the next payout run.
  const [showProof, setShowProof] = useState(false)
  const handleComplete = () => setShowProof(true)
  const submitProof = async ({ code, proofPhotoUrl, proofNote }) => {
    const res = await markDone({ id, completionCode: code, proofPhotoUrl, proofNote }).unwrap()
    toast.success(res.message || 'Job complete')
    setShowProof(false)
    refetch()
  }

  const awaitingPayment = request?.paymentStatus === 'pending'
  const paymentNote = {
    pending: { text: "Waiting for the customer to pay. Don't start until they have.", cls: 'bg-yellow-50 text-yellow-800' },
    paid: { text: 'Customer has paid — you can start. When you finish, ask them for their 4-digit completion code.', cls: 'bg-green-50 text-green-800' },
    released: { text: 'Job complete — your earnings are paid in the next payout run. See Earnings.', cls: 'bg-green-50 text-green-800' },
    refunded: { text: 'This booking was cancelled and the customer refunded.', cls: 'bg-gray-50 text-text-light' },
    refund_pending: { text: 'This booking was cancelled; a refund is being processed.', cls: 'bg-gray-50 text-text-light' },
  }[request?.paymentStatus]

  const handleSendMessage = async (e) => {
    e.preventDefault()
    if (!newMessage.trim()) return

    try {
      await sendMessage({
        bookingId: id,
        content: newMessage,
        receiverId: request?.customerId?._id,
      }).unwrap()
      setNewMessage('')
      refetchMessages()
    } catch (error) {
      toast.error(error.data?.message || 'Failed to send message')
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="skeleton h-64 rounded-xl"></div>
        <div className="skeleton h-48 rounded-xl"></div>
      </div>
    )
  }

  if (!request) {
    return (
      <div className="text-center py-12">
        <p className="text-text-light">{loadError?.status === 403 ? 'This request is no longer available to you' : 'Job not found'}</p>
        <button onClick={() => navigate('/provider/accepted-jobs')} className="text-primary hover:underline mt-2">
          Back to jobs
        </button>
      </div>
    )
  }

  const isMine = request.isMine ?? String(request.selectedProviderId?._id || request.selectedProviderId || '') === String(user?._id || user?.id || '')
  const isOpenRequest = ['pending', 'quotes_received', 'negotiating'].includes(request.status)
  const lostToOther = !!request.selectedProviderId && !isMine
  const myQuote = request.myQuote

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700'
      case 'provider_selected': return 'bg-blue-100 text-blue-700'
      case 'in_progress': return 'bg-purple-100 text-purple-700'
      case 'awaiting_confirmation': return 'bg-indigo-100 text-indigo-700'
      default: return 'bg-gray-100 text-gray-700'
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-text">
            Job #{request.requestId}
          </h1>
          <p className="text-text-light">
            {request.category} - {request.serviceType}
          </p>
        </div>
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(request.status)}`}>
            {lostToOther ? 'booked by someone else' : request.status === 'awaiting_confirmation' ? 'waiting for customer' : request.status.replace(/_/g, ' ')}
          </span>
          {isMine && request.status === 'provider_selected' && (
            <button
              onClick={handleStart}
              disabled={awaitingPayment}
              title={awaitingPayment ? 'Waiting for the customer to pay' : undefined}
              className="btn-secondary text-sm py-2 flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FaPlay />
              <span>Start Service</span>
            </button>
          )}
          {isMine && request.status === 'in_progress' && (
            <button
              onClick={handleComplete}
              className="btn-primary text-sm py-2 flex items-center space-x-2"
            >
              <FaCheck />
              <span>Finish job</span>
            </button>
          )}
        </div>
      </div>

      {needsIdentity && (isOpenRequest || isMine) && <IdentityBanner status={identity} />}

      {isMine && paymentNote && (
        <div className={`p-4 rounded-lg text-sm ${paymentNote.cls}`} data-testid="provider-payment-note">
          {paymentNote.text}
        </div>
      )}

      {lostToOther && (
        <div className="p-4 rounded-lg text-sm bg-gray-50 text-text-light">The customer booked another provider for this request.</div>
      )}

      {/* Quote & negotiation (before the job is booked) */}
      {!isMine && !lostToOther && isOpenRequest && (
        <div className="card" data-testid="provider-quote-card">
          <h2 className="text-lg font-semibold text-text mb-3">Your quote</h2>
          {!myQuote ? (
            request.canQuote === false ? (
              <p className="text-sm text-text-light">{request.declinedByMe ? 'You declined this request.' : "You can't quote on this request."}</p>
            ) : (
              <form onSubmit={handleSubmitQuote} className="space-y-3" data-testid="provider-quote-form">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-text-light mb-1">Your price ({userCountry.currencySymbol}) *</label>
                    <input type="number" inputMode="decimal" step="0.01" min="0" required value={quoteForm.amount}
                      onChange={(e) => setQuoteForm((f) => ({ ...f, amount: e.target.value }))} className="input-field" data-testid="quote-amount" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-light mb-1">Estimated hours</label>
                    <input type="number" inputMode="decimal" step="0.5" min="0.5" value={quoteForm.duration}
                      onChange={(e) => setQuoteForm((f) => ({ ...f, duration: e.target.value }))} className="input-field" />
                  </div>
                </div>
                <textarea rows="2" value={quoteForm.message} onChange={(e) => setQuoteForm((f) => ({ ...f, message: e.target.value }))}
                  className="input-field resize-none" placeholder="Message to the customer (optional)" />
                {request.budget != null && <p className="text-xs text-text-lighter">Customer's budget: {format(request.budget)}</p>}
                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={submittingQuote || needsIdentity} className="btn-primary text-sm py-2 px-5 disabled:opacity-50" data-testid="quote-submit">
                    {submittingQuote ? 'Sending…' : 'Send quote'}
                  </button>
                  <button type="button" onClick={handleDeclineRequest} disabled={isDeclining} className="btn-outline text-sm py-2 px-5 disabled:opacity-50" data-testid="decline-request">
                    Decline request
                  </button>
                </div>
              </form>
            )
          ) : myQuote.status === 'rejected' ? (
            <p className="text-sm text-text-light">Your quote of {format(myQuote.amount)} was declined or withdrawn.</p>
          ) : (
            <NegotiationPanel
              role="provider"
              quote={{ ...myQuote, createdAt: undefined }}
              history={request.negotiationHistory}
              format={format}
              currencySymbol={userCountry.currencySymbol}
              onBooked={refetch}
              onChanged={refetch}
            />
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Service Info */}
          <div className="card">
            <h2 className="text-lg font-semibold text-text mb-4">Service Details</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-text-light">Service Type</span>
                <span className="font-medium text-text">{request.serviceType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-light">Category</span>
                <span className="font-medium text-text capitalize">{request.category}</span>
              </div>
              {request.description && (
                <div>
                  <span className="text-text-light">Description</span>
                  <p className="text-text mt-1">{request.description}</p>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-text-light">Agreed Price</span>
                <span className="text-xl font-bold text-primary">{request.finalPrice != null ? format(request.finalPrice) : 'Negotiating'}</span>
              </div>
              {request.providerAmount != null ? (
                <>
                  <div className="flex justify-between">
                    <span className="text-text-light">
                      Geobuy commission{request.platformFeePercentage != null ? ` (${request.platformFeePercentage}%)` : ''}
                    </span>
                    <span className="font-medium text-text-light">-{format(request.platformFee || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">You receive</span>
                    <span className="font-semibold text-green-700">{format(request.providerAmount)}</span>
                  </div>
                </>
              ) : (
                <div className="flex justify-between">
                  <span className="text-text-light">Customer’s budget</span>
                  <span className="font-medium text-text-light">{request.budget != null ? format(request.budget, request.currency) : 'Open to offers'}</span>
                </div>
              )}
            </div>
          </div>

          {/* Location Info */}
          <div className="card">
            <h2 className="text-lg font-semibold text-text mb-4">Location</h2>
            <div className="space-y-3">
              {request.location?.address && (
                <div>
                  <div className="flex items-start space-x-2">
                    <FaMapMarkerAlt className="text-primary mt-1" />
                    <div>
                      <p className="font-medium text-text">Service Location</p>
                      <p className="text-text-light">{request.location.address}</p>
                    </div>
                  </div>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-text-light">Preferred Date</span>
                <span className="font-medium">
                  {request.preferredDate ? new Date(request.preferredDate).toLocaleDateString() : 'Not specified'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-text-light">Preferred Time</span>
                <span className="font-medium">{request.preferredTime || 'Not specified'}</span>
              </div>
              {request.isUrgent && (
                <div className="flex items-center text-red-600">
                  <FaInfoCircle className="mr-2" />
                  <span>Urgent request</span>
                </div>
              )}
            </div>
          </div>

          {/* Messages with the customer (once you're booked) */}
          {request.isMine && (
          <div className="card" data-testid="job-messages">
            <h2 className="text-lg font-semibold text-text mb-4 flex items-center">
              <FaComment className="mr-2" />
              Messages
            </h2>
            <div className="space-y-3 max-h-64 overflow-y-auto mb-4">
              {messages?.length === 0 ? (
                <p className="text-text-light text-sm">No messages yet</p>
              ) : (
                messages?.map((msg) => (
                  <div
                    key={msg._id}
                    className={`p-3 rounded-lg ${String(msg.senderId?._id || msg.senderId) === String(user?._id || user?.id) ? 'bg-primary/10 ml-8' : 'bg-gray-50 mr-8'}`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-medium text-sm text-text">{msg.senderId?.fullName}</span>
                      <span className="text-xs text-text-lighter">
                        {new Date(msg.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-text-light text-sm mt-1">{msg.content}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleSendMessage} className="flex space-x-2">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="input-field flex-1"
              />
              <button type="submit" className="btn-primary py-2 px-4">
                Send
              </button>
            </form>
            <Link to={`/provider/messages?thread=${id}`} className="block text-sm text-primary hover:underline mt-3">Open in Messages</Link>
          </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Customer Info */}
          <div className="card">
            <h2 className="text-lg font-semibold text-text mb-4">Customer</h2>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <FaUser className="text-primary" />
                </div>
                <div>
                  <p className="font-semibold text-text">{request.customerId?.fullName}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 text-sm text-text-light">
                <FaPhone className="text-text-lighter" />
                <span>{request.customerId?.phoneNumber}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-text-light">
                <FaEnvelope className="text-text-lighter" />
                <span>{request.customerId?.email}</span>
              </div>
            </div>
          </div>

          {/* Payment Info */}
          <div className="card">
            <h2 className="text-lg font-semibold text-text mb-4">Payment</h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-text-light">Agreed price</span>
                <span className="font-bold text-primary">{request.finalPrice != null ? format(request.finalPrice) : myQuote ? format(myQuote.amount) : '—'}</span>
              </div>
              {request.providerAmount != null && (
                <>
                  <div className="flex justify-between">
                    <span className="text-text-light">Geobuy commission</span>
                    <span className="font-medium text-text-light">-{format(request.platformFee || 0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-light">Your earnings</span>
                    <span className="font-bold text-green-600">{format(request.providerAmount)}</span>
                  </div>
                </>
              )}
              {isMine && (
                <p className="text-xs text-text-lighter">
                  {request.paymentStatus === 'released' ? 'In your next payout run — see Earnings.' : 'Paid to your bank in the payout run after you finish the job.'}
                </p>
              )}
            </div>
          </div>

          {/* Timeline */}
          <div className="card">
            <h2 className="text-lg font-semibold text-text mb-4">Timeline</h2>
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                  <FaCheck className="text-green-600" />
                </div>
                <div>
                  <p className="font-medium text-text">Request Created</p>
                  <p className="text-sm text-text-light">
                    {new Date(request.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              {request.status === 'provider_selected' && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <FaUser className="text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium text-text">Provider Selected</p>
                    <p className="text-sm text-text-light">
                      You were selected for this job
                    </p>
                  </div>
                </div>
              )}
              {request.status === 'in_progress' && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <FaPlay className="text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-text">In Progress</p>
                    <p className="text-sm text-text-light">
                      Service is currently in progress
                    </p>
                  </div>
                </div>
              )}
              {request.completedAt && (
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <FaCheck className="text-primary" />
                  </div>
                  <div>
                    <p className="font-medium text-text">Completed</p>
                    <p className="text-sm text-text-light">
                      {new Date(request.completedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <CompletionProofModal
        open={showProof}
        kind="service"
        amountText={request?.providerAmount ? format(request.providerAmount, request.currency) : ''}
        onClose={() => setShowProof(false)}
        onSubmit={submitProof}
      />
    </div>
  )
}

export default ServiceProviderJobDetails