import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";
import type { ButtonVariant } from "@/app/ui/button/types/button.types";

export const LOGIN_SOCIAL_BUTTONS_DIVIDER_LABEL = "або увійдіть через";

export const LOGIN_SOCIAL_BUTTONS_LABELS: Record<SocialAuthProvider, string> = {
  google: "Продовжити з Google",
  facebook: "Продовжити з Facebook",
};

export const LOGIN_SOCIAL_BUTTONS_VARIANTS: Record<SocialAuthProvider, ButtonVariant> = {
  google: "outline",
  facebook: "unstyled",
};

export const LOGIN_SOCIAL_BUTTONS_PROVIDER_CLASS_NAMES: Record<SocialAuthProvider, string> = {
  google: "!border-[1.5px]",
  facebook:
    "border-[1.5px] border-facebook bg-facebook font-semibold text-on-facebook hover:border-facebook-dark hover:bg-facebook-dark",
};

export const LOGIN_SOCIAL_BUTTONS_CLASS_NAME = "flex flex-col gap-5 lg:gap-6";
export const LOGIN_SOCIAL_BUTTONS_DIVIDER_CLASS_NAME =
  "flex items-center gap-3 text-[13px] text-muted-light";
export const LOGIN_SOCIAL_BUTTONS_DIVIDER_LINE_CLASS_NAME = "h-px flex-1 bg-border-soft";
/** Stacked full-width buttons, as in the design. */
export const LOGIN_SOCIAL_BUTTONS_LIST_CLASS_NAME = "flex flex-col gap-2.5";
export const LOGIN_SOCIAL_BUTTONS_BUTTON_CLASS_NAME = "w-full whitespace-nowrap !px-3.5";
