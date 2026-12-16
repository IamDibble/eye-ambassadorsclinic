import type { Metadata } from "next";
import { PageHero } from "@/components/PageHero";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Eye Ambassadors Clinic collects and uses your information.",
};

// TODO(client): review with Eye Ambassadors; adjust for the Nigeria Data Protection Act 2023 as needed.
export default function PrivacyPage() {
  return (
    <>
      <PageHero label="Policies" title="Privacy Policy" crumbs={[{ label: "Privacy" }]} />
      <section className="section">
        <div className="prose">
          <p>
            {site.name} (&ldquo;we&rdquo;) respects your privacy. This page explains what we collect through this
            website and how we use it.
          </p>
          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>Orders:</strong> your name, email, phone number, delivery address and order details.
            </li>
            <li>
              <strong>Prescriptions:</strong> if you upload one at checkout, we store it privately so our clinicians can
              make your lenses. Only authorised clinic staff can view it.
            </li>
            <li>
              <strong>Payments:</strong> handled by Paystack. We receive confirmation of payment but never your card
              details.
            </li>
            <li>
              <strong>Appointment requests:</strong> the booking form opens WhatsApp on your device; nothing is stored on
              this website.
            </li>
            <li>
              <strong>Your cart:</strong> stored only in your own browser until you check out.
            </li>
          </ul>
          <h2>How we use it</h2>
          <p>
            We use your information only to process and deliver your order, provide eye care, and contact you about
            your order or appointment. We do not sell your information.
          </p>
          <h2>Your choices</h2>
          <p>
            You can ask us to see, correct or delete the personal information we hold about you by calling{" "}
            {site.phones[0].display} or visiting the clinic.
          </p>
        </div>
      </section>
    </>
  );
}
