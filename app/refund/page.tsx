import { PolicyShell } from '../../components/PolicyShell';

export default function RefundPolicyPage() {
  return (
    <PolicyShell eyebrow="Legal" title="Refund & Cancellation Policy">
      <section>
        <h2>1. Digital Product Policy</h2>
        <p>
          All wishes created on <strong>Ishq</strong> are personalized digital products delivered
          immediately as shareable web links. Once a wish link is successfully generated and
          delivered, orders are generally <strong>non-refundable and non-cancellable</strong>.
        </p>
      </section>

      <section>
        <h2>2. Eligible Refunds & Exceptions</h2>
        <p>We gladly provide a full refund or re-delivery in the following cases:</p>
        <ul className="mt-2">
          <li>
            <strong>Payment deducted but link not created:</strong> If your payment succeeded and
            a technical error prevented delivery, please contact us within 48 hours with your
            payment ID.
          </li>
          <li>
            <strong>Duplicate payment:</strong> If you were accidentally charged more than once
            for the same wish order.
          </li>
          <li>
            <strong>Failed transactions:</strong> Failed payments debited by your bank/UPI app
            are automatically reversed by Razorpay and your bank.
          </li>
        </ul>
      </section>

      <section>
        <h2>3. Refund Timeline</h2>
        <p>
          Approved refunds are initiated back to the original payment method within{' '}
          <strong>2 business days</strong> and typically reflect in your bank account, card, or
          UPI app within <strong>5–7 business days</strong> depending on your bank.
        </p>
      </section>

      <section>
        <h2>4. How to Request a Refund</h2>
        <p>
          Email us at{' '}
          <a href="mailto:imamankr7766@gmail.com" className="text-[var(--color-accent)] underline">
            imamankr7766@gmail.com
          </a>{' '}
          with your registered email address, wish title/slug (if created), and Razorpay Payment
          ID.
        </p>
      </section>
    </PolicyShell>
  );
}