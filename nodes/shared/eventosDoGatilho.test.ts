import { describe, expect, it } from "vitest";
import { ZapApiTrigger } from "../ZapApiTrigger/ZapApiTrigger.node";

function eventos(): string[] {
  const campo = new ZapApiTrigger().description.properties.find((p) => p.name === "events");
  return ((campo?.options ?? []) as Array<{ value: string }>).map((o) => o.value);
}

describe("eventos que o gatilho deixa escolher", () => {
  it("inclui instance.logged_out (o WhatsApp foi desconectado pelo celular)", () => {
    expect(eventos()).toContain("instance.logged_out");
  });

  it("não repete evento na lista", () => {
    const lista = eventos();
    expect(new Set(lista).size).toBe(lista.length);
  });
});
