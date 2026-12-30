import { Mail, Clock, MapPin } from 'lucide-react';
import { PolicyShell } from '../../components/PolicyShell';

export default function ContactPage() {
  return (
    <PolicyShell eyebrow="Support" title="Contact Us">
      <p>
        Have a question about a template, a wish link, custom design requests, or a payment?
        Reach out and we will be happy to help.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5">
          <div className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
            <Mail className="h-4 w-4 text-[var(--color-accent)]" />
            <span>Email Support</span>
          </div>
          <p className="mt-2">
            <a
              href="mailto:amankrhere@gmail.com"
              className="font-medium text-[var(--color-accent)] underline"
            >
              amankrhere@gmail.com
            </a>
          </p>
          <p className="mt-1 text-xs">
            Include your order/payment ID for faster assistance.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5">
          <div className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
            <Clock className="h-4 w-4 text-[var(--color-accent)]" />
            <span>Response Time</span>
          </div>
          <p className="mt-2 font-medium text-[var(--color-ink)]">Within 24–48 business hours</p>
          <p className="mt-1 text-xs">Monday – Saturday, 10:00 AM – 7:00 PM IST</p>
        </div>

        <div className="rounded-xl border border-[var(--color-line)] bg-[var(--color-paper)] p-5 sm:col-span-2">
          <div className="flex items-center gap-2 font-semibold text-[var(--color-ink)]">
            <MapPin className="h-4 w-4 text-[var(--color-accent)]" />
            <span>Operating Details</span>
          </div>
          <p className="mt-2 font-medium text-[var(--color-ink)]">Ishq (Operated by TECHVIBE STUDIOS)</p>
          <p className="mt-1 text-xs">Ekangar Sarai, Nalanda, Bihar - 801301, India </p>  { /*· Phone: [+91-XXXXXXXXXX]*/}
        </div>
      </div>

      <section>
        <h2>Before You Message Us</h2>
        <ul>
          <li>Want to remove a wish? You can delete it anytime from your <strong>My Wishes</strong> dashboard.</li>
          <li>Looking for pricing details? Visit our <a href="/#pricing" className="text-[var(--color-accent)] underline">Pricing</a> section.</li>
          <li>Questions about payments or refunds? Check our <a href="/refund" className="text-[var(--color-accent)] underline">Refund & Cancellation Policy</a>.</li>
        </ul>
      </section>
    </PolicyShell>
  );
}