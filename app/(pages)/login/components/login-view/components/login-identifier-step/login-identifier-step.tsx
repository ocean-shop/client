import { getLoginIdentifierKindHelper } from "@/app/(pages)/login/helpers/get-login-identifier-kind";
import { getLoginIdentifierModeHelper } from "@/app/(pages)/login/helpers/get-login-identifier-mode";
import { useShopFeatures } from "@/app/shared/shop-settings/hooks/use-shop-features";
import { Button } from "@/app/ui/button/button";
import { FormField } from "@/app/ui/form-field/form-field";
import { Input } from "@/app/ui/input/input";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import { LoginSocialButtons } from "./components/login-social-buttons/login-social-buttons";
import {
  LOGIN_IDENTIFIER_STEP_DEFAULT_ICONS,
  LOGIN_IDENTIFIER_STEP_DESCRIPTIONS,
  LOGIN_IDENTIFIER_STEP_FIELD_CLASS_NAME,
  LOGIN_IDENTIFIER_STEP_FIELD_STATE_CLASS_NAMES,
  LOGIN_IDENTIFIER_STEP_ICONS,
  LOGIN_IDENTIFIER_STEP_LABELS,
  LOGIN_IDENTIFIER_STEP_PLACEHOLDERS,
  LOGIN_IDENTIFIER_STEP_SUBMIT_LABEL,
  LOGIN_IDENTIFIER_STEP_SUBMITTING_LABEL,
  LOGIN_IDENTIFIER_STEP_TERMS,
  LOGIN_IDENTIFIER_STEP_TITLE,
} from "./constants/login-identifier-step.constants";
import type { LoginIdentifierStepProps } from "./types/login-identifier-step.types";

export const LoginIdentifierStep = ({
  value,
  error,
  isRequesting,
  socialProviders,
  readySocialProviders,
  onChange,
  onSubmit,
  onSocialSelect,
}: LoginIdentifierStepProps) => {
  const mode = getLoginIdentifierModeHelper(useShopFeatures());
  const kind = getLoginIdentifierKindHelper(value, mode);
  const icon = kind ? LOGIN_IDENTIFIER_STEP_ICONS[kind] : LOGIN_IDENTIFIER_STEP_DEFAULT_ICONS[mode];

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5 lg:gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-[22px] font-semibold tracking-[-0.025em] text-foreground lg:text-[26px]">
          {LOGIN_IDENTIFIER_STEP_TITLE}
        </h1>
        <p className="text-[14.5px] leading-[1.55] text-pretty text-muted">
          {LOGIN_IDENTIFIER_STEP_DESCRIPTIONS[mode]}
        </p>
      </div>

      <FormField label={LOGIN_IDENTIFIER_STEP_LABELS[mode]} error={error}>
        <div
          className={`${LOGIN_IDENTIFIER_STEP_FIELD_CLASS_NAME} ${
            LOGIN_IDENTIFIER_STEP_FIELD_STATE_CLASS_NAMES[error ? "error" : "default"]
          }`}
        >
          <MaterialIcon name={icon} className="text-[20px] text-muted-light" />
          <Input
            variant="ghost"
            size="auto"
            type="text"
            inputMode="email"
            autoComplete="username"
            autoFocus
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder={LOGIN_IDENTIFIER_STEP_PLACEHOLDERS[mode]}
            aria-invalid={Boolean(error)}
            className="h-full flex-1 text-[15px]"
          />
        </div>
      </FormField>

      <Button type="submit" size="xl" disabled={isRequesting}>
        {isRequesting ? LOGIN_IDENTIFIER_STEP_SUBMITTING_LABEL : LOGIN_IDENTIFIER_STEP_SUBMIT_LABEL}
        {!isRequesting && <MaterialIcon name="arrow_forward" className="text-[19px] font-normal" />}
      </Button>

      <LoginSocialButtons
        providers={socialProviders}
        readyProviders={readySocialProviders}
        onSelect={onSocialSelect}
      />

      <p className="text-center text-[12.5px] leading-normal text-muted-light">
        {LOGIN_IDENTIFIER_STEP_TERMS}
      </p>
    </form>
  );
};
