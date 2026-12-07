import { DEFAULT_API_ERROR_MESSAGE } from "@/app/core/api/constants/api.constants";
import { getApiActionErrorMessage } from "@/app/core/api/helpers/get-api-action-error-message";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { signInWithSocialAction } from "@/app/shared/auth/actions/sign-in-with-social";
import type { SocialSignInInput } from "@/app/shared/auth/types/auth.types";
import { LOGIN_SOCIAL_ERROR_TOAST_TITLE } from "../constants/login-view.constants";

/** Resolves to whether the session started; failures (e.g. no email on the account) go to a toast. */
export const signInWithSocialHelper = async (input: SocialSignInInput): Promise<boolean> => {
  try {
    const result = await signInWithSocialAction(input);

    if (result.ok) return true;

    toastStore.error(LOGIN_SOCIAL_ERROR_TOAST_TITLE, getApiActionErrorMessage(result));
  } catch {
    toastStore.error(LOGIN_SOCIAL_ERROR_TOAST_TITLE, DEFAULT_API_ERROR_MESSAGE);
  }

  return false;
};
