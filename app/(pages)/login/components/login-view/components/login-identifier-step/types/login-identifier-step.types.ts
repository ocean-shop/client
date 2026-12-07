import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";

export type LoginIdentifierStepProps = {
  value: string;
  error: string | null;
  isRequesting: boolean;
  /** Providers the shop has set up; none hides the "sign in with" block. */
  socialProviders: SocialAuthProvider[];
  /** Providers whose window can open right now; the others show a disabled button. */
  readySocialProviders: SocialAuthProvider[];
  onChange: (value: string) => void;
  onSubmit: () => void;
  onSocialSelect: (provider: SocialAuthProvider) => void;
};
