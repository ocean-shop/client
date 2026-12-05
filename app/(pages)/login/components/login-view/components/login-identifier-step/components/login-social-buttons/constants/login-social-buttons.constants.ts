import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";
import type { ButtonVariant } from "@/app/ui/button/types/button.types";

export const LOGIN_SOCIAL_BUTTONS_DIVIDER_LABEL = "або увійдіть через";

export const LOGIN_SOCIAL_BUTTONS_LABELS: Record<SocialAuthProvider, string> = {
  google: "Продовжити з Google",
  apple: "Продовжити з Apple",
};

export const LOGIN_SOCIAL_BUTTONS_VARIANTS: Record<SocialAuthProvider, ButtonVariant> = {
  google: "outline",
  apple: "unstyled",
};

export const LOGIN_SOCIAL_BUTTONS_PROVIDER_CLASS_NAMES: Record<SocialAuthProvider, string> = {
  google: "!border-[1.5px]",
  apple: "bg-foreground font-semibold text-background hover:bg-foreground/90",
};

export const LOGIN_SOCIAL_BUTTONS_CLASS_NAME = "flex flex-col gap-5 lg:gap-6";
export const LOGIN_SOCIAL_BUTTONS_DIVIDER_CLASS_NAME =
  "flex items-center gap-3 text-[13px] text-muted-light";
export const LOGIN_SOCIAL_BUTTONS_DIVIDER_LINE_CLASS_NAME = "h-px flex-1 bg-border-soft";
/** Two columns as in the design once the labels fit side by side; stacked on narrow phones. */
export const LOGIN_SOCIAL_BUTTONS_GRID_CLASS_NAME = "grid gap-2.5 sm:auto-cols-fr sm:grid-flow-col";
export const LOGIN_SOCIAL_BUTTONS_BUTTON_CLASS_NAME = "w-full whitespace-nowrap !px-3.5";
