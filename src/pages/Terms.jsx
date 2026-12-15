import React from 'react'
import usePublicPricing from '../hooks/usePublicPricing'

const Terms = () => {
  // Policy hours come from Admin → Settings → Operations
  const settings = usePublicPricing()
  const cancelHours = settings.operations.cancellationNoticeHours ?? '…'
  const payoutCycleHours = settings.features.payoutCycleHours ?? 48
  return (
    <div className="py-12">
      <div className="container-custom max-w-4xl">
        <div className="card">
          <h1 className="text-3xl font-bold text-text mb-6">Terms of Service</h1>
          <p className="text-text-light mb-6">Last updated: January 2027</p>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">1. Acceptance of Terms</h2>
            <p className="text-text-light">
              By using GEOBUY Errands, you agree to these Terms of Service. If you do not agree, please do not use our platform.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">2. User Accounts</h2>
            <p className="text-text-light mb-2">To use our services, you must:</p>
            <ul className="list-disc list-inside text-text-light space-y-1">
              <li>Be at least 18 years old</li>
              <li>Provide accurate and complete information</li>
              <li>Maintain the security of your account</li>
              <li>Notify us immediately of any unauthorized use</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">3. Provider Verification</h2>
            <p className="text-text-light">
              Providers must submit verification documents including identification and proof of address — in the UK, photo ID, proof of address and right to work (plus DBS for care work); in Nigeria, a NIN slip or National ID card and a recent utility bill. We reserve the right to reject any application that does not meet our standards.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">4. Booking and Payment</h2>
            <p className="text-text-light mb-2">GEOBUY sells the errand or service to you and arranges a runner or provider to carry it out. How payment works:</p>
            <ul className="list-disc list-inside text-text-light space-y-1">
              <li>You pay GEOBUY the full price when you book, through Stripe (UK) or Paystack (Nigeria). The price you see is the price you pay.</li>
              <li>
                When you book you get a 4-digit code in the app. Give it to your runner or provider only when they hand everything over or
                finish the job — entering it marks the job as completed. (If you aren’t there, they may upload a photo as proof instead.)
              </li>
              <li>
                GEOBUY pays runners and providers on a fixed payout schedule: every {payoutCycleHours} hours, all jobs completed since the
                last payout are paid together, minus our service fee, directly to their bank accounts. Payouts are not linked to, or delayed
                by, customer confirmations, complaints or refunds.
              </li>
              <li>If a booking is cancelled before the job starts, we refund you to the card or account you paid with.</li>
              <li>
                If something isn’t right with a completed job, report it in the app. GEOBUY looks into it and, where appropriate, refunds you
                directly.
              </li>
              <li>GEOBUY does not keep a balance or wallet for anyone.</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">5. Cancellation Policy</h2>
            <p className="text-text-light">
              Customers may cancel bookings up to {cancelHours} hours before the scheduled time for a full refund. Cancellations within {cancelHours} hours may be subject to a cancellation fee. Providers who cancel accepted bookings may face penalties.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">6. User Responsibilities</h2>
            <p className="text-text-light mb-2">Users agree to:</p>
            <ul className="list-disc list-inside text-text-light space-y-1">
              <li>Provide accurate information</li>
              <li>Treat providers and customers with respect</li>
              <li>Complete agreed-upon services</li>
              <li>Comply with all applicable laws</li>
              <li>Not use the platform for illegal activities</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">7. Liability</h2>
            <p className="text-text-light">
              GEOBUY Errands acts as a platform connecting customers and providers. We are not liable for the actions of users, but we take reasonable steps to ensure safety and quality.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">8. Termination</h2>
            <p className="text-text-light">
              We reserve the right to suspend or terminate accounts for violations of these terms, fraudulent activity, or any other reason at our discretion.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">9. Changes to Terms</h2>
            <p className="text-text-light">
              We may update these terms from time to time. Continued use of the platform constitutes acceptance of updated terms.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-text mb-3">10. Contact</h2>
            <p className="text-text-light">
              For questions about these terms, please contact us at:
              <br />
              <strong>Email:</strong> legal@geobuy.com
              <br />
              <strong>Address:</strong> London, United Kingdom · Lagos, Nigeria
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}

export default Terms