// Suite: Vault route validation
// Invariant: a direct Vault selection survives route normalization as an exact, trimmed ref,
// and a namespace filter survives only when the daemon accepts that namespace.
// Boundary IN: TanStack Router search values.
// Boundary OUT: Vault page selection and API transport.
import { describe, expect, it } from "vitest";

import { validateVaultSearch } from "../vault-route-search";

describe("validateVaultSearch", () => {
  it("Should preserve a trimmed direct-selection ref alongside list controls", () => {
    expect(
      validateVaultSearch({
        namespace: "providers",
        q: "vault:providers/",
        ref: "  vault:providers/openai  ",
        view: "cards",
      })
    ).toEqual({
      namespace: "providers",
      q: "vault:providers/",
      ref: "vault:providers/openai",
      view: "cards",
    });
  });

  it.each([
    "automation",
    "extensions",
    "hooks",
    "mcp",
    "observability",
    "profiles",
    "providers",
    "sessions",
  ])("Should keep a %s namespace filter from the URL", namespace => {
    expect(validateVaultSearch({ namespace })).toMatchObject({ namespace });
  });

  it("Should drop a namespace the daemon does not accept", () => {
    expect(validateVaultSearch({ namespace: "editorial" })).toMatchObject({
      namespace: undefined,
    });
  });

  it("Should drop a blank direct-selection ref", () => {
    expect(validateVaultSearch({ ref: "   " })).toEqual({
      namespace: undefined,
      q: undefined,
      ref: undefined,
      view: undefined,
    });
  });
});
