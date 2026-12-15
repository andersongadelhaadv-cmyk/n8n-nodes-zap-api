import type { ILoadOptionsFunctions, INodePropertyOptions } from "n8n-workflow";

/**
 * Fills the instance dropdown by calling GET {baseUrl}/instances with the
 * credential. Shared by the ZapApi and ZapApiTrigger nodes.
 *
 * The API returns { instances: [{ id, instanceId, displayName, ... }] }. The
 * `value` is the public `instanceId` (inst_...), which is the `:id` expected
 * by the /instances/:id/* routes.
 */
export const AVISO_SEM_CREDENCIAL: INodePropertyOptions = {
  name: "Select a Credential Above, Then Close and Reopen This Node",
  value: "",
};

export async function getInstances(
  this: ILoadOptionsFunctions
): Promise<INodePropertyOptions[]> {
  // When the node is added, n8n requests the list BEFORE the credential is set
  // and does not request it again afterwards (getCredentials throws "Node does
  // not have any credentials set" and the UI only shows "Error fetching options").
  // Instead of that silent error, the list explains what to do.
  let creds;
  try {
    creds = await this.getCredentials("zapApiApi");
  } catch {
    return [AVISO_SEM_CREDENCIAL];
  }
  const res = (await this.helpers.httpRequestWithAuthentication.call(this, "zapApiApi", {
    method: "GET",
    baseURL: creds.baseUrl as string,
    url: "/instances",
    json: true,
  })) as unknown;

  // Cobre array direto, { instances: [...] } e { data: [...] }.
  const list = (
    Array.isArray(res)
      ? res
      : ((res as { instances?: unknown[]; data?: unknown[] })?.instances ??
        (res as { data?: unknown[] })?.data ??
        [])
  ) as Array<{ instanceId?: string; id?: string; displayName?: string; status?: string }>;

  return list.map((i) => ({
    name: rotuloDaInstancia(i),
    value: (i.instanceId || i.id) as string,
  }));
}

/** Label in the list; a suspended or cancelled instance says so in its label (sending through it fails). */
export function rotuloDaInstancia(i: { instanceId?: string; id?: string; displayName?: string; status?: string }): string {
  const nome = (i.displayName || i.instanceId || i.id || "") as string;
  if (i.status === "suspended") return `${nome} (suspended)`;
  if (i.status === "cancelled") return `${nome} (cancelled)`;
  return nome;
}
