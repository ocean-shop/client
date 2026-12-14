/** An unsigned JWT with the given payload; the app only ever decodes the middle segment. */
export const buildTestAuthToken = (payload: object) =>
  `header.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.signature`;
