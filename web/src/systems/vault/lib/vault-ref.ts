import type { VaultNamespace } from "../types";

/**
 * Builds `vault:<namespace>/<path>` from the create editor's two parts, or ""
 * until both are present. The path is only trimmed, like `vault.NormalizeRef`;
 * the daemon stays the authority on path grammar.
 */
export function composeVaultRef(namespace: VaultNamespace | "", path: string): string {
  const trimmedPath = path.trim();
  if (namespace === "" || trimmedPath === "") return "";
  return `vault:${namespace}/${trimmedPath}`;
}
