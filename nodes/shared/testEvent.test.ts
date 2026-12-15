import { describe, expect, it } from "vitest";
import { shouldIgnoreTestEvent } from "./testEvent";
import { ZapApiTrigger } from "../ZapApiTrigger/ZapApiTrigger.node";

const testPayload = (automatic?: boolean) => ({
  event: "instance.test",
  instanceId: "inst_1",
  data: { message: "ZAP API webhook test", ...(automatic ? { automatic: true } : {}) },
});

describe("instance.test does not run the user's workflow unless they asked for it", () => {
  it("automatic probe (data.automatic field) is ignored even with instance.test selected", () => {
    expect(shouldIgnoreTestEvent(testPayload(true), {}, ["instance.test", "message.received"])).toBe(true);
  });
  it("automatic probe (X-Zap-Probe header) is ignored", () => {
    expect(shouldIgnoreTestEvent(testPayload(), { "x-zap-probe": "1" }, ["instance.test"])).toBe(true);
  });
  it("manual test is ignored when instance.test is not selected", () => {
    expect(shouldIgnoreTestEvent(testPayload(), {}, ["message.received"])).toBe(true);
  });
  it("manual test runs the workflow when instance.test is selected", () => {
    expect(shouldIgnoreTestEvent(testPayload(), {}, ["instance.test"])).toBe(false);
  });
  it("a real event is never ignored", () => {
    expect(shouldIgnoreTestEvent({ event: "message.received", data: { automatic: true } }, { "x-zap-probe": "1" }, [])).toBe(false);
  });
  it("an empty or odd body is not ignored (nothing is swallowed by mistake)", () => {
    expect(shouldIgnoreTestEvent(undefined, {}, [])).toBe(false);
    expect(shouldIgnoreTestEvent("text", {}, [])).toBe(false);
  });
});

describe("the trigger applies the rule after checking the signature", () => {
  it("webhook() answers without workflowData for the automatic probe", async () => {
    const ctx = {
      getNodeParameter: (n: string) => (n === "verifySignature" ? false : ["message.received"]),
      getBodyData: () => testPayload(true),
      getHeaderData: () => ({ "x-zap-probe": "1" }),
      helpers: { returnJsonArray: (x: unknown) => x },
    };
    const r = await new ZapApiTrigger().webhook.call(ctx as never);
    expect(r.workflowData).toBeUndefined();
  });
  it("a probe with an invalid signature gets 401, not the rule's 'ok'", async () => {
    let status = 0;
    const ctx = {
      getNodeParameter: (n: string) => (n === "verifySignature" ? true : ["message.received"]),
      getBodyData: () => testPayload(true),
      getHeaderData: () => ({ "x-zap-probe": "1", "x-zapapi-signature-256": "sha256=wrong" }),
      getWorkflowStaticData: () => ({ secret: "test-secret" }),
      getRequestObject: () => ({}),
      getResponseObject: () => ({ status: (c: number) => ((status = c), { send: () => undefined }) }),
      helpers: { returnJsonArray: (x: unknown) => x },
    };
    const r = await new ZapApiTrigger().webhook.call(ctx as never);
    expect(status).toBe(401);
    expect(r).toEqual({ noWebhookResponse: true });
  });
  it("a real event goes on to the workflow", async () => {
    const ctx = {
      getNodeParameter: (n: string) => (n === "verifySignature" ? false : ["message.received"]),
      getBodyData: () => ({ event: "message.received" }),
      getHeaderData: () => ({}),
      helpers: { returnJsonArray: (x: unknown) => x },
    };
    const r = await new ZapApiTrigger().webhook.call(ctx as never);
    expect(r.workflowData).toBeDefined();
  });
});
