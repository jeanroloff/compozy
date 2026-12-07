import { AlertCircle, KeyRound } from "@compozy/ui/icons";

import {
  Alert,
  AlertActions,
  AlertDescription,
  Disclosure,
  Input,
  MonoId,
  NativeSelect,
  NativeSelectOption,
  RequiredMark,
  SecretField,
  Switch,
} from "@compozy/ui";

import type { VaultDraft, VaultEditorState } from "../hooks/use-vault-page";
import { composeVaultRef } from "../lib/vault-ref";
import { parseVaultNamespaceFilter } from "../lib/vault-route-search";
import { VAULT_NAMESPACES, type VaultNamespace } from "../types";
import { ModalSettingsFieldRow, SettingsEditorDialog } from "@/systems/settings";

/** Typical names from the Vault docs; the Name placeholder follows the chosen namespace. */
const NAME_EXAMPLES: Record<VaultNamespace, string> = {
  automation: "deploy-webhook/signing-secret",
  extensions: "slack/app-token",
  hooks: "post-task/GITHUB_TOKEN",
  mcp: "global/github/env/GITHUB_TOKEN",
  observability: "newrelic-license",
  profiles: "studio/providers/openrouter/api-key",
  providers: "openai/api-key",
  sessions: "sess_123/github-token",
};

interface VaultEditorProps {
  editor: VaultEditorState;
  isSaving: boolean;
  canSave: boolean;
  error: string | null;
  /** The composed ref already exists, so saving rotates its stored value. */
  refExists: boolean;
  onChange: (updater: (draft: VaultDraft) => VaultDraft) => void;
  onClose: () => void;
  onSave: () => void;
}

export function VaultEditor({
  editor,
  isSaving,
  canSave,
  error,
  refExists,
  onChange,
  onClose,
  onSave,
}: VaultEditorProps) {
  if (editor.mode === "closed") {
    return null;
  }

  const draft = editor.draft;
  const savedAs = composeVaultRef(draft.namespace, draft.path);

  return (
    <SettingsEditorDialog
      open
      mode="create"
      icon={KeyRound}
      size="sm"
      title="New secret"
      slug="vault"
      description="Save an API key or token. Agents and extensions use it by name."
      hint="You won't be able to see this value again after saving."
      error={error}
      canSave={canSave}
      isSaving={isSaving}
      saveLabel="Save secret"
      onSave={onSave}
      onOpenChange={next => {
        if (!next) onClose();
      }}
    >
      <div className="flex flex-col gap-4.5">
        <ModalSettingsFieldRow
          label={
            <>
              Namespace
              <RequiredMark />
            </>
          }
          help="The part of CompozyOS that uses this secret. It starts the saved name, as in vault:providers/openai/api-key."
          helpLabel="About namespace"
          data-testid="settings-vault-editor-namespace"
          control={
            <NativeSelect
              className="w-52 font-mono"
              value={draft.namespace}
              onChange={event =>
                onChange(current => ({
                  ...current,
                  namespace: parseVaultNamespaceFilter(event.target.value) ?? "",
                }))
              }
              data-testid="settings-vault-editor-namespace-input"
            >
              <NativeSelectOption value="" disabled>
                Choose a namespace
              </NativeSelectOption>
              {VAULT_NAMESPACES.map(namespace => (
                <NativeSelectOption key={namespace} value={namespace}>
                  {namespace}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          }
        />
        <ModalSettingsFieldRow
          label={
            <>
              Name
              <RequiredMark />
            </>
          }
          help="The rest of the saved name, such as openai/api-key. Separate parts with a slash. Start each part with a letter or digit and use only letters, digits, dots, underscores, or hyphens. Keep the first part lowercase."
          helpLabel="About name"
          description={
            savedAs ? (
              <span data-testid="settings-vault-editor-ref-preview">
                Saved as <MonoId preserveCase value={savedAs} />
              </span>
            ) : undefined
          }
          data-testid="settings-vault-editor-ref"
          control={
            <Input
              className="w-full font-mono"
              value={draft.path}
              onChange={event => onChange(current => ({ ...current, path: event.target.value }))}
              placeholder={
                draft.namespace === "" ? NAME_EXAMPLES.providers : NAME_EXAMPLES[draft.namespace]
              }
              data-testid="settings-vault-editor-ref-input"
            />
          }
        />
        {refExists ? (
          <Alert variant="warning" data-testid="settings-vault-editor-overwrite">
            <AlertCircle className="size-4" />
            <AlertDescription>
              A secret with this name already exists. Saving replaces its value everywhere it's
              used.
            </AlertDescription>
            <AlertActions>
              <label className="flex items-center gap-2 text-form-label text-muted-foreground">
                <Switch
                  checked={draft.overwriteConfirmed}
                  data-testid="settings-vault-editor-overwrite-confirm"
                  onCheckedChange={next =>
                    onChange(current => ({ ...current, overwriteConfirmed: next === true }))
                  }
                />
                Replace it
              </label>
            </AlertActions>
          </Alert>
        ) : null}
        <SecretField
          id="settings-vault-editor-secret-value"
          label="Secret value"
          placeholder="Paste the secret value"
          required
          saving={isSaving}
          testIdPrefix="settings-vault-editor-secret-value"
          value={draft.secretValue}
          onValueChange={next => onChange(current => ({ ...current, secretValue: next }))}
        />
        <Disclosure
          data-testid="settings-vault-editor-more"
          label="More options"
          contentProps={{ className: "pt-3" }}
        >
          <ModalSettingsFieldRow
            label="Label (optional)"
            data-testid="settings-vault-editor-kind"
            control={
              <Input
                className="w-48"
                value={draft.kind}
                onChange={event => onChange(current => ({ ...current, kind: event.target.value }))}
                placeholder="api_key"
                data-testid="settings-vault-editor-kind-input"
              />
            }
          />
        </Disclosure>
      </div>
    </SettingsEditorDialog>
  );
}
