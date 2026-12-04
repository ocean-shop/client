import { AUTH_CLIENT_IP_HEADER } from "../constants/auth.constants";

/** Forwards the visitor's IP to the backend, which records it against the session. */
export const buildClientIpHeaderHelper = (clientIp: string | null): Record<string, string> =>
  clientIp ? { [AUTH_CLIENT_IP_HEADER]: clientIp } : {};
