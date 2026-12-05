import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";

export type LoginSocialButtonsProps = {
  providers: SocialAuthProvider[];
  /**
   * Providers whose window can open within the click: Google once the nonce has arrived, Facebook
   * once its SDK is initialised. The other buttons are disabled.
   */
  readyProviders: SocialAuthProvider[];
  onSelect: (provider: SocialAuthProvider) => void;
};
