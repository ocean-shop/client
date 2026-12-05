import { AUTH_SOCIAL_FULL_NAME_MAX_LENGTH } from "../constants/auth.constants";

/** A trimmed, length-limited name, or `undefined` when there is nothing usable to send. */
export const normalizeSocialFullNameHelper = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;

  return value.trim().slice(0, AUTH_SOCIAL_FULL_NAME_MAX_LENGTH).trim() || undefined;
};
