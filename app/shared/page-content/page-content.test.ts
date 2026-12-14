import { describe, expect, it, vi } from "vitest";
import { parseSupportContactsHelper } from "@/app/shared/support/helpers/parse-support-contacts";
import {
  SUPPORT_EMAIL,
  SUPPORT_HOURS,
  SUPPORT_PHONE,
} from "@/app/shared/support/constants/support.constants";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { getPageContent } from "./api/get-page-content";
import { readContentHrefHelper } from "./helpers/read-content-href";
import { readContentIconHelper } from "./helpers/read-content-icon";
import { readContentImageUrlHelper } from "./helpers/read-content-image-url";
import { readContentListHelper } from "./helpers/read-content-list";
import { readContentRecordHelper } from "./helpers/read-content-record";
import { readContentStringHelper } from "./helpers/read-content-string";
import { readContentStringListHelper } from "./helpers/read-content-string-list";

describe("page content readers", () => {
  it("read strings and string lists with fallbacks", () => {
    expect(readContentStringHelper("Text", "fallback")).toBe("Text");
    expect(readContentStringHelper("  ", "fallback")).toBe("fallback");
    expect(readContentStringHelper(5, "fallback")).toBe("fallback");

    expect(readContentStringListHelper(["a", " ", 1, "b"], ["x"])).toEqual(["a", "b"]);
    expect(readContentStringListHelper([" "], ["x"])).toEqual(["x"]);
    expect(readContentStringListHelper("a", ["x"])).toEqual(["x"]);
  });

  it("accept only plain records", () => {
    expect(readContentRecordHelper({ a: 1 })).toEqual({ a: 1 });
    expect(readContentRecordHelper([])).toBeNull();
    expect(readContentRecordHelper("x")).toBeNull();
    expect(readContentRecordHelper(null)).toBeNull();
  });

  it("read lists, skipping broken items", () => {
    const parseItem = (item: Record<string, unknown>) =>
      typeof item.title === "string" ? item.title : null;

    expect(readContentListHelper([{ title: "a" }, { title: 1 }, "x"], parseItem, ["f"])).toEqual([
      "a",
    ]);
    expect(readContentListHelper([{ title: 1 }], parseItem, ["f"])).toEqual(["f"]);
    expect(readContentListHelper(null, parseItem, ["f"])).toEqual(["f"]);
  });

  it("accept safe links, known icons and allowed image hosts only", () => {
    expect(readContentHrefHelper("tel:+380")).toBe("tel:+380");
    expect(readContentHrefHelper("javascript:alert(1)")).toBeNull();
    expect(readContentHrefHelper(1)).toBeNull();

    expect(readContentIconHelper("mail")).toBe("mail");
    expect(readContentIconHelper("unknown_icon")).toBe("verified");

    expect(readContentImageUrlHelper("https://images.unsplash.com/a.jpg", "/f.jpg")).toBe(
      "https://images.unsplash.com/a.jpg"
    );
    expect(readContentImageUrlHelper("http://images.unsplash.com/a.jpg", "/f.jpg")).toBe("/f.jpg");
    expect(readContentImageUrlHelper("https://evil.test/a.jpg", "/f.jpg")).toBe("/f.jpg");
    expect(readContentImageUrlHelper("not a url", "/f.jpg")).toBe("/f.jpg");
  });
});

describe("getPageContent", () => {
  it("parses the published copy of a page", async () => {
    const fetchMock = mockFetch(jsonResponse({ title: "Про нас" }));
    const parse = vi.fn((document) => document?.title ?? "default");

    await expect(getPageContent("about", parse)).resolves.toBe("Про нас");
    expect(getFetchCall(fetchMock).url).toBe(
      "https://api.test/content/pages-client/shop-test/about"
    );
  });

  it("hands null to the parser when the API fails", async () => {
    mockFetch(emptyResponse(500));

    await expect(getPageContent("terms", (document) => document)).resolves.toBeNull();
  });
});

describe("parseSupportContactsHelper", () => {
  it("lays the site copy over the built-in contacts", () => {
    expect(parseSupportContactsHelper(null)).toEqual({
      phone: SUPPORT_PHONE,
      email: SUPPORT_EMAIL,
      hours: SUPPORT_HOURS,
    });
    expect(parseSupportContactsHelper({ phone: "123" }).phone).toBe("123");
  });
});
