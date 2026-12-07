import type { LoginSocialClientIds } from "../types/login.types";

/**
 * Server-only: read in `page.tsx` and handed to the form as props, since env vars without the
 * `NEXT_PUBLIC_` prefix never reach the browser bundle. The ids are public (Google OAuth client id,
 * Facebook App ID); an empty one hides that provider's button.
 */
export const LOGIN_SOCIAL_CLIENT_IDS: LoginSocialClientIds = {
  google: process.env.GOOGLE_CLIENT_ID || null,
  facebook: process.env.FACEBOOK_APP_ID || null,
};
