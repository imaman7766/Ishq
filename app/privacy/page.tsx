import { PolicyShell } from '../../components/PolicyShell';

export default function PrivacyPolicyPage() {
  return (
    <PolicyShell eyebrow="Legal" title="Privacy Policy">
      <section>
        <h2>1. Information We Collect</h2>
        <p>
          When you use Ishq to create personalized digital wish websites, we may collect the
          following information:
        </p>
        <ul className="mt-2">
          <li>Account details such as your name, email address, and profile avatar (when signing in via Google or email).</li>
          <li>Custom wish content you submit, including names, messages, quiz items, optional lock passcodes, and uploaded photos or audio.</li>
          <li>Order and payment reference IDs provided by our payment partner (Razorpay).</li>
        </ul>
      </section>

      <section>
        <h2>2. Payment Security</h2>
        <p>
          All payments are processed securely through <strong>Razorpay</strong>. Ishq does{' '}
          <strong>not</strong> collect, store, or have access to your credit/debit card numbers,
          CVV, UPI PIN, or netbanking passwords.
        </p>
      </section>

      <section>
        <h2>3. How We Use Your Data</h2>
        <ul>
          <li>To generate, host, and display your shareable digital wish links.</li>
          <li>To let you manage or delete your created wishes from your dashboard.</li>
          <li>To verify orders, send transactional support responses, and prevent abuse.</li>
        </ul>
      </section>

      <section>
        <h2>4. Third-Party Services</h2>
        <p>
          We rely on trusted infrastructure providers to operate the platform securely: MongoDB
          Atlas (database), Cloudinary (user-uploaded media), Google Identity (authentication),
          and Razorpay (payments). Each service processes data under its own privacy standards.
        </p>
      </section>

      <section>
        <h2>5. Data Retention & Deletion</h2>
        <p>
          You may delete any wish directly from the <strong>My Wishes</strong> dashboard at any
          time. For complete account or data removal requests, email us at{' '}
          <a href="mailto:imamankr7766@gmail.com" className="text-[var(--color-accent)] underline">
            imamankr7766@gmail.com
          </a>
          .
        </p>
      </section>

      <section>
        <h2>6. Changes to This Policy</h2>
        <p>
          We may update this Privacy Policy periodically as we add new features. Continued use of
          Ishq after updates indicates acceptance of the revised policy.
        </p>
      </section>
    </PolicyShell>
  );
}