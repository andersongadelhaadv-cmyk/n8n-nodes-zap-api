import { describe, expect, it } from "vitest";
import { ZapApi } from "../ZapApi/ZapApi.node";
import { instanceLabel } from "./loadOptions";

const field = (name: string) => new ZapApi().description.properties.find((p) => p.name === name)!;

describe("ZAP-API node: n8n blocks an empty send before calling the API", () => {
  it("Text is required (the API used to answer 400 'body is required')", () => {
    expect(field("text").required).toBe(true);
  });
  it("Media URL is required for media types", () => {
    expect(field("mediaUrl").required).toBe(true);
  });
  it("Phone explains the format", () => {
    expect(field("phone").description).toMatch(/country code/);
  });
});

describe("instance list", () => {
  it("shows the name and flags suspended/cancelled", () => {
    expect(instanceLabel({ instanceId: "inst_1", displayName: "Office", status: "active" })).toBe("Office");
    expect(instanceLabel({ instanceId: "inst_1", displayName: "Office", status: "suspended" })).toBe("Office (suspended)");
    expect(instanceLabel({ instanceId: "inst_1", status: "cancelled" })).toBe("inst_1 (cancelled)");
  });
});

describe("instance list without a credential (first time the node is opened)", () => {
  it("returns guidance instead of an error", async () => {
    const { getInstances, NO_CREDENTIAL_OPTION } = await import("./loadOptions");
    const ctx = {
      getCredentials: async () => {
        throw new Error("Node does not have any credentials set");
      },
    };
    const r = await getInstances.call(ctx as never);
    expect(r).toEqual([NO_CREDENTIAL_OPTION]);
  });

  it("with a credential, an API error still surfaces (it is not swallowed)", async () => {
    const { getInstances } = await import("./loadOptions");
    const ctx = {
      getCredentials: async () => ({ baseUrl: "https://api.zap-api.tech/v1" }),
      helpers: {
        httpRequestWithAuthentication: {
          call: async () => {
            throw new Error("401");
          },
        },
      },
    };
    await expect(getInstances.call(ctx as never)).rejects.toThrow("401");
  });
});

describe("node links lead to a public, tracked page", () => {
  it("credential documentation needs no login and carries utm_source=n8n", async () => {
    const { ZapApiApi } = await import("../../credentials/ZapApiApi.credentials");
    const url = new ZapApiApi().documentationUrl;
    expect(url).not.toMatch(/\/dashboard/);
    expect(url).toMatch(/^https:\/\/zap-api\.tech\/integracoes\/n8n\?/);
    expect(new URL(url).searchParams.get("utm_source")).toBe("n8n");
  });
});
