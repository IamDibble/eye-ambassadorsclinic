"use client";

import { useEffect, useRef, useState } from "react";
import { services } from "@/lib/content";
import { whatsappLink } from "@/lib/site";

/** Same flow as the original site: collects details and opens WhatsApp with a pre-filled message. */
export function BookingForm() {
  const [sent, setSent] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (dateRef.current) dateRef.current.min = new Date().toISOString().slice(0, 10);
  }, []);

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => String(f.get(k) ?? "").trim();
    const lines = [
      "Hello Dr. Aina, I would like to book an appointment at Eye Ambassadors.",
      "",
      `Name: ${get("fname")} ${get("lname")}`,
      `Phone: ${get("phone")}`,
      `Age Group: ${get("age")}`,
      `Service: ${get("service")}`,
      `Preferred Date: ${get("date")}`,
    ];
    if (get("notes")) lines.push(`Notes: ${get("notes")}`);
    window.open(whatsappLink(lines.join("\n")), "_blank", "noopener");
    setSent(true);
  }

  if (sent) {
    return (
      <div className="success-box" role="status">
        <p>✅ Appointment request ready!</p>
        <p>We&apos;ve opened WhatsApp with your details — tap send, and we&apos;ll confirm your slot shortly.</p>
        <button type="button" className="btn-outline btn-sm" style={{ marginTop: "1rem" }} onClick={() => setSent(false)}>
          Book another appointment
        </button>
      </div>
    );
  }

  return (
    <form className="form" onSubmit={onSubmit}>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="fname">First name</label>
          <input id="fname" name="fname" type="text" placeholder="Adaeze" required autoComplete="given-name" />
        </div>
        <div className="form-group">
          <label htmlFor="lname">Last name</label>
          <input id="lname" name="lname" type="text" placeholder="Okafor" required autoComplete="family-name" />
        </div>
      </div>
      <div className="form-group">
        <label htmlFor="phone">Phone / WhatsApp</label>
        <input id="phone" name="phone" type="tel" placeholder="+234 800 000 0000" required autoComplete="tel" />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label htmlFor="age">Age group</label>
          <select id="age" name="age" defaultValue="">
            <option value="">Select age group</option>
            <option>Child (Under 16)</option>
            <option>Young Adult (16–30)</option>
            <option>Adult (31–45)</option>
            <option>Senior (46+)</option>
          </select>
        </div>
        <div className="form-group">
          <label htmlFor="date">Preferred date</label>
          <input ref={dateRef} id="date" name="date" type="date" />
        </div>
      </div>
      <div className="form-group">
        <label htmlFor="service">Service needed</label>
        <select id="service" name="service" defaultValue="" required>
          <option value="" disabled>
            Select a service
          </option>
          {services.map((s) => (
            <option key={s.slug}>{s.name}</option>
          ))}
          <option>Not Sure — Need Advice</option>
        </select>
      </div>
      <div className="form-group">
        <label htmlFor="notes">Additional notes</label>
        <textarea
          id="notes"
          name="notes"
          placeholder="Any symptoms, concerns, or previous prescription details..."
        />
      </div>
      <button type="submit" className="btn-navy" style={{ alignSelf: "flex-start" }}>
        Confirm appointment on WhatsApp →
      </button>
    </form>
  );
}
