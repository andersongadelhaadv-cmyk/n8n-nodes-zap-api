/**
 * ZAP-API test event (`instance.test`): sent by the dashboard's "Testar webhook"
 * (Test webhook) button and by the automatic probe that checks whether a paused
 * webhook is responding again.
 *
 * The automatic probe must never run the user's workflow: it only needs a 200.
 * The manual test runs the workflow only if `instance.test` is selected in Events.
 */
export const EVENTO_DE_TESTE = "instance.test";

export function ignorarEventoDeTeste(
  body: unknown,
  headers: Record<string, unknown>,
  eventosEscolhidos: string[],
): boolean {
  const corpo = (body ?? {}) as { event?: unknown; data?: { automatic?: unknown } };
  if (corpo.event !== EVENTO_DE_TESTE) return false;
  const automatico = corpo.data?.automatic === true || headers["x-zap-probe"] === "1";
  if (automatico) return true;
  return !eventosEscolhidos.includes(EVENTO_DE_TESTE);
}
