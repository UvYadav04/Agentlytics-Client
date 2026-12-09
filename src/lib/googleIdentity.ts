import { GOOGLE_CLIENT_ID } from "@/lib/config";

export type GoogleCredentialResponse = {
  credential: string;
};

type GoogleAccountsId = {
  initialize: (config: {
    client_id: string;
    callback: (response: GoogleCredentialResponse) => void;
    auto_select?: boolean;
    cancel_on_tap_outside?: boolean;
    itp_support?: boolean;
    use_fedcm_for_prompt?: boolean;
    context?: "signin" | "signup" | "use";
  }) => void;
  renderButton: (parent: HTMLElement, options: Record<string, unknown>) => void;
  prompt: (momentListener?: (notification: unknown) => void) => void;
  cancel: () => void;
  disableAutoSelect?: () => void;
};

declare global {
  interface Window {
    google?: {
      accounts: {
        id: GoogleAccountsId;
      };
    };
  }
}

let initializedClientId: string | null = null;
let activeCredentialHandler: ((response: GoogleCredentialResponse) => void) | null = null;

export function ensureGoogleIdentityInitialized(
  onCredential: (response: GoogleCredentialResponse) => void
): boolean {
  activeCredentialHandler = onCredential;

  if (typeof window === "undefined" || !window.google?.accounts?.id || !GOOGLE_CLIENT_ID) {
    return false;
  }

  if (initializedClientId !== GOOGLE_CLIENT_ID) {
    window.google.accounts.id.initialize({
      client_id: GOOGLE_CLIENT_ID,
      callback: (response) => {
        activeCredentialHandler?.(response);
      },
      auto_select: false,
      cancel_on_tap_outside: false,
      itp_support: true,
      use_fedcm_for_prompt: true,
      context: "signin",
    });
    initializedClientId = GOOGLE_CLIENT_ID;
  }

  return true;
}

export function resetGoogleIdentityStateForTests() {
  initializedClientId = null;
  activeCredentialHandler = null;
}
