import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";

export type LoginIdentifierStepProps = {
  value: string;
  error: string | null;
  isRequesting: boolean;
  /** Providers the shop has set up; none hides the "sign in with" block. */
  socialProviders: SocialAuthProvider[];
  isSocialReady: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onSocialSelect: (provider: SocialAuthProvider) => void;
};
