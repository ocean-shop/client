"use server";

import { API_JSON_HEADERS, API_SHOP_ID } from "@/app/core/api/constants/api.constants";
import { CONTACTS_CLIENT_API_URL } from "../constants/contacts.constants";
import type {
  SendContactMessagePayload,
  SendContactMessageRequest,
  SendContactMessageResult,
} from "../types/contacts.types";

/** Sends a "Contact us" message to the admin email. Open to guests, so no session is needed. */
export const sendContactMessageAction = async (
  body: SendContactMessageRequest
): Promise<SendContactMessageResult> => {
  const payload: SendContactMessagePayload = {
    ...body,
    ...(API_SHOP_ID ? { shopId: API_SHOP_ID } : {}),
  };

  const response = await fetch(CONTACTS_CLIENT_API_URL, {
    method: "POST",
    headers: API_JSON_HEADERS,
    body: JSON.stringify(payload),
  });

  if (!response.ok) return { ok: false, status: response.status };

  return { ok: true };
};
