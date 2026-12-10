import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { FaChevronDown, FaHandshake, FaUndoAlt, FaLock } from 'react-icons/fa'

// The short, plain-English version of Geobuy's terms, refunds and privacy,
// shown on every sign-up page above the consent boxes.
// The full text lives on /terms and /privacy.

const REFUNDS = [
  ['The runner or provider cancels before starting', 'Full refund', 'yes'],
  ['You cancel before anyone has been assigned', 'Full refund, minus a small fee', 'yes'],
  ['You cancel after someone is assigned, with 2+ hours’ notice', '80% back', 'yes'],
  ['You cancel after someone is assigned, with less than 2 hours’ notice', '50% back', 'yes'],
  ['The job wasn’t done, or wasn’t done as agreed', 'Full or part refund, once we’ve looked into it', 'yes'],
  ['You cancel after the job has started', 'No refund', 'no'],
  ['The job was done properly', 'No refund', 'no'],
]

function Section({ icon: Icon, title, children }) {
  return (
    <div>
      <h3 className="flex items-center gap-2 font-semibold text-text mb-2">
        <Icon className="text-primary" /> {title}
      </h3>
      {children}
    </div>
  )
}

/**
 * role: 'customer' | 'provider' | 'errand_runner'
 */
export default function SignupTerms({ role = 'customer' }) {
  const [open, setOpen] = useState(false)
  const isWorker = role === 'provider' || role === 'errand_runner'
  const workerWord = role === 'provider' ? 'service provider' : 'runner'

  return (
    <div className="rounded-xl border border-gray-200 bg-white text-sm" data-testid="signup-terms">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 p-4 text-left"
        data-testid="signup-terms-toggle"
      >
        <span>
          <span className="block font-semibold text-text">Before you sign up — the short version</span>
          <span className="block text-xs text-text-lighter">Our terms, refunds and privacy in plain English · Updated December 2026</span>
        </span>
        <FaChevronDown className={`text-text-lighter flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="px-4 pb-4 space-y-5 text-text-light max-h-96 overflow-y-auto" data-testid="signup-terms-body">
          <Section icon={FaHandshake} title="How Geobuy works">
            <ul className="list-disc pl-5 space-y-1.5">
              {isWorker ? (
                <li>
                  Geobuy connects you with customers who need help. You work for yourself as an independent {workerWord} —
                  you’re not a Geobuy employee, and you decide which jobs to take.
                </li>
              ) : (
                <li>
                  Geobuy connects you with local runners and service providers. We don’t do the jobs ourselves — the
                  people you book work for themselves, not for Geobuy.
                </li>
              )}
              <li>You need to be 18 or over to use Geobuy.</li>
              <li>
                Always pay {isWorker ? 'and get paid ' : ''}through the app.{isWorker ? ' We pay you straight to your bank account after each job the customer confirms.' : ''} If money changes hands outside Geobuy — cash or a
                direct transfer — we can’t protect {isWorker ? 'either of you' : 'you'} if something goes wrong.
              </li>
              <li>Be kind and honest, and keep your phone number and address private until a booking needs them.</li>
              <li>These terms are governed by the laws of the Federal Republic of Nigeria.</li>
            </ul>
          </Section>

          <Section icon={FaUndoAlt} title={isWorker ? 'Refunds — what customers get back' : 'Refunds — what you get back'}>
            {isWorker && <p className="mb-2">These are the refund rules your customers see, so you know where you stand.</p>}
            <div className="rounded-lg border border-gray-100 divide-y divide-gray-100">
              {REFUNDS.map(([situation, outcome, tone]) => (
                <div key={situation} className="flex items-start justify-between gap-3 px-3 py-2">
                  <span>{isWorker ? situation.replace(/^You cancel/, 'The customer cancels') : situation}</span>
                  <span className={`text-right font-medium whitespace-nowrap ${tone === 'yes' ? 'text-green-700' : 'text-red-600'}`}>
                    {outcome}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-2">
              Something not right? Tell us in the app within <strong>48 hours</strong>. Refunds go back to the card or bank account
              you paid with, usually within 2–5 working days.
            </p>
          </Section>

          <Section icon={FaLock} title="Your privacy">
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                We only collect what we need: your name, contact details, {isWorker ? 'identity check details, ' : ''}and records of
                your payments and bookings.
              </li>
              <li>We never sell your data.</li>
              <li>We only share it when a booking needs it — like giving {isWorker ? 'you the customer’s' : 'your runner the'} drop-off address.</li>
              <li>You can ask to see, correct or delete your data at any time.</li>
              <li>
                Questions? Email{' '}
                <a href="mailto:support@geobuy.com.ng" className="text-primary hover:underline">support@geobuy.com.ng</a>
              </li>
            </ul>
          </Section>

          <p className="text-xs text-text-lighter">
            This is a summary. The full{' '}
            <Link to="/terms" target="_blank" rel="noopener" className="text-primary hover:underline">Terms</Link> and{' '}
            <Link to="/privacy" target="_blank" rel="noopener" className="text-primary hover:underline">Privacy Policy</Link> apply.
          </p>
        </div>
      )}
    </div>
  )
}

/** Checkbox label text with the Terms / Privacy links (open in a new tab so the form isn't lost). */
export function TermsLink({ children = 'Terms' }) {
  return (
    <Link to="/terms" target="_blank" rel="noopener" className="text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
      {children}
    </Link>
  )
}
export function PrivacyLink({ children = 'Privacy Policy' }) {
  return (
    <Link to="/privacy" target="_blank" rel="noopener" className="text-primary hover:underline" onClick={(e) => e.stopPropagation()}>
      {children}
    </Link>
  )
}
