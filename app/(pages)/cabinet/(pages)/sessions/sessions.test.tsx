import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { AUTH_ACCESS_TOKEN_COOKIE } from "@/app/shared/auth/constants/auth.constants";
import { cookieStore } from "@/test/mocks/next-headers";
import { buildTestAuthToken } from "@/test/utils/auth-token";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { renderWithProviders } from "@/test/utils/render";
import { revokeOtherUserSessionsAction } from "./actions/revoke-other-user-sessions";
import { revokeUserSessionAction } from "./actions/revoke-user-session";
import { getUserSessions } from "./api/get-user-sessions";
import { CabinetSessions } from "./components/cabinet-sessions/cabinet-sessions";
import { buildCabinetSessionRevokeModalTextHelper } from "./components/cabinet-sessions/components/cabinet-session-revoke-modal/helpers/build-cabinet-session-revoke-modal-text";
import { formatCabinetSessionsCountHelper } from "./components/cabinet-sessions/helpers/format-cabinet-sessions-count";
import { formatSessionDateHelper } from "./helpers/format-session-date";
import { formatSessionLocationHelper } from "./helpers/format-session-location";
import { formatSessionTimeLeftHelper } from "./helpers/format-session-time-left";
import { getSessionDeviceHelper } from "./helpers/get-session-device";
import { toUserSessionViewsHelper } from "./helpers/to-user-session-views";
import type { UserSession } from "./types/sessions.types";

const SESSIONS_URL = "https://api.test/user/client/sessions";
const OTHER_ID = "55555555-5555-4555-8555-555555555555";
const DAY = 24 * 60 * 60 * 1000;

const CHROME_MAC =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36";
const SAFARI_IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Version/17.0 Mobile/15E148 Safari/604.1";

const buildSession = (overrides: Partial<UserSession> = {}): UserSession => ({
  id: "66666666-6666-4666-8666-666666666666",
  userAgent: CHROME_MAC,
  ipAddress: "10.0.0.1",
  location: { countryCode: "UA", city: "Lviv" },
  createdAt: "2026-12-02T07:14:00.000Z",
  expiresAt: new Date(Date.now() + 5 * DAY + 1000).toISOString(),
  isCurrent: true,
  ...overrides,
});

const signIn = () =>
  cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestAuthToken({ sub: "u1" }) });

afterEach(() => {
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
});

describe("session helpers", () => {
  it("name the device from the user agent", () => {
    expect(getSessionDeviceHelper(CHROME_MAC)).toEqual({
      label: "Chrome 131 · macOS",
      icon: "laptop_mac",
    });
    expect(getSessionDeviceHelper(SAFARI_IPHONE)).toEqual({
      label: "Safari 17 · iPhone",
      icon: "phone_iphone",
    });
    expect(getSessionDeviceHelper("Firefox/120")).toEqual({
      label: "Firefox 120",
      icon: "devices",
    });
    expect(getSessionDeviceHelper(null).label).toBe("Невідомий пристрій");
    expect(getSessionDeviceHelper("curl/8").label).toBe("Невідомий пристрій");
  });

  it("format dates in Kyiv time", () => {
    expect(formatSessionDateHelper("2026-12-02T07:14:00.000Z")).toEqual({
      date: expect.stringContaining("2026"),
      time: "09:14",
    });
    expect(formatSessionDateHelper("nope")).toEqual({ date: "—", time: "—" });
  });

  it("format the location and the time left", () => {
    expect(formatSessionLocationHelper({ countryCode: "UA", city: "Lviv" })).toBe("Lviv, Україна");
    expect(formatSessionLocationHelper({ countryCode: "ZZZZ", city: null })).toBe("ZZZZ");
    expect(formatSessionLocationHelper(null)).toBeNull();

    const now = Date.parse("2026-12-01T00:00:00Z");
    expect(formatSessionTimeLeftHelper("2026-12-06T01:00:00Z", now)).toBe("ще 5 днів");
    expect(formatSessionTimeLeftHelper("2026-12-02T01:00:00Z", now)).toBe("ще 1 день");
    expect(formatSessionTimeLeftHelper("2026-12-01T05:00:00Z", now)).toBe("менше доби");
    expect(formatSessionTimeLeftHelper("bad", now)).toBe("—");
  });

  it("put the current session first and fill blanks", () => {
    const views = toUserSessionViewsHelper([
      buildSession({ id: OTHER_ID, isCurrent: false, userAgent: null, ipAddress: null }),
      buildSession(),
    ]);

    expect(views.map((view) => view.isCurrent)).toEqual([true, false]);
    expect(views[1]).toMatchObject({ userAgent: "—", ipAddress: "—" });
  });

  it("pluralise counts", () => {
    expect(formatCabinetSessionsCountHelper(1)).toBe("1 активна сесія");
    expect(formatCabinetSessionsCountHelper(3)).toBe("3 активні сесії");
    expect(formatCabinetSessionsCountHelper(5)).toBe("5 активних сесій");
    expect(buildCabinetSessionRevokeModalTextHelper("others", 1)).toContain("1 пристрої");
    expect(buildCabinetSessionRevokeModalTextHelper("others", 3)).toContain("3 пристроях");
  });
});

describe("session reads and actions", () => {
  it("list and revoke sessions", async () => {
    const fetchMock = mockFetch(jsonResponse([buildSession()]));
    await expect(getUserSessions()).resolves.toHaveLength(1);
    expect(getFetchCall(fetchMock).url).toBe(SESSIONS_URL);

    await expect(revokeUserSessionAction("not-a-uuid")).resolves.toMatchObject({ status: 400 });
    await expect(revokeUserSessionAction(OTHER_ID)).resolves.toMatchObject({ status: 401 });
    await expect(revokeOtherUserSessionsAction()).resolves.toMatchObject({ status: 401 });

    signIn();
    const revokeMock = mockFetch(
      emptyResponse(204),
      emptyResponse(204),
      jsonResponse({}, { status: 403 })
    );

    await expect(revokeUserSessionAction(OTHER_ID)).resolves.toEqual({ ok: true });
    await expect(revokeOtherUserSessionsAction()).resolves.toEqual({ ok: true });
    await expect(revokeOtherUserSessionsAction()).resolves.toMatchObject({ ok: false });
    await expect(revokeUserSessionAction(OTHER_ID)).resolves.toMatchObject({ ok: false });

    expect(getFetchCall(revokeMock, 0)).toMatchObject({
      url: `${SESSIONS_URL}/${OTHER_ID}`,
      init: { method: "DELETE" },
    });
    expect(getFetchCall(revokeMock, 1).url).toBe(`${SESSIONS_URL}/revoke-others`);
  });
});

describe("CabinetSessions", () => {
  const sessions = toUserSessionViewsHelper([
    buildSession(),
    buildSession({ id: OTHER_ID, isCurrent: false, userAgent: SAFARI_IPHONE, location: null }),
  ]);

  it("says there are no other sessions", () => {
    renderWithProviders(<CabinetSessions sessions={sessions.slice(0, 1)} />);

    expect(screen.getAllByText(/Інших активних сесій немає/)).toHaveLength(2);
    expect(screen.getAllByText("Поточна сесія").length).toBeGreaterThan(0);
  });

  it("revokes one session after confirming", async () => {
    signIn();
    mockFetch(emptyResponse(204));
    const { user } = renderWithProviders(<CabinetSessions sessions={sessions} />);

    await user.click(
      screen.getAllByRole("button", { name: "Розлогінити сесію Safari 17 · iPhone" })[0]
    );
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Розлогінити цю сесію?")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Розлогінити" }));

    expect(await screen.findByText("Сесію «Safari 17 · iPhone» завершено.")).toBeInTheDocument();
  });

  it("revokes the others and reports failures", async () => {
    signIn();
    mockFetch(jsonResponse({}, { status: 500 }), emptyResponse(204));
    const { user } = renderWithProviders(<CabinetSessions sessions={sessions} />);

    await user.click(screen.getAllByRole("button", { name: "Розлогінити всі інші (1)" })[0]);
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Розлогінити" }));

    await waitFor(() =>
      expect(toastStore.getSnapshot()[0]).toMatchObject({
        title: "Не вдалося завершити інші сесії",
      })
    );

    await user.click(within(dialog).getByRole("button", { name: "Розлогінити" }));
    expect(await screen.findByText(/Усі інші сесії завершено/)).toBeInTheDocument();
  });

  it("closes the dialog on cancel", async () => {
    const { user } = renderWithProviders(<CabinetSessions sessions={sessions} />);

    await user.click(screen.getAllByRole("button", { name: "Розлогінити всі інші (1)" })[0]);
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Скасувати" }));

    await waitFor(() => expect(dialog).toHaveAttribute("aria-hidden", "true"));
  });
});
