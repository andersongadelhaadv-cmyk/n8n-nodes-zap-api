/**
 * ZAP-API test event (`instance.test`): sent by the dashboard's "Testar webhook"
 * (Test webhook) button and by the automatic probe that checks whether a paused
 * webhook is responding again.
 *
 * The automatic probe must never run the user's workflow: it only needs a 200.
 * The manual test runs the workflow only if `instance.test` is selected in Events.
 */
export const TEST_EVENT = "instance.test";

export function shouldIgnoreTestEvent(
  body: unknown,
  headers: Record<string, unknown>,
  selectedEvents: string[],
): boolean {
  const payload = (body ?? {}) as { event?: unknown; data?: { automatic?: unknown } };
  if (payload.event !== TEST_EVENT) return false;
  const isAutomatic = payload.data?.automatic === true || headers["x-zap-probe"] === "1";
  if (isAutomatic) return true;
  return !selectedEvents.includes(TEST_EVENT);
}
