import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { isValidWebhookSignature } from "./paystack";

const secret = "sk_test_example";
const body = JSON.stringify({ event: "charge.success", data: { reference: "EA-261216-ABCDEF12" } });
const sign = (raw: string, key = secret) => createHmac("sha512", key).update(raw).digest("hex");

describe("isValidWebhookSignature", () => {
  it("accepts Paystack's HMAC-SHA512 signature of the raw body", () => {
    expect(isValidWebhookSignature(body, sign(body), secret)).toBe(true);
  });

  it("rejects a missing, wrong, or re-keyed signature, or a changed body", () => {
    expect(isValidWebhookSignature(body, null, secret)).toBe(false);
    expect(isValidWebhookSignature(body, "", secret)).toBe(false);
    expect(isValidWebhookSignature(body, "abc123", secret)).toBe(false);
    expect(isValidWebhookSignature(body, sign(body, "sk_test_other"), secret)).toBe(false);
    expect(isValidWebhookSignature(body.replace("ABCDEF12", "ABCDEF13"), sign(body), secret)).toBe(false);
  });
});
