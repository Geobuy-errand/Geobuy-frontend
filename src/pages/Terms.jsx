import React from 'react'
import usePublicPricing from '../hooks/usePublicPricing'

const Terms = () => {
  // Policy hours come from Admin → Settings → Operations
  const settings = usePublicPricing()
  const { format, connectionFee } = settings
  const payoutCycleHours = settings.features.payoutCycleHours ?? 48
  return (
    <div className="py-12">
      <div className="container-custom max-w-4xl">
        <div className="card">
          <h1 className="text-3xl font-bold text-text mb-6">Terms of Service</h1>
          <p className="text-text-light mb-6">Last updated: 16 December 2026</p>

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
            <p className="text-text-light mb-2">GEOBUY does not charge cancellation fees. Whether you can cancel depends on how far the job has got:</p>
            <ul className="list-disc list-inside text-text-light space-y-1">
              <li>
                <strong>Errands:</strong> you can cancel in the app at any time until your runner sets off (while we are still finding a
                runner, or after a runner has accepted but before they start travelling). You get a <strong>100% refund</strong>.
              </li>
              <li>
                <strong>Services:</strong> you can cancel in the app at any time until your provider starts the job. You get a{' '}
                <strong>100% refund</strong>.
              </li>
              <li>
                Once the runner has set off or the provider has started, the job can no longer be cancelled in the app. Contact support and
                we will look at what has been done and refund you in full or in part where appropriate.
              </li>
              <li>
                If a runner or provider cancels, we find you another one. If we can’t, we cancel the booking and refund you in full.
              </li>
              <li>
                Refunds go back to the card or bank account you paid with. We start them straight away; they usually arrive within 2–5
                working days, depending on your bank.
              </li>
            </ul>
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
            <h2 className="text-xl font-semibold text-text mb-3">7. Our Responsibilities to You</h2>
            <p className="text-text-light mb-2">
              When you book an errand or service, your contract is with GEOBUY CONNECT SERVICES LTD. GEOBUY sells the errand or service to
              you and engages vetted, independent runners and service providers to carry it out on our behalf. This means:
            </p>
            <ul className="list-disc list-inside text-text-light space-y-1">
              <li>GEOBUY is responsible to you for the errand or service you paid for being carried out with reasonable care and skill.</li>
              <li>If something goes wrong, you deal with GEOBUY: report it in the app and we will put it right or refund you.</li>
              <li>We vet runners and providers (identity checks and, where relevant, other checks) before they can take jobs.</li>
              <li>
                Runners and providers are independent contractors, not GEOBUY employees. They are paid by GEOBUY for the jobs they complete
                and must follow our standards.
              </li>
              <li>
                Our liability to you for any booking is limited to the amount you paid for it, except where the law does not allow this
                (for example, for death or personal injury caused by negligence, or fraud). Nothing in these terms affects your statutory
                rights as a consumer.
              </li>
            </ul>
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

          <section className="mb-8">
            <h2 className="text-xl font-semibold text-text mb-3">10. GEOBUY Connect (one-time connection fee)</h2>
            <ul className="list-disc list-inside text-text-light space-y-1">
              <li>
                GEOBUY Connect is a service run by GEOBUY: we organise local meetups and events where members can meet people nearby.
              </li>
              <li>
                Access costs a one-time fee{connectionFee != null ? ` of ${format(connectionFee)}` : ' (the amount is shown before you pay)'},
                paid to GEOBUY through Paystack (Nigeria) or Stripe (UK). It is not a subscription and is never charged again.
              </li>
              <li>The fee gives you access to all GEOBUY Connect events in your area for as long as your account is open.</li>
              <li>
                You can get a <strong>full refund within 14 days</strong> of paying, as long as you haven’t attended a GEOBUY Connect event.
                Ask through support in the app; the refund goes back to the card or account you paid with.
              </li>
              <li>After 14 days, or once you have attended an event, the fee is non-refundable.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-text mb-3">11. Contact</h2>
            <p className="text-text-light">
              For questions about these terms, please contact us at:
              <br />
              <strong>Email:</strong> support@geobuy.com.ng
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