import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";

export type LoginSocialButtonsProps = {
  providers: SocialAuthProvider[];
  /** Off until the nonce has arrived, since the provider's window must open within the click. */
  isReady: boolean;
  onSelect: (provider: SocialAuthProvider) => void;
};
