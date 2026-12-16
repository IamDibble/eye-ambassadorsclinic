import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { site } from "@/lib/site";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": ["MedicalBusiness", "Optician"],
  name: site.name,
  url: site.url,
  logo: `${site.url}/logo.png`,
  image: `${site.url}/images/gallery-5.jpg`,
  description:
    "Your Vision Our Mission. Comprehensive eye exams, refraction, glaucoma management, cataract screening, designer eyewear and contact lenses.",
  medicalSpecialty: "Optometry",
  address: {
    "@type": "PostalAddress",
    streetAddress: "6B De Square Complex, Ayetoro Road",
    addressLocality: "Ayetoro, Epe",
    addressRegion: "Lagos",
    postalCode: "106101",
    addressCountry: "NG",
  },
  telephone: site.phones[0].tel,
  openingHours: ["Mo-Fr 08:00-18:00", "Sa 10:00-16:00"],
  sameAs: [site.instagram, site.linkedin],
};

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <Header />
      <main id="main">{children}</main>
      <Footer />
      <Suspense fallback={null}>
        <RevealOnScroll />
      </Suspense>
    </>
  );
}
