import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";

export type LoginSocialStepProps = {
  provider: SocialAuthProvider;
  /** The provider answered and the session is being started; retry and back are hidden. */
  isSigningIn: boolean;
  onRetry: () => void;
  onBack: () => void;
};
