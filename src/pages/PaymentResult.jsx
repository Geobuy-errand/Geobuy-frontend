import React, { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FaCheckCircle, FaTimesCircle, FaHourglassHalf, FaSpinner, FaArrowRight } from 'react-icons/fa'
import http from '../services/http'
import useCountry from '../hooks/useCountry'

/**
 * Every payment comes back here — Paystack (?reference=) and Stripe (?session_id=).
 * We confirm the payment with our server, then show a clear result and the next step.
 *
 *   /payment/result?kind=errand|service|connection|subscription|identity&id=<id>
 *   …&payment=cancelled  when the person backed out of the payment page
 */
const KINDS = {
  errand: {
    what: 'your errand',
    verify: (ref) => http.get(`/payments/verify?reference=${encodeURIComponent(ref)}`).then((r) => ({ paid: !!r.data.paid, amount: r.data.payment?.amount, currency: r.data.payment?.currency })),
    next: 'We’re alerting the closest runners now. You’ll get a notification as soon as one accepts.',
    primary: (id) => ({ to: `/customer/errand/${id}`, label: 'Track your errand' }),
    secondary: () => ({ to: '/customer/bookings', label: 'All my errands' }),
    retry: (id) => `/customer/errand/${id}`,
  },
  service: {
    what: 'your booking',
    verify: (ref) => http.get(`/payments/verify?reference=${encodeURIComponent(ref)}`).then((r) => ({ paid: !!r.data.paid, amount: r.data.payment?.amount, currency: r.data.payment?.currency })),
    next: 'Your provider has been told you’ve paid and can start the job. When it’s finished, give them the 4-digit completion code on your booking page.',
    primary: (id) => ({ to: `/customer/service-request/${id}`, label: 'View your booking' }),
    secondary: () => ({ to: '/customer/service-history', label: 'All my services' }),
    retry: (id) => `/customer/service-request/${id}`,
  },
  connection: {
    what: 'the Connect fee',
    verify: (ref) => http.get(`/connections/verify-payment?reference=${encodeURIComponent(ref)}`).then((r) => ({
      paid: r.data.message === 'Payment verified successfully' || !!r.data.alreadyProcessed || !!r.data.paid,
      amount: r.data.payment?.amount ?? r.data.amount,
      currency: r.data.payment?.currency ?? r.data.currency,
    })),
    next: 'You can now post and join meet-ups on Connect.',
    primary: () => ({ to: '/customer/connect', label: 'Go to Connect' }),
    secondary: () => ({ to: '/customer/dashboard', label: 'Dashboard' }),
    retry: () => '/customer/connect',
  },
  subscription: {
    what: 'your subscription',
    verify: (ref) => http.get(`/subscription/verify-session/${encodeURIComponent(ref)}`).then((r) => ({
      paid: !!r.data.success,
      planName: r.data.subscription?.plan?.name || r.data.plan?.name || r.data.planName,
    })),
    next: 'Your plan is active — your discounts apply to your next booking.',
    primary: (id, role) => ({ to: `/${role === 'provider' ? 'provider' : 'customer'}/subscriptions`, label: 'View my plan' }),
    secondary: (id, role) => ({ to: `/${role === 'provider' ? 'provider' : role === 'errand_runner' ? 'errand-runner' : 'customer'}/dashboard`, label: 'Dashboard' }),
    retry: () => '/pricing',
  },
  identity: {
    what: 'your ID check fee',
    verify: (ref, id) => http.post('/verifications/identity/confirm-payment', { check: id, reference: ref, session_id: ref }).then((r) => ({
      paid: true,
      redirectUrl: r.data.redirectUrl,
      verified: !!r.data.verified,
      checkStatus: r.data.check?.status,
      amount: r.data.check?.fee,
      currency: r.data.check?.currency,
    })),
    next: null, // depends on the check result
    primary: (id, role) => ({ to: `/${role === 'provider' ? 'provider' : 'errand-runner'}/verification`, label: 'Go to verification' }),
    secondary: (id, role) => ({ to: `/${role === 'provider' ? 'provider' : 'errand-runner'}/dashboard`, label: 'Dashboard' }),
    retry: (id, role) => `/${role === 'provider' ? 'provider' : 'errand-runner'}/verification`,
  },
}

export default function PaymentResult() {
  const [params] = useSearchParams()
  const { user } = useSelector((s) => s.auth)
  const { format } = useCountry()
  const kind = KINDS[params.get('kind')] ? params.get('kind') : 'errand'
  const cfg = KINDS[kind]
  const id = params.get('id')
  const reference = params.get('reference') || params.get('trxref') || params.get('session_id')
  const cancelled = params.get('payment') === 'cancelled'
  const role = user?.role

  const [state, setState] = useState(cancelled ? 'cancelled' : reference ? 'checking' : 'missing')
  const [info, setInfo] = useState({})
  const [error, setError] = useState('')
  const tries = useRef(0)

  useEffect(() => {
    if (cancelled || !reference) return undefined
    let stop = false
    const attempt = async () => {
      tries.current += 1
      try {
        const res = await cfg.verify(reference, id)
        if (stop) return
        if (res.paid) {
          setInfo(res)
          setState('success')
          return
        }
        // Bank transfers / USSD can take a moment to confirm
        if (tries.current < 5) setTimeout(attempt, 3000)
        else setState('pending')
      } catch (e) {
        if (stop) return
        if (tries.current < 3) setTimeout(attempt, 3000)
        else {
          setError(e.response?.data?.message || 'We could not confirm your payment.')
          setState('failed')
        }
      }
    }
    attempt()
    return () => {
      stop = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const primary = cfg.primary(id, role)
  const secondary = cfg.secondary(id, role)
  const amount = info.amount != null ? (() => { try { return format(info.amount) } catch { return null } })() : null

  // Identity: after paying, the check runs — say how it went
  let identityNext = null
  if (kind === 'identity' && state === 'success') {
    if (info.redirectUrl) identityNext = 'Next, take a photo of your ID and a quick selfie. It takes about 2 minutes.'
    else if (info.verified) identityNext = 'Your identity has been verified. You can now take jobs on Geobuy.'
    else if (info.checkStatus === 'in_review') identityNext = 'Your ID check is being reviewed. We’ll let you know soon.'
    else if (info.checkStatus === 'declined') identityNext = 'Your payment went through, but the ID check didn’t pass. Check your details and try again from the verification page.'
    else identityNext = 'Continue to the verification page to finish your ID check.'
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-10" data-testid="payment-result">
      <div className="card max-w-md w-full text-center">
        {state === 'checking' && (
          <>
            <FaSpinner className="animate-spin text-primary text-5xl mx-auto mb-4" />
            <h1 className="text-xl font-bold text-text">Confirming your payment…</h1>
            <p className="text-text-light mt-2">This only takes a moment. Please don’t close this page.</p>
          </>
        )}

        {state === 'success' && (
          <div data-testid="payment-success">
            <span className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <FaCheckCircle className="text-green-600 text-5xl" />
            </span>
            <h1 className="text-2xl font-bold text-text">Payment successful</h1>
            <p className="text-text-light mt-2">
              {amount ? <>You paid <strong className="text-text">{amount}</strong> for {cfg.what}.</> : <>Thanks — we’ve received your payment for {cfg.what}.</>}
              {info.planName ? <> You’re now on <strong className="text-text">{info.planName}</strong>.</> : null}
            </p>
            <p className="text-sm text-text mt-4 bg-gray-50 rounded-lg p-3">{identityNext || cfg.next}</p>
            <div className="flex flex-col gap-2 mt-6">
              {kind === 'identity' && info.redirectUrl ? (
                <a href={info.redirectUrl} className="btn-primary py-3 flex items-center justify-center gap-2">
                  Continue to ID check <FaArrowRight />
                </a>
              ) : (
                <Link to={primary.to} className="btn-primary py-3 flex items-center justify-center gap-2" data-testid="payment-next">
                  {primary.label} <FaArrowRight />
                </Link>
              )}
              <Link to={secondary.to} className="text-sm text-primary hover:underline py-2">{secondary.label}</Link>
            </div>
            {reference && <p className="text-xs text-text-lighter mt-4 break-all">Reference: {reference}</p>}
          </div>
        )}

        {state === 'pending' && (
          <div data-testid="payment-pending">
            <FaHourglassHalf className="text-yellow-500 text-5xl mx-auto mb-4" />
            <h1 className="text-xl font-bold text-text">Waiting for confirmation</h1>
            <p className="text-text-light mt-2">
              Your bank hasn’t confirmed the payment yet. This can take a few minutes for transfers. If you were charged, it will update on its own — you don’t need to pay again.
            </p>
            <div className="flex flex-col gap-2 mt-6">
              <button onClick={() => window.location.reload()} className="btn-primary py-3">Check again</button>
              <Link to={primary.to} className="text-sm text-primary hover:underline py-2">{primary.label}</Link>
            </div>
          </div>
        )}

        {(state === 'failed' || state === 'missing') && (
          <div data-testid="payment-failed">
            <FaTimesCircle className="text-red-500 text-5xl mx-auto mb-4" />
            <h1 className="text-xl font-bold text-text">We couldn’t confirm your payment</h1>
            <p className="text-text-light mt-2">
              {state === 'missing' ? 'This link is missing the payment reference.' : error} If you were charged, don’t pay again — contact{' '}
              <a href="mailto:support@geobuy.com.ng" className="text-primary hover:underline">support@geobuy.com.ng</a> with your reference.
            </p>
            {reference && <p className="text-xs text-text-lighter mt-3 break-all">Reference: {reference}</p>}
            <Link to={cfg.retry(id, role)} className="btn-primary py-3 mt-6 block">Back</Link>
          </div>
        )}

        {state === 'cancelled' && (
          <div data-testid="payment-cancelled">
            <FaTimesCircle className="text-text-lighter text-5xl mx-auto mb-4" />
            <h1 className="text-xl font-bold text-text">Payment cancelled</h1>
            <p className="text-text-light mt-2">No money was taken. You can try again whenever you’re ready.</p>
            <Link to={cfg.retry(id, role)} className="btn-primary py-3 mt-6 block">Try again</Link>
          </div>
        )}
      </div>
    </div>
  )
}
