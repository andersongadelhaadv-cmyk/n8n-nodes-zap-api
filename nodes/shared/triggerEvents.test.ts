import { describe, expect, it } from "vitest";
import { ZapApiTrigger } from "../ZapApiTrigger/ZapApiTrigger.node";

function events(): string[] {
  const field = new ZapApiTrigger().description.properties.find((p) => p.name === "events");
  return ((field?.options ?? []) as Array<{ value: string }>).map((o) => o.value);
}

describe("events the trigger lets you choose", () => {
  it("includes instance.logged_out (WhatsApp was disconnected from the phone)", () => {
    expect(events()).toContain("instance.logged_out");
  });

  it("does not repeat an event in the list", () => {
    const list = events();
    expect(new Set(list).size).toBe(list.length);
  });
});
