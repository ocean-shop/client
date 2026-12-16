import { describe, expect, it } from "vitest";
import { emptyResponse, getFetchCall, mockFetch } from "@/test/utils/mock-fetch";
import { sendContactMessageAction } from "./send-contact-message";

const MESSAGE = { username: "Іван", contact: "ivan@example.com", message: "Привіт" };

describe("sendContactMessageAction", () => {
  it("sends the message with the shop id", async () => {
    const fetchMock = mockFetch(emptyResponse(204));

    await expect(sendContactMessageAction(MESSAGE)).resolves.toEqual({ ok: true });

    const { url, init } = getFetchCall(fetchMock);
    expect(url).toBe("https://api.test/user/client/contacts");
    expect(JSON.parse(String(init.body))).toEqual({ ...MESSAGE, shopId: "shop-test" });
  });

  it("reports the status of a failed request", async () => {
    mockFetch(emptyResponse(429));

    await expect(sendContactMessageAction(MESSAGE)).resolves.toEqual({ ok: false, status: 429 });
  });
});
