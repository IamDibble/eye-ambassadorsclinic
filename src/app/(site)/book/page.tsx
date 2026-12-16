import type { Metadata } from "next";
import { BookingForm } from "@/components/BookingForm";
import { ContactPanel } from "@/components/ContactPanel";
import { PageHero } from "@/components/PageHero";

export const metadata: Metadata = {
  title: "Book an Appointment",
  description:
    "Book an eye exam, refraction test, glaucoma check or contact lens fitting with Dr. Peter Aina at Eye Ambassadors Clinic, Epe.",
};

export default function BookPage() {
  return (
    <>
      <PageHero
        label="Get In Touch"
        title="Book an Appointment"
        lead="Walk-ins are welcome, but booking ahead guarantees your slot. Fill the form or reach us directly."
        crumbs={[{ label: "Book an Appointment" }]}
      />
      <section className="section">
        <div className="contact-grid">
          <div>
            <BookingForm />
          </div>
          <ContactPanel />
        </div>
      </section>
    </>
  );
}
