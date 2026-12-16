import type { ReactNode } from "react";

const icon = (children: ReactNode) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="#4A90E2" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
    {children}
  </svg>
);

export const services: {
  slug: string;
  name: string;
  summary: string;
  details: string[];
  icon: ReactNode;
}[] = [
  {
    slug: "eye-exam",
    name: "Comprehensive Eye Exam",
    summary:
      "Full assessment of your visual health using ophthalmoscope and retinoscope. We check refractive errors, eye diseases, and overall eye health.",
    details: [
      "Vision and refractive error testing",
      "Examination of the front and back of the eye",
      "Screening for common eye conditions",
      "Clear explanation of findings and next steps",
    ],
    icon: icon(
      <>
        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
        <circle cx="12" cy="12" r="3" />
      </>,
    ),
  },
  {
    slug: "refraction",
    name: "Refraction Test",
    summary:
      "Precise measurement of your prescription for corrective lenses — glasses or contact lenses for distance, reading, or progressive wear.",
    details: [
      "Prescription for glasses and contact lenses",
      "Distance, reading and progressive needs",
      "Prescription you can use in our online shop",
    ],
    icon: icon(
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M8 14s1.5 2 4 2 4-2 4-2" />
        <line x1="9" y1="9" x2="9.01" y2="9" />
        <line x1="15" y1="9" x2="15.01" y2="9" />
      </>,
    ),
  },
  {
    slug: "glaucoma",
    name: "Glaucoma Management",
    summary:
      "Early detection and ongoing management of glaucoma — one of the leading causes of preventable blindness in Nigeria.",
    details: [
      "Screening for early signs of glaucoma",
      "Ongoing monitoring and management plans",
      "Referral to specialists when needed",
    ],
    icon: icon(<path d="M22 12h-4l-3 9L9 3l-3 9H2" />),
  },
  {
    slug: "cataract",
    name: "Cataract Screening",
    summary:
      "Clinical assessment for early signs of cataract formation. Timely detection enables better outcomes and appropriate referral.",
    details: ["Assessment of lens clarity", "Advice on managing early cataract", "Referral for surgery when appropriate"],
    icon: icon(
      <>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.35-4.35" />
      </>,
    ),
  },
  {
    slug: "contact-lenses",
    name: "Contact Lens Fitting",
    summary:
      "Professional fitting and supply of contact lenses. First-time wearers guided through fitting and care from start to finish.",
    details: [
      "Fitting for daily, monthly and toric lenses",
      "Insertion, removal and hygiene training",
      "Re-orders available in our online shop",
    ],
    icon: icon(
      <>
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="4" />
        <line x1="4.93" y1="4.93" x2="9.17" y2="9.17" />
        <line x1="14.83" y1="14.83" x2="19.07" y2="19.07" />
        <line x1="14.83" y1="9.17" x2="19.07" y2="4.93" />
        <line x1="4.93" y1="19.07" x2="9.17" y2="14.83" />
      </>,
    ),
  },
  {
    slug: "optical-boutique",
    name: "Optical Boutique",
    summary:
      "A curated selection of high-quality frames for every face and style. Browse in-clinic or shop online with delivery anywhere in Nigeria.",
    details: [
      "Frames for every age, face shape and budget",
      "Prescription, blue-light and sun lenses",
      "Online ordering with nationwide delivery",
    ],
    icon: icon(
      <>
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </>,
    ),
  },
];

export const galleryItems = [
  { src: "/images/gallery-1.jpg", label: "Consultation Room", alt: "Dr. Aina consulting with patients", w: 848, h: 1236 },
  { src: "/images/gallery-2.jpg", label: "CEO of Eye Ambassadors Clinic", alt: "Dr. Peter Aina, CEO of Eye Ambassadors Clinic", w: 720, h: 978 },
  { src: "/images/gallery-3.jpg", label: "Reception Desk", alt: "Reception desk at Eye Ambassadors Clinic", w: 720, h: 690 },
  { src: "/images/gallery-4.jpg", label: "Examination Equipment", alt: "Trial lens set used for eye examinations", w: 848, h: 1264 },
  { src: "/images/gallery-5.jpg", label: "Optical Boutique", alt: "Frame display wall in the optical boutique", w: 1280, h: 887 },
  { src: "/images/gallery-6.jpg", label: "Doctor's Office", alt: "Dr. Aina's office at the clinic in Ayetoro, Epe", w: 1280, h: 720 },
];

export const articles = [
  {
    tag: "Aerospace & Vision Science",
    text: "Research from aerospace medicine is helping scientists better understand how space conditions affect human vision and eye health.",
    href: "https://www.linkedin.com/posts/drpeteraina_eyenews-nasa-aerospace-activity-6574900534862458880-Vvfd",
    cta: "Explore Article",
  },
  {
    tag: "Robotics in Eye Care",
    text: "Modern robotic systems are transforming ophthalmology through greater surgical precision, faster recovery, and improved patient outcomes.",
    href: "https://www.linkedin.com/posts/drpeteraina_robots-eyetech-ocularpharmacology-activity-6619089236924735488-xai4",
    cta: "Read Insights",
  },
  {
    tag: "Augmented Reality & Future Vision",
    text: "Augmented Reality technologies are opening new possibilities in patient care, visual rehabilitation, and advanced medical training.",
    href: "https://www.linkedin.com/posts/drpeteraina_ar-eyetech-ar-activity-6644519860527218689-Fuzg",
    cta: "Discover More",
  },
];

export const socialPosts = [
  {
    href: "https://www.instagram.com/p/DYph9HygvAl/",
    image: "/images/social-1.jpg",
    alt: "Do you know the difference between short-sightedness and long-sightedness?",
    caption:
      "Many people confuse short-sightedness with long-sightedness, but understanding the difference can help you protect your vision early 👁️.",
  },
  {
    href: "https://www.instagram.com/p/DYpki8kggmg/",
    image: "/images/social-2.jpg",
    alt: "5 signs you may need glasses",
    caption:
      "Squinting at your phone? Getting frequent headaches? Struggling to see clearly at night? 👓 These could be signs that your eyes need help.",
  },
  {
    href: "https://www.instagram.com/p/DYplbdQgppD/",
    image: "/images/social-3.jpg",
    alt: "5 everyday habits hurting your eyes",
    caption:
      "Most people damage their eyes daily without realizing it. From endless screen time to poor lighting and simple habits like rubbing your eyes.",
  },
];

export const eyeTips = [
  {
    title: "Follow the 20-20-20 rule",
    text: "On screens all day? Every 20 minutes, look at something about 20 feet away for 20 seconds to relax your focusing muscles.",
  },
  {
    title: "Protect your eyes from the sun",
    text: "Strong sunlight can harm your eyes over time. Choose sunglasses that block 100% of UVA and UVB (UV400).",
  },
  {
    title: "Don't rub your eyes",
    text: "Rubbing can irritate the eye and spread germs. If your eyes itch or feel gritty often, have them checked.",
  },
  {
    title: "Get checked even when you see well",
    text: "Conditions like glaucoma can damage sight before you notice any symptoms. Regular eye exams catch problems early.",
  },
];
