import { describe, it, expect } from "vitest";
import crypto from "crypto";
import { verifySignature } from "./verifySignature";

function sign(body: string, secret: string): string {
  return "sha256=" + crypto.createHmac("sha256", secret).update(body).digest("hex");
}

describe("verifySignature", () => {
  const secret = "s3cr3t";
  const body = JSON.stringify({ event: "message.received", data: { x: 1 } });

  it("accepts a valid signature", () => {
    expect(verifySignature(body, secret, sign(body, secret))).toBe(true);
  });

  it("rejects an invalid signature", () => {
    expect(verifySignature(body, secret, sign(body, "other"))).toBe(false);
  });

  it("rejects a missing/undefined header", () => {
    expect(verifySignature(body, secret, undefined)).toBe(false);
    expect(verifySignature(body, secret, "")).toBe(false);
  });

  it("rejects a value without the sha256= prefix", () => {
    const hex = crypto.createHmac("sha256", secret).update(body).digest("hex");
    expect(verifySignature(body, secret, hex)).toBe(false);
  });

  it("does not throw on different lengths (timingSafe guard)", () => {
    expect(verifySignature(body, secret, "sha256=abc")).toBe(false);
  });
});
