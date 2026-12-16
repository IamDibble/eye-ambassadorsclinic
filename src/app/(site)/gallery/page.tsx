import type { Metadata } from "next";
import Link from "next/link";
import { Gallery } from "@/components/Gallery";
import { PageHero } from "@/components/PageHero";
import { galleryItems } from "@/lib/content";

export const metadata: Metadata = {
  title: "Inside the Clinic",
  description: "Take a look inside Eye Ambassadors Clinic in Ayetoro, Epe — our consultation rooms, equipment and optical boutique.",
};

export default function GalleryPage() {
  return (
    <>
      <PageHero
        label="Inside the Clinic"
        title="A Space Built for You"
        lead="Thoughtfully designed for comfort, clarity, and a premium experience from the moment you walk in."
        crumbs={[{ label: "Gallery" }]}
      />
      <section className="section bg-off">
        <Gallery items={galleryItems} />
        <div className="center" style={{ marginTop: "3rem" }}>
          <Link href="/contact" className="btn-navy">
            Find us in Ayetoro, Epe
          </Link>
        </div>
      </section>
    </>
  );
}
