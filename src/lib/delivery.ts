import type { DeliveryMethod } from "./types";

/**
 * Delivery options shown at checkout. Fees are in naira.
 * TODO(client): confirm these fees with Eye Ambassadors before going live.
 */
export const DELIVERY_OPTIONS: {
  value: DeliveryMethod;
  label: string;
  detail: string;
  fee: number;
  needsAddress: boolean;
}[] = [
  {
    value: "pickup",
    label: "Pick up at the clinic",
    detail: "6B De Square Complex, Ayetoro Road, Epe — we'll call when it's ready.",
    fee: 0,
    needsAddress: false,
  },
  {
    value: "lagos",
    label: "Delivery within Lagos",
    detail: "Usually 1–3 working days after your order is ready.",
    fee: 3500,
    needsAddress: true,
  },
  {
    value: "nationwide",
    label: "Delivery outside Lagos",
    detail: "Nationwide courier, usually 3–7 working days after your order is ready.",
    fee: 6000,
    needsAddress: true,
  },
];

export function deliveryOption(method: DeliveryMethod) {
  return DELIVERY_OPTIONS.find((d) => d.value === method)!;
}

export const NIGERIAN_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT - Abuja", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];
