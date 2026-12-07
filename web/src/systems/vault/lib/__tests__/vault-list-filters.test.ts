import type { Filter } from "@compozy/ui";
import { describe, expect, it, vi } from "vitest";

import {
  applyVaultFilterChips,
  buildVaultFilterFields,
  vaultFiltersToChips,
} from "../vault-list-filters";

/** The daemon's `supportedNamespaces` (internal/vault/types.go). */
const DAEMON_NAMESPACES = [
  "automation",
  "extensions",
  "hooks",
  "mcp",
  "observability",
  "profiles",
  "providers",
  "sessions",
];

describe("vault-list-filters", () => {
  it("Should expose one namespace select field with every daemon namespace", () => {
    const fields = buildVaultFilterFields();
    expect(fields).toHaveLength(1);
    const [field] = fields;
    expect(field).toMatchObject({ key: "namespace", type: "select" });
    const values = "options" in field ? (field.options ?? []).map(option => option.value) : [];
    expect(values).toEqual(DAEMON_NAMESPACES);
  });

  it("Should emit no chips when the namespace filter is 'all'", () => {
    expect(vaultFiltersToChips({ namespace: "all" })).toEqual([]);
  });

  it("Should emit an is-chip for a concrete namespace", () => {
    const chips = vaultFiltersToChips({ namespace: "sessions" });
    expect(chips).toEqual([
      { id: "vault-filter-namespace", field: "namespace", operator: "is", values: ["sessions"] },
    ]);
  });

  it.each(DAEMON_NAMESPACES)("Should map a %s namespace chip back to setNamespace", namespace => {
    const onNamespaceChange = vi.fn();
    const chips: Filter<string>[] = [
      { id: "vault-filter-namespace", field: "namespace", operator: "is", values: [namespace] },
    ];
    applyVaultFilterChips(chips, { onNamespaceChange });
    expect(onNamespaceChange).toHaveBeenCalledWith(namespace);
  });

  it("Should reset to 'all' when the namespace chip is cleared or invalid", () => {
    const onNamespaceChange = vi.fn();
    applyVaultFilterChips([], { onNamespaceChange });
    expect(onNamespaceChange).toHaveBeenLastCalledWith("all");

    applyVaultFilterChips([{ id: "x", field: "namespace", operator: "is", values: ["nope"] }], {
      onNamespaceChange,
    });
    expect(onNamespaceChange).toHaveBeenLastCalledWith("all");
  });
});
