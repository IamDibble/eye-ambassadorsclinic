export const site = {
  name: "Eye Ambassadors Clinic",
  shortName: "Eye Ambassadors",
  tagline: "Extraordinary Eye Experts",
  motto: "Your Vision Our Mission",
  description:
    "Eye Ambassadors Clinic — Dr. Peter Aina. Extraordinary eye care, designer eyewear, and community health education in Ayetoro, Epe, Lagos.",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://eyeambassadorsclinic.com").replace(/\/$/, ""),
  doctor: "Dr. Peter Aina",
  address: {
    line1: "6B De Square Complex",
    line2: "Ayetoro Road, Ayetoro",
    city: "Epe, Lagos 106101",
    landmark: "In-between Ayetoro Mosque and Sapphire Grill",
  },
  phones: [
    { display: "0813 337 4478", tel: "+2348133374478" },
    { display: "0708 434 3175", tel: "+2347084343175" },
  ],
  whatsapp: "2348133374478",
  mapsUrl: "https://maps.google.com/?q=Eye+Ambassadors+Clinic+Ayetoro+Epe+Lagos",
  instagram: "https://www.instagram.com/eyeambassadorsclinic/",
  linkedin: "https://www.linkedin.com/in/drpeteraina/",
  hours: [
    { days: "Monday – Friday", time: "8:00 AM – 6:00 PM" },
    { days: "Saturday", time: "10:00 AM – 4:00 PM" },
    { days: "Sunday", time: "Closed" },
  ],
} as const;

export const mainNav = [
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/vision-hub", label: "Vision Hub" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

/** A wa.me chat link. Defaults to the clinic's WhatsApp; pass a number (e.g. 2348012345678) to message a customer. */
export function whatsappLink(message?: string, number: string = site.whatsapp) {
  const base = `https://wa.me/${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
