import { site, whatsappLink } from "@/lib/site";
import { PinIcon, WhatsAppIcon } from "./Icons";

export function ContactPanel() {
  return (
    <div>
      <div className="contact-block">
        <p className="contact-lbl">Location</p>
        <p className="contact-val">
          {site.address.line1}
          <br />
          {site.address.line2}
          <br />
          {site.address.city}
          <br />
          <small style={{ color: "var(--muted)", fontSize: "0.82rem" }}>{site.address.landmark}</small>
        </p>
      </div>
      <div className="contact-block">
        <p className="contact-lbl">Phone</p>
        <p className="contact-val">
          {site.phones.map((p) => (
            <span key={p.tel}>
              <a href={`tel:${p.tel}`}>{p.display}</a>
              <br />
            </span>
          ))}
        </p>
      </div>
      <div className="contact-block">
        <p className="contact-lbl">Opening Hours</p>
        <div className="hours-table">
          {site.hours.map((h) => (
            <span className="hours-row" key={h.days}>
              <span>{h.days}</span>
              <span className="hours-time" style={h.time === "Closed" ? { color: "var(--muted)" } : undefined}>
                {h.time}
              </span>
            </span>
          ))}
        </div>
      </div>
      <div className="contact-actions">
        <a href={whatsappLink()} className="wa-btn" target="_blank" rel="noopener noreferrer">
          <WhatsAppIcon />
          Chat on WhatsApp
        </a>
        <a href={site.mapsUrl} className="map-btn" target="_blank" rel="noopener noreferrer">
          <PinIcon />
          Get Directions on Google Maps
        </a>
      </div>
    </div>
  );
}
