import { Button } from "@/app/ui/button/button";
import { LinearProgress } from "@/app/ui/linear-progress/linear-progress";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import {
  LOGIN_SOCIAL_STEP_BACK_CLASS_NAME,
  LOGIN_SOCIAL_STEP_BACK_LABEL,
  LOGIN_SOCIAL_STEP_CLASS_NAME,
  LOGIN_SOCIAL_STEP_DESCRIPTION_CLASS_NAME,
  LOGIN_SOCIAL_STEP_DESCRIPTIONS,
  LOGIN_SOCIAL_STEP_HINT_CLASS_NAME,
  LOGIN_SOCIAL_STEP_ICON_CLASS_NAME,
  LOGIN_SOCIAL_STEP_POPUP_HINT,
  LOGIN_SOCIAL_STEP_PROGRESS_CLASS_NAME,
  LOGIN_SOCIAL_STEP_RETRY_CLASS_NAME,
  LOGIN_SOCIAL_STEP_RETRY_LABEL,
  LOGIN_SOCIAL_STEP_SIGNING_IN_DESCRIPTION,
  LOGIN_SOCIAL_STEP_SIGNING_IN_TITLE,
  LOGIN_SOCIAL_STEP_TITLE_CLASS_NAME,
  LOGIN_SOCIAL_STEP_TITLES,
} from "./constants/login-social-step.constants";
import type { LoginSocialStepProps } from "./types/login-social-step.types";

/** Shown while the provider's popup is open, then while the session is being started. */
export const LoginSocialStep = ({
  provider,
  isSigningIn,
  onRetry,
  onBack,
}: LoginSocialStepProps) => {
  return (
    <div role="status" className={LOGIN_SOCIAL_STEP_CLASS_NAME}>
      <span className={LOGIN_SOCIAL_STEP_ICON_CLASS_NAME}>
        <MaterialIcon name="open_in_new" className="text-[28px]" />
      </span>

      <div className="flex flex-col gap-2">
        <h1 className={LOGIN_SOCIAL_STEP_TITLE_CLASS_NAME}>
          {isSigningIn ? LOGIN_SOCIAL_STEP_SIGNING_IN_TITLE : LOGIN_SOCIAL_STEP_TITLES[provider]}
        </h1>
        <p className={LOGIN_SOCIAL_STEP_DESCRIPTION_CLASS_NAME}>
          {isSigningIn
            ? LOGIN_SOCIAL_STEP_SIGNING_IN_DESCRIPTION
            : LOGIN_SOCIAL_STEP_DESCRIPTIONS[provider]}
        </p>
      </div>

      <div className={LOGIN_SOCIAL_STEP_PROGRESS_CLASS_NAME}>
        <LinearProgress active />
      </div>

      {!isSigningIn && (
        <>
          <p className={LOGIN_SOCIAL_STEP_HINT_CLASS_NAME}>{LOGIN_SOCIAL_STEP_POPUP_HINT}</p>

          <div className="flex w-full flex-col gap-2.5">
            <Button
              variant="outline"
              size="xl"
              onClick={onRetry}
              className={LOGIN_SOCIAL_STEP_RETRY_CLASS_NAME}
            >
              {LOGIN_SOCIAL_STEP_RETRY_LABEL}
            </Button>
            <Button
              variant="text"
              size="auto"
              onClick={onBack}
              className={LOGIN_SOCIAL_STEP_BACK_CLASS_NAME}
            >
              <MaterialIcon name="arrow_back" className="text-[18px] font-normal" />
              {LOGIN_SOCIAL_STEP_BACK_LABEL}
            </Button>
          </div>
        </>
      )}
    </div>
  );
};
