import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";

export type LoginIdentifierKind = "email" | "phone";

/** Which identifiers the form accepts: phone numbers only while the shop has phone login on. */
export type LoginIdentifierMode = "emailOrPhone" | "email";

export type LoginStep = "identifier" | "code";

/** `idle` while the code is typed, `invalid` after a rejected attempt, `verified` once accepted. */
export type LoginCodeStatus = "idle" | "invalid" | "verified";

/** OAuth client id of each provider the shop has set up; `null` hides that provider's button. */
export type LoginSocialClientIds = Record<SocialAuthProvider, string | null>;

/** What the Google callback page broadcasts back to the login form, read from the URL fragment. */
export type LoginGoogleCallbackMessage = {
  state: string | null;
  idToken: string | null;
  error: string | null;
};
