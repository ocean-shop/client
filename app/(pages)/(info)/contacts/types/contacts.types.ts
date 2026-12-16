/** Body of `POST user/client/contacts`. `contact` is an email or a Ukrainian phone number. */
export type SendContactMessageRequest = {
  username: string;
  contact: string;
  message: string;
};

/** What the action sends: the shop picks the email's copy (the API's defaults without it). */
export type SendContactMessagePayload = SendContactMessageRequest & { shopId?: string };

export type SendContactMessageResult = { ok: true } | { ok: false; status: number };
