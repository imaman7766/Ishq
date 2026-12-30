import { PolicyShell } from '../../components/PolicyShell';

export default function TermsPage() {
  return (
    <PolicyShell eyebrow="Legal" title="Terms & Conditions">
      <section>
        <h2>1. Acceptance of Terms</h2>
        <p>
          By accessing or purchasing a digital wish template on <strong>Ishq</strong>, you agree
          to be bound by these Terms & Conditions.
        </p>
      </section>

      <section>
        <h2>2. Digital Product & Delivery</h2>
        <p>
          Ishq provides customizable, web-based digital greeting and surprise links. Because all
          products are digital, delivery occurs instantly online via a shareable URL upon
          successful completion and payment verification. No physical items are shipped.
        </p>
      </section>

      <section>
        <h2>3. Pricing & Payments</h2>
        <p>
          Prices are displayed primarily in Indian Rupees (INR ₹) and are subject to change at any
          time without prior notice. Promotional discounts and coupons may have validity dates or
          usage limits.
        </p>
      </section>

      <section>
        <h2>4. User Content & Acceptable Use</h2>
        <p>
          You are solely responsible for the text, images, and audio you upload. You agree not to
          create wishes containing unlawful, defamatory, harassing, copyrighted, or harmful
          content. Ishq reserves the right to remove violating links without refund.
        </p>
      </section>

      <section>
        <h2>5. Intellectual Property</h2>
        <p>
          All template designs, layouts, animations, illustrations, and platform code belong to
          Ishq. Purchasing a template grants a personal, non-transferable right to share the
          generated link for non-commercial use.
        </p>
      </section>

      <section>
        <h2>6. Limitation of Liability</h2>
        <p>
          Ishq strives for continuous availability but cannot guarantee uninterrupted hosting due
          to third-party outages or force majeure events. Our maximum liability is limited to the
          amount paid for the specific order in question.
        </p>
      </section>

      <section>
        <h2>7. Governing Law</h2>
        <p>
          These terms are governed by the laws of India. For any queries, please reach out via
          our{' '}
          <a href="/contact" className="text-[var(--color-accent)] underline">
            Contact Us
          </a>{' '}
          page.
        </p>
      </section>
    </PolicyShell>
  );
}