import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useGetErrandsQuery, useUpdateErrandStatusMutation } from '../../redux/services/errandApi'
import { toast } from 'react-hot-toast'
import { 
  FaMapMarkerAlt, FaDollarSign, FaClock, FaPlay, FaCheck, FaTimes, 
  FaQrcode, FaRuler, FaArrowRight, FaHistory, FaFlagCheckered,
  FaCheckCircle
} from 'react-icons/fa'
import useCountry from '../../hooks/useCountry'
import useLiveUpdates from '../../hooks/useLiveUpdates'
import CompletionProofModal from '../../components/jobs/CompletionProofModal'

const ErrandAcceptedJobs = () => {
  const { format, country: userCountry, distanceUnitLabel } = useCountry()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const { data: errands, isLoading, refetch } = useGetErrandsQuery(undefined, { pollingInterval: 30000, refetchOnFocus: true })
  const [updateStatus, { isLoading: isUpdating }] = useUpdateErrandStatusMutation()
  const filter = params.get('filter') || 'all'
  const setFilter = (f) => setParams(f === 'all' ? {} : { filter: f }, { replace: true })
  const [showCancelled, setShowCancelled] = useState(filter === 'cancelled')

  // The customer confirming delivery (and the payout) shows up straight away
  useLiveUpdates(['errand-status-updated', 'errand-completed', 'job-paid'], () => refetch())

  // ✅ Filter for accepted, en_route, collected, and completed
  const activeJobs = errands?.filter(j => 
    j.status === 'accepted' || j.status === 'en_route' || j.status === 'collected' || j.status === 'delivered'
  ) || []

  const completedJobs = errands?.filter(j => 
    j.status === 'completed'
  ) || []

  const cancelledJobs = errands?.filter(j => 
    j.status === 'cancelled'
  ) || []

  // ✅ Combine based on filter
  let allJobs = [...activeJobs]
  if (showCancelled) {
    allJobs = [...allJobs, ...cancelledJobs, ...completedJobs]
  } else {
    // ✅ Always show completed jobs in the list
    allJobs = [...allJobs, ...completedJobs]
  }

  const filteredJobs = allJobs.filter(job => {
    if (filter === 'all') return true
    return job.status === filter
  })

  const [deliverJob, setDeliverJob] = useState(null)

  const handleStatusUpdate = async (jobId, status) => {
    // Delivering needs the customer's code (or a photo)
    if (status === 'delivered') {
      setDeliverJob(errands?.find((j) => j._id === jobId) || { _id: jobId })
      return
    }
    try {
      await updateStatus({ id: jobId, status }).unwrap()
      toast.success(`Errand ${status.replace('_', ' ')} successfully`)
      refetch()
    } catch (error) {
      toast.error(error.data?.message || 'Failed to update status')
    }
  }

  const getStatusColor = (status) => {
    const colors = {
      'accepted': 'bg-blue-100 text-blue-700',
      'en_route': 'bg-purple-100 text-purple-700',
      'collected': 'bg-indigo-100 text-indigo-700',
      'delivered': 'bg-green-100 text-green-700',
      'completed': 'bg-primary text-white',
      'cancelled': 'bg-red-100 text-red-700',
    }
    return colors[status] || 'bg-gray-100 text-gray-700'
  }

  const getStatusIcon = (status) => {
    const icons = {
      'accepted': FaClock,
      'en_route': FaPlay,
      'collected': FaCheck,
      'delivered': FaCheckCircle,
      'completed': FaFlagCheckered,
      'cancelled': FaTimes,
    }
    return icons[status] || FaClock
  }

  const getNextStatus = (status) => {
    const map = {
      'accepted': { label: 'Start Journey', value: 'en_route', icon: FaPlay },
      'en_route': { label: 'Mark Collected', value: 'collected', icon: FaCheck },
      'collected': { label: 'Hand over', value: 'delivered', icon: FaCheck },
      // Handing over with the customer's delivery code completes the errand
    }
    return map[status]
  }

  // ✅ Count jobs by status
  const getStatusCount = (status) => {
    return errands?.filter(j => j.status === status).length || 0
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card">
            <div className="skeleton h-24 rounded-xl"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="p-4 md:p-6">
      <div className="flex flex-wrap justify-between items-center mb-4 md:mb-6 gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-text">My Errands</h1>
          <p className="text-text-light text-sm mt-1">
            {activeJobs.filter(j => j.status !== 'delivered' && j.status !== 'completed').length} active · 
            {completedJobs.length} completed · 
            {cancelledJobs.length} cancelled
          </p>
        </div>
        <button
          onClick={() => setShowCancelled(!showCancelled)}
          className={`flex items-center gap-2 text-sm px-3 py-1.5 rounded-lg transition-colors ${
            showCancelled 
              ? 'bg-red-100 text-red-700 hover:bg-red-200' 
              : 'bg-gray-100 text-text-light hover:bg-gray-200'
          }`}
        >
          <FaHistory />
          <span>{showCancelled ? 'Hide Cancelled' : 'Show Cancelled'}</span>
          {cancelledJobs.length > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {cancelledJobs.length}
            </span>
          )}
        </button>
      </div>

      {/* ✅ Status Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 md:gap-3 mb-4 md:mb-6">
        <div className="bg-blue-50 rounded-xl p-2 md:p-3 text-center border border-blue-200">
          <p className="text-xs md:text-sm text-blue-600 font-medium">Accepted</p>
          <p className="text-lg md:text-2xl font-bold text-blue-700">{getStatusCount('accepted')}</p>
        </div>
        <div className="bg-purple-50 rounded-xl p-2 md:p-3 text-center border border-purple-200">
          <p className="text-xs md:text-sm text-purple-600 font-medium">En Route</p>
          <p className="text-lg md:text-2xl font-bold text-purple-700">{getStatusCount('en_route')}</p>
        </div>
        <div className="bg-indigo-50 rounded-xl p-2 md:p-3 text-center border border-indigo-200">
          <p className="text-xs md:text-sm text-indigo-600 font-medium">Collected</p>
          <p className="text-lg md:text-2xl font-bold text-indigo-700">{getStatusCount('collected')}</p>
        </div>
        <div className="bg-green-50 rounded-xl p-2 md:p-3 text-center border border-green-200">
          <p className="text-xs md:text-sm text-green-600 font-medium">Delivered</p>
          <p className="text-lg md:text-2xl font-bold text-green-700">{getStatusCount('delivered')}</p>
        </div>
        <div className="bg-primary/10 rounded-xl p-2 md:p-3 text-center border border-primary/20">
          <p className="text-xs md:text-sm text-primary font-medium">Completed</p>
          <p className="text-lg md:text-2xl font-bold text-primary">{getStatusCount('completed')}</p>
        </div>
      </div>

      {/* Filters - Scrollable on mobile */}
      <div className="flex flex-wrap gap-2 mb-4 md:mb-6 overflow-x-auto pb-2">
        {['all', 'accepted', 'en_route', 'collected', 'delivered', 'completed', ...(showCancelled ? ['cancelled'] : [])].map((status) => {
          const count = getStatusCount(status)
          return (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 md:px-4 py-1.5 md:py-2 rounded-full text-xs md:text-sm font-medium transition-colors whitespace-nowrap flex items-center gap-1 ${
                filter === status ? 'bg-primary text-white' : 'bg-gray-100 text-text-light hover:bg-gray-200'
              }`}
            >
              {status === 'all' ? 'All' : status.replace('_', ' ')}
              {count > 0 && (
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  filter === status ? 'bg-white/20' : 'bg-gray-200'
                }`}>
                  {count}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {filteredJobs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-text-light">
            {showCancelled ? 'No errands found' : 'No accepted errands'}
          </p>
          <Link to="/errand-runner/available-jobs" className="text-primary hover:underline mt-2 inline-block">
            Browse available errands →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredJobs.map((job) => {
            const nextStep = getNextStatus(job.status)
            const isCancelled = job.status === 'cancelled'
            const isCompleted = job.status === 'completed'
            const StatusIcon = getStatusIcon(job.status)
            
            return (
              <div
                key={job._id}
                data-testid="runner-job-card"
                role="link"
                tabIndex={0}
                onClick={() => navigate(`/errand-runner/job/${job._id}`)}
                onKeyDown={(e) => e.key === 'Enter' && navigate(`/errand-runner/job/${job._id}`)}
                className={`card hover:shadow-medium transition-shadow p-4 md:p-6 cursor-pointer ${
                isCancelled ? 'opacity-75 border-l-4 border-red-500' : 
                isCompleted ? 'border-l-4 border-primary bg-primary/5' : ''
              }`}>
                <div className="flex flex-col gap-4">
                  {/* Top Section: Status and Actions */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${getStatusColor(job.status)}`}>
                        <StatusIcon className="text-xs" />
                        {job.status.replace('_', ' ')}
                      </span>
                      {job.distance && !isCancelled && !isCompleted && (
                        <span className="flex items-center text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                          <FaRuler className="mr-1 text-xs" />
                          {job.distanceText || `${job.distance.toFixed(1)} ${distanceUnitLabel}`}
                        </span>
                      )}
                      {isCompleted && job.completedAt && (
                        <span className="text-xs text-primary">
                          Completed: {new Date(job.completedAt).toLocaleDateString()}
                        </span>
                      )}
                      {isCancelled && job.cancelledAt && (
                        <span className="text-xs text-text-lighter">
                          Cancelled: {new Date(job.cancelledAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                      <span className="text-sm font-semibold text-primary whitespace-nowrap">
                        {format(job.providerAmount ?? job.total)}
                      </span>
                      {job.status === 'delivered' && (
                        <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full whitespace-nowrap">Delivered</span>
                      )}
                      {nextStep && !isCancelled && !isCompleted && (
                        <button
                          onClick={() => handleStatusUpdate(job._id, nextStep.value)}
                          disabled={isUpdating}
                          className="btn-primary text-xs md:text-sm py-1.5 px-3 md:py-2 md:px-4 flex items-center space-x-1 disabled:opacity-50 whitespace-nowrap"
                        >
                          <nextStep.icon className="text-xs md:text-sm" />
                          <span className="hidden sm:inline">{nextStep.label}</span>
                          <span className="sm:hidden">
                            {nextStep.value === 'en_route' ? 'Go' : 
                             nextStep.value === 'collected' ? 'Pick' : 
                             nextStep.value === 'delivered' ? 'Deliver' : 'Done'}
                          </span>
                        </button>
                      )}
                      {isCompleted && (
                        <span className="flex items-center gap-1 text-sm text-green-600 font-medium">
                          <FaCheckCircle />
                          Done
                        </span>
                      )}
                      {isCancelled && (
                        <span className="text-xs text-red-600 font-medium">Cancelled</span>
                      )}
                    </div>
                  </div>

                  {/* Middle Section: Details */}
                  <div>
                    <h3 className="text-base md:text-lg font-semibold text-text">
                      {job.serviceType?.replace('_', ' ')}
                    </h3>
                    <div className="mt-1 space-y-1">
                      <div className="flex items-start text-sm text-text-light">
                        <FaMapMarkerAlt className="mr-1.5 mt-0.5 flex-shrink-0 text-primary" />
                        <span className="break-words">{job.pickup?.address}</span>
                      </div>
                      {job.dropoff?.address && (
                        <div className="flex items-start text-sm text-text-light">
                          <FaMapMarkerAlt className="mr-1.5 mt-0.5 flex-shrink-0 text-secondary" />
                          <span className="break-words">{job.dropoff.address}</span>
                        </div>
                      )}
                      <div className="flex items-center text-sm text-text-light">
                        <FaClock className="mr-1.5 flex-shrink-0" />
                        <span>Customer: {job.customerId?.fullName}</span>
                      </div>
                      {isCompleted && job.completedAt && (
                        <div className="text-sm text-green-600">
                          Completed at: {new Date(job.completedAt).toLocaleString()}
                        </div>
                      )}
                      {isCancelled && job.cancellationReason && (
                        <div className="text-sm text-red-600 mt-1">
                          Reason: {job.cancellationReason}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom Section: Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-gray-100" onClick={(e) => e.stopPropagation()}>
                    {!isCancelled && !isCompleted ? (
                      <>
                        <Link
                          to={`/errand-runner/job/${job._id}`}
                          className="btn-outline text-xs md:text-sm py-1.5 px-3 md:py-2 md:px-4 flex items-center gap-1"
                        >
                          Details
                          <FaArrowRight className="text-xs" />
                        </Link>
                        {job.status === 'accepted' && (
                          <button
                            onClick={() => window.confirm('Withdraw from this errand? It goes back to other runners.') && handleStatusUpdate(job._id, 'cancelled')}
                            className="text-red-600 hover:text-red-700 text-xs md:text-sm py-1.5 px-2"
                          >
                            Withdraw
                          </button>
                        )}
                      </>
                    ) : isCompleted ? (
                      <span className="flex items-center gap-1 text-sm text-green-600">
                        <FaCheckCircle />
                        Completed successfully
                      </span>
                    ) : (
                      <span className="text-xs text-text-lighter">No actions available</span>
                    )}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
      <CompletionProofModal
        open={!!deliverJob}
        kind="errand"
        amountText={deliverJob ? format(deliverJob.providerAmount ?? deliverJob.total) : ''}
        onClose={() => setDeliverJob(null)}
        onSubmit={async ({ code, proofPhotoUrl, proofNote }) => {
          const res = await updateStatus({ id: deliverJob._id, status: 'delivered', deliveryCode: code, proofPhotoUrl, proofNote }).unwrap()
          toast.success(res.message || 'Delivered — errand complete')
          setDeliverJob(null)
          refetch()
        }}
      />
    </div>
  )
}

export default ErrandAcceptedJobs