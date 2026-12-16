import React, { useState } from 'react'
import { FaChevronDown, FaChevronUp } from 'react-icons/fa'

const FAQ = () => {
  // Policy hours come from Admin → Settings → Operations
  const [openIndex, setOpenIndex] = useState(null)

  const faqs = [
    {
      question: 'What is GEOBUY Errands?',
      answer: 'GEOBUY Errands is an errands and home-services company. You book and pay GEOBUY for the errand or service you need, and we send a vetted local runner or service provider to carry it out for you. Think of it like Uber, but for errands instead of rides.',
    },
    {
      question: 'How does the booking process work?',
      answer: 'Simply create a booking with your errand details, choose a service, and set your preferred time. Nearby providers will be notified, and you can choose the best one for your needs.',
    },
    {
      question: 'How are providers verified?',
      answer: 'All providers undergo a thorough verification process including identity verification, background checks, and document verification. We ensure only trusted providers join our platform.',
    },
    {
      question: 'What payment methods are accepted?',
      answer: 'We accept all major debit and credit cards through secure hosted checkout — Stripe in the UK, and Paystack in Nigeria (cards, bank transfer and USSD). You pay GEOBUY when you book. When your runner or provider finishes, give them the 4-digit code in your app — that completes the job. If a booking is cancelled before the job starts, you get a full refund. If something isn’t right afterwards, report it in the app.',
    },
    {
      question: 'How do runners and providers get paid?',
      answer: 'On a fixed schedule. Finish a job by entering the customer’s 4-digit code (or a photo if they aren’t there) and your share — the price minus our service fee — joins the next payout run. Payout runs happen every 48 hours and pay everything you completed since the last one, straight to your bank account: through Paystack in Nigeria (usually within minutes), or by bank transfer in the UK (usually within 1–2 working days). There is no balance to withdraw.',
    },
    {
      question: 'Can I cancel a booking?',
      answer: 'Yes, and there are no cancellation fees. Errands can be cancelled in the app until your runner sets off, and services until your provider starts the job — either way you get a 100% refund to the card or account you paid with. After that, contact support and we will refund you in full or in part depending on what has been done.',
    },
    {
      question: 'How do I become a provider?',
      answer: 'You can register as a provider by clicking "Become a Provider" and completing the registration form. You\'ll need to provide identification, proof of address, and bank details for payments.',
    },
    {
      question: 'Is my personal information secure?',
      answer: 'Yes, we take data security seriously. All information is encrypted, and we never share your personal information without your explicit consent. We comply with UK data protection law (UK GDPR) and the Nigeria Data Protection Act (NDPA).',
    },
    {
      question: 'What happens if something goes wrong?',
      answer: 'We have a dedicated support team available 24/7 to help resolve any issues. You can contact us through the app, email, or phone for immediate assistance.',
    },
  ]

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index)
  }

  return (
    <div className="py-12">
      <div className="container-custom">
        <div className="text-center mb-12">
          <h1 className="section-title">Frequently Asked Questions</h1>
          <p className="section-subtitle">
            Find answers to the most common questions about GEOBUY Errands.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <div key={index} className="card hover:shadow-medium transition-shadow">
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full flex items-center justify-between text-left"
              >
                <h3 className="text-lg font-semibold text-text pr-4">{faq.question}</h3>
                {openIndex === index ? (
                  <FaChevronUp className="text-primary flex-shrink-0" />
                ) : (
                  <FaChevronDown className="text-primary flex-shrink-0" />
                )}
              </button>
              {openIndex === index && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-text-light">{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="text-text-light">
            Still have questions?{' '}
            <a href="/contact" className="text-primary hover:underline">
              Contact our support team
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

export default FAQ