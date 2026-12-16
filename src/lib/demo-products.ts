import type { LensOption, Product } from "./types";

/**
 * Sample catalogue. Used as a read-only preview when Supabase isn't configured, and
 * mirrored in supabase/seed.sql. Names, prices and photos are placeholders —
 * the clinic replaces them from the admin dashboard.
 */

const FRAME_LENSES: LensOption[] = [
  { name: "Frame only (no lenses)", price: 0, rx: false },
  { name: "Single-vision prescription lenses", price: 15000, rx: true },
  { name: "Blue-light prescription lenses", price: 22000, rx: true },
  { name: "Progressive (multifocal) lenses", price: 45000, rx: true },
];

const KIDS_LENSES: LensOption[] = [
  { name: "Frame only (no lenses)", price: 0, rx: false },
  { name: "Single-vision prescription lenses", price: 12000, rx: true },
];

type Seed = Omit<Product, "is_active" | "sort_order" | "compare_at_price"> &
  Partial<Pick<Product, "compare_at_price">>;

const seeds: Seed[] = [
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000001",
    slug: "aina-classic-round",
    name: "Aina Classic Round",
    category: "frames",
    description:
      "A timeless round acetate frame with keyhole bridge and comfortable spring hinges. Flatters oval and square faces and works beautifully with every lens type.",
    price: 28000,
    images: ["/products/round-black.png"],
    lens_options: FRAME_LENSES,
    requires_prescription: false,
    stock: 12,
    is_featured: true,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000002",
    slug: "lagoon-octagon-metal",
    name: "Lagoon Octagon Metal",
    category: "frames",
    description:
      "A lightweight silver metal frame with a bold octagonal shape and adjustable nose pads. Pairs perfectly with our blue-light lenses for long screen days.",
    price: 32000,
    images: ["/images/eyewear-2.jpg"],
    lens_options: FRAME_LENSES,
    requires_prescription: false,
    stock: 8,
    is_featured: true,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000003",
    slug: "epe-titanium-rectangle",
    name: "Epe Titanium Rectangle",
    category: "frames",
    description:
      "Featherlight titanium in a clean rectangular shape. Hypoallergenic, corrosion-resistant and built for everyday professional wear.",
    price: 45000,
    images: ["/products/rectangle-navy.png"],
    lens_options: FRAME_LENSES,
    requires_prescription: false,
    stock: 6,
    is_featured: false,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000004",
    slug: "marina-cat-eye",
    name: "Marina Cat-Eye",
    category: "frames",
    description:
      "A tortoiseshell cat-eye frame with a gently lifted brow line. Elegant, light and comfortable from morning to night.",
    price: 30000,
    compare_at_price: 34000,
    images: ["/products/cateye-tortoise.png"],
    lens_options: FRAME_LENSES,
    requires_prescription: false,
    stock: 5,
    is_featured: true,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000005",
    slug: "kids-flex-frame",
    name: "Kids Flex Frame",
    category: "frames",
    description:
      "A bendable, near-unbreakable TR90 frame sized for children aged 5–12, with a soft strap included for active days.",
    price: 18000,
    images: ["/products/kids-blue.png"],
    lens_options: KIDS_LENSES,
    requires_prescription: false,
    stock: 10,
    is_featured: false,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000006",
    slug: "polarised-aviator",
    name: "Polarised Aviator Sunglasses",
    category: "sunglasses",
    description:
      "Classic metal aviators with polarised, 100% UV400 lenses that cut glare from roads and water. Includes a hard case and cleaning cloth.",
    price: 25000,
    images: ["/products/aviator-gold.png"],
    lens_options: [],
    requires_prescription: false,
    stock: 15,
    is_featured: true,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000007",
    slug: "everyday-wayfarer-sunglasses",
    name: "Everyday Wayfarer Sunglasses",
    category: "sunglasses",
    description:
      "A bold, go-with-everything square sunglass with UV400 protection. Comfortable acetate frame for daily wear.",
    price: 22000,
    images: ["/products/wayfarer-black.png"],
    lens_options: [],
    requires_prescription: false,
    stock: 20,
    is_featured: false,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000008",
    slug: "blue-light-screen-glasses",
    name: "Blue-Light Screen Glasses",
    category: "sunglasses",
    description:
      "Non-prescription glasses with a blue-light filtering, anti-reflective coating. Reduce glare and eye strain from phones, laptops and TV.",
    price: 15000,
    images: ["/products/bluelight-clear.png"],
    lens_options: [],
    requires_prescription: false,
    stock: 25,
    is_featured: true,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000009",
    slug: "daily-disposable-lenses-30",
    name: "Daily Disposable Lenses — 30 pack",
    category: "contact-lenses",
    description:
      "Fresh, comfortable lenses every day with no cleaning needed. Ideal for first-time wearers. One box per eye (30 lenses).",
    price: 18500,
    images: ["/products/lenses-daily.png"],
    lens_options: [],
    requires_prescription: true,
    stock: 30,
    is_featured: false,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000010",
    slug: "monthly-soft-lenses-6",
    name: "Monthly Soft Lenses — 6 pack",
    category: "contact-lenses",
    description:
      "Breathable monthly lenses that stay moist all day. Six lenses per box — enough for one eye for six months.",
    price: 24000,
    images: ["/products/lenses-monthly.png"],
    lens_options: [],
    requires_prescription: true,
    stock: 18,
    is_featured: true,
  },
  {
    id: "7d1f3c2a-1b2c-4d5e-8f90-000000000011",
    slug: "toric-lenses-astigmatism-6",
    name: "Toric Lenses for Astigmatism — 6 pack",
    category: "contact-lenses",
    description:
      "Stable, crisp vision for astigmatism. Monthly replacement, six lenses per box. Requires a toric prescription from your optometrist.",
    price: 38000,
    images: ["/products/lenses-toric.png"],
    lens_options: [],
    requires_prescription: true,
    stock: 8,
    is_featured: false,
  },
];

export const DEMO_PRODUCTS: Product[] = seeds.map((p, i) => ({
  compare_at_price: null,
  ...p,
  is_active: true,
  sort_order: (i + 1) * 10,
}));
