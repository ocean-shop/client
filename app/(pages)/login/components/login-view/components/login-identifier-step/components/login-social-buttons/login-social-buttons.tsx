import { Button } from "@/app/ui/button/button";
import {
  LOGIN_SOCIAL_BUTTONS_BUTTON_CLASS_NAME,
  LOGIN_SOCIAL_BUTTONS_CLASS_NAME,
  LOGIN_SOCIAL_BUTTONS_DIVIDER_CLASS_NAME,
  LOGIN_SOCIAL_BUTTONS_DIVIDER_LABEL,
  LOGIN_SOCIAL_BUTTONS_DIVIDER_LINE_CLASS_NAME,
  LOGIN_SOCIAL_BUTTONS_LIST_CLASS_NAME,
  LOGIN_SOCIAL_BUTTONS_LABELS,
  LOGIN_SOCIAL_BUTTONS_PROVIDER_CLASS_NAMES,
  LOGIN_SOCIAL_BUTTONS_VARIANTS,
} from "./constants/login-social-buttons.constants";
import type { LoginSocialButtonsProps } from "./types/login-social-buttons.types";

export const LoginSocialButtons = ({
  providers,
  readyProviders,
  onSelect,
}: LoginSocialButtonsProps) => {
  if (providers.length === 0) return null;

  return (
    <div className={LOGIN_SOCIAL_BUTTONS_CLASS_NAME}>
      <div className={LOGIN_SOCIAL_BUTTONS_DIVIDER_CLASS_NAME}>
        <span aria-hidden className={LOGIN_SOCIAL_BUTTONS_DIVIDER_LINE_CLASS_NAME} />
        {LOGIN_SOCIAL_BUTTONS_DIVIDER_LABEL}
        <span aria-hidden className={LOGIN_SOCIAL_BUTTONS_DIVIDER_LINE_CLASS_NAME} />
      </div>

      <div className={LOGIN_SOCIAL_BUTTONS_LIST_CLASS_NAME}>
        {providers.map((provider) => (
          <Button
            key={provider}
            type="button"
            size="xl"
            variant={LOGIN_SOCIAL_BUTTONS_VARIANTS[provider]}
            disabled={!readyProviders.includes(provider)}
            onClick={() => onSelect(provider)}
            className={`${LOGIN_SOCIAL_BUTTONS_BUTTON_CLASS_NAME} ${LOGIN_SOCIAL_BUTTONS_PROVIDER_CLASS_NAMES[provider]}`}
          >
            {LOGIN_SOCIAL_BUTTONS_LABELS[provider]}
          </Button>
        ))}
      </div>
    </div>
  );
};
