import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { requestClientOtpAction } from "@/app/shared/auth/actions/request-client-otp";
import { signInWithSocialAction } from "@/app/shared/auth/actions/sign-in-with-social";
import { startSocialSignInAction } from "@/app/shared/auth/actions/start-social-sign-in";
import { verifyClientOtpAction } from "@/app/shared/auth/actions/verify-client-otp";
import { mockRouter } from "@/test/mocks/next-navigation";
import { renderWithProviders, TEST_AUTH_USER } from "@/test/utils/render";
import { getLoginCodeCellStateHelper } from "./components/login-view/components/login-code-step/components/login-code-cells/helpers/get-login-code-cell-state";
import { formatLoginTimerHelper } from "./components/login-view/components/login-code-step/components/login-code-resend/helpers/format-login-timer";
import { LoginCodeResend } from "./components/login-view/components/login-code-step/components/login-code-resend/login-code-resend";
import { requestFacebookAccessTokenHelper } from "./components/login-view/helpers/request-facebook-access-token";
import { useLoginResendCountdown } from "./components/login-view/hooks/use-login-resend-countdown";
import { LoginView } from "./components/login-view/login-view";
import { LoginGoogleCallback } from "./google/components/login-google-callback/login-google-callback";
import { getLoginIdentifierKindHelper } from "./helpers/get-login-identifier-kind";
import { normalizeLoginIdentifierHelper } from "./helpers/normalize-login-identifier";
import type { LoginSocialClientIds } from "./types/login.types";

vi.mock("@/app/shared/auth/actions/request-client-otp", () => ({
  requestClientOtpAction: vi.fn(),
}));
vi.mock("@/app/shared/auth/actions/verify-client-otp", () => ({
  verifyClientOtpAction: vi.fn(),
}));
vi.mock("@/app/shared/auth/actions/start-social-sign-in", () => ({
  startSocialSignInAction: vi.fn(),
}));
vi.mock("@/app/shared/auth/actions/sign-in-with-social", () => ({
  signInWithSocialAction: vi.fn(),
}));
// The SDK script never loads in tests; reporting it ready right away exercises the same path.
vi.mock("next/script", async () => {
  const { useEffect } = await import("react");

  const MockScript = ({ onReady }: { onReady?: () => void }) => {
    useEffect(() => onReady?.(), [onReady]);

    return null;
  };

  return { default: MockScript };
});

type ChannelMessage = { data: unknown };

class FakeBroadcastChannel {
  static instances: FakeBroadcastChannel[] = [];
  onmessage: ((event: ChannelMessage) => void) | null = null;
  postMessage = vi.fn();
  close = vi.fn();

  constructor(readonly name: string) {
    FakeBroadcastChannel.instances.push(this);
  }
}

const NO_SOCIAL: LoginSocialClientIds = { google: null, facebook: null };
const SIGNED_IN = { ok: true as const, user: TEST_AUTH_USER };

const renderLogin = (socialClientIds = NO_SOCIAL, features = {}) =>
  renderWithProviders(<LoginView redirectTo="/cabinet" socialClientIds={socialClientIds} />, {
    features: { isPhoneLoginEnabled: true, ...features },
  });

beforeEach(() => {
  vi.mocked(requestClientOtpAction).mockReset();
  vi.mocked(verifyClientOtpAction).mockReset();
  vi.mocked(startSocialSignInAction).mockReset();
  vi.mocked(signInWithSocialAction).mockReset();
  FakeBroadcastChannel.instances = [];
  vi.stubGlobal("BroadcastChannel", FakeBroadcastChannel);
});

afterEach(() => {
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
  Reflect.deleteProperty(window, "FB");
});

describe("login helpers", () => {
  it("recognise emails and phones", () => {
    expect(getLoginIdentifierKindHelper(" a@b.co ", "email")).toBe("email");
    expect(getLoginIdentifierKindHelper("+380 (50) 123-45-67", "emailOrPhone")).toBe("phone");
    expect(getLoginIdentifierKindHelper("0501234567", "email")).toBeNull();
    expect(getLoginIdentifierKindHelper("nope", "emailOrPhone")).toBeNull();
    expect(normalizeLoginIdentifierHelper(" +380 50 123 45 67 ", "phone")).toBe("+380501234567");
    expect(normalizeLoginIdentifierHelper(" a@b.co ", "email")).toBe("a@b.co");
  });

  it("colour code cells and format the timer", () => {
    expect(getLoginCodeCellStateHelper(0, 2, "verified")).toBe("verified");
    expect(getLoginCodeCellStateHelper(0, 2, "invalid")).toBe("invalid");
    expect(getLoginCodeCellStateHelper(1, 2, "idle")).toBe("filled");
    expect(getLoginCodeCellStateHelper(2, 2, "idle")).toBe("active");
    expect(getLoginCodeCellStateHelper(3, 2, "idle")).toBe("empty");
    expect(formatLoginTimerHelper(65)).toBe("1:05");
  });

  it("count the resend delay down", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ isActive }) => useLoginResendCountdown(isActive), {
      initialProps: { isActive: true },
    });

    act(() => result.current.restartCountdown());
    expect(result.current.secondsLeft).toBe(60);
    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.secondsLeft).toBe(59);

    rerender({ isActive: false });
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.secondsLeft).toBe(59);
    vi.useRealTimers();
  });

  it("offers a resend once the countdown ends", () => {
    const onResend = vi.fn();
    const { rerender } = render(
      <LoginCodeResend secondsLeft={0} isResending={false} onResend={onResend} />
    );

    fireEvent.click(screen.getByRole("button", { name: "Надіслати код ще раз" }));
    expect(onResend).toHaveBeenCalled();

    rerender(<LoginCodeResend secondsLeft={0} isResending onResend={onResend} />);
    expect(screen.getByRole("button", { name: "Надсилаємо…" })).toBeDisabled();
  });
});

describe("LoginView with a one-time code", () => {
  it("asks for a valid identifier first", async () => {
    const { user } = renderLogin(NO_SOCIAL, { isPhoneLoginEnabled: false });

    expect(screen.getByText(/Введіть email\. Ми надішлемо/)).toBeInTheDocument();
    await user.type(screen.getByRole("textbox"), "0501234567");
    await user.click(screen.getByRole("button", { name: /Отримати код/ }));

    expect(screen.getByText("Вкажіть коректний email.")).toBeInTheDocument();
    expect(requestClientOtpAction).not.toHaveBeenCalled();

    await user.type(screen.getByRole("textbox"), "x");
    expect(screen.queryByText("Вкажіть коректний email.")).not.toBeInTheDocument();
  });

  it("reports when the code cannot be sent", async () => {
    vi.mocked(requestClientOtpAction)
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockRejectedValueOnce(new Error("offline"));
    const { user } = renderLogin();

    await user.type(screen.getByRole("textbox"), "user@example.com");
    await user.click(screen.getByRole("button", { name: /Отримати код/ }));
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(1));

    await user.click(screen.getByRole("button", { name: /Отримати код/ }));
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(2));
    expect(screen.getByText("Вхід в Ocean")).toBeInTheDocument();
  });

  it("signs in with a phone and a code, counting wrong attempts", async () => {
    vi.mocked(requestClientOtpAction).mockResolvedValue({ ok: true });
    vi.mocked(verifyClientOtpAction)
      .mockResolvedValueOnce({ ok: false, status: 400, message: "Неправильний OTP-код" })
      .mockResolvedValueOnce({ ok: false, status: 400, message: "Код прострочено" })
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(SIGNED_IN);
    const { user } = renderLogin();

    await user.type(screen.getByRole("textbox"), "+380 50 123 45 67");
    await user.click(screen.getByRole("button", { name: /Отримати код/ }));

    expect(await screen.findByText("+380501234567")).toBeInTheDocument();
    expect(screen.getByText("на номер")).toBeInTheDocument();
    expect(screen.getByText("1:00")).toBeInTheDocument();
    expect(requestClientOtpAction).toHaveBeenCalledWith({ login: "+380501234567" });

    const codeInput = screen.getByRole("textbox", { name: "Код підтвердження" });
    await user.type(codeInput, "1a2");
    expect(screen.getByRole("button", { name: "Увійти" })).toBeDisabled();
    await user.type(codeInput, "34");
    await user.click(screen.getByRole("button", { name: "Увійти" }));

    expect(await screen.findByText("Невірний код.")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Залишилось спроб: 4");

    await user.type(codeInput, "{Backspace}5");
    await user.click(screen.getByRole("button", { name: "Увійти" }));
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(1));

    await user.click(screen.getByRole("button", { name: "Увійти" }));
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(2));

    await user.click(screen.getByRole("button", { name: "Увійти" }));
    expect(await screen.findByText("Код підтверджено, входимо…")).toBeInTheDocument();
    expect(mockRouter.replace).toHaveBeenCalledWith("/cabinet");
  });

  it("goes back to change the email", async () => {
    vi.mocked(requestClientOtpAction).mockResolvedValue({ ok: true });
    const { user } = renderLogin();

    await user.type(screen.getByRole("textbox"), "user@example.com");
    await user.click(screen.getByRole("button", { name: /Отримати код/ }));
    await user.click(await screen.findByRole("button", { name: /Змінити email/ }));

    expect(screen.getByRole("textbox")).toHaveValue("user@example.com");
  });

  it("resends the code once the countdown runs out", async () => {
    vi.useFakeTimers();
    vi.mocked(requestClientOtpAction).mockResolvedValue({ ok: true });
    renderLogin();

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "user@example.com" } });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Отримати код/ }));
    });

    for (let tick = 0; tick < 60; tick += 1) {
      await act(async () => {
        vi.advanceTimersByTime(1000);
      });
    }

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Надіслати код ще раз" }));
    });

    expect(requestClientOtpAction).toHaveBeenCalledTimes(2);
    expect(screen.getByText("1:00")).toBeInTheDocument();
    vi.useRealTimers();
  });
});

describe("LoginView with Google", () => {
  const GOOGLE: LoginSocialClientIds = { google: "google-client", facebook: null };

  beforeEach(() => {
    vi.spyOn(crypto, "randomUUID").mockReturnValue("1-2-3-4-5");
    vi.spyOn(window, "open").mockReturnValue(null);
    vi.mocked(startSocialSignInAction).mockResolvedValue("nonce-1");
  });

  const reply = (data: unknown) =>
    act(() => {
      FakeBroadcastChannel.instances.at(-1)?.onmessage?.({ data });
    });

  it("opens Google's picker and signs in with the returned token", async () => {
    vi.mocked(signInWithSocialAction).mockResolvedValue(SIGNED_IN);
    const { user } = renderLogin(GOOGLE);

    const button = screen.getByRole("button", { name: "Продовжити з Google" });
    await waitFor(() => expect(button).toBeEnabled());
    await user.click(button);

    expect(window.open).toHaveBeenCalledWith(
      expect.stringContaining("client_id=google-client"),
      "ocean-google-sign-in",
      "popup,width=500,height=640"
    );
    expect(screen.getByText("Підтвердіть вхід через Google")).toBeInTheDocument();

    await reply({ state: "other", idToken: "ignored" });
    expect(signInWithSocialAction).not.toHaveBeenCalled();

    await reply({ state: "1-2-3-4-5", idToken: "id-token", error: null });

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith("/cabinet"));
    expect(signInWithSocialAction).toHaveBeenCalledWith({ provider: "google", token: "id-token" });
  });

  it("returns to the form when access is declined, and reports failures", async () => {
    vi.mocked(signInWithSocialAction)
      .mockResolvedValueOnce({ ok: false, status: 400, message: "Немає email" })
      .mockRejectedValueOnce(new Error("offline"));
    const { user } = renderLogin(GOOGLE);
    const button = screen.getByRole("button", { name: "Продовжити з Google" });
    await waitFor(() => expect(button).toBeEnabled());

    await user.click(button);
    await reply({ state: "1-2-3-4-5", idToken: null, error: "access_denied" });
    expect(screen.getByText("Вхід в Ocean")).toBeInTheDocument();
    expect(toastStore.getSnapshot()).toHaveLength(0);

    await user.click(screen.getByRole("button", { name: "Продовжити з Google" }));
    await reply({ state: "1-2-3-4-5", idToken: null, error: "server_error" });
    expect(toastStore.getSnapshot()).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Продовжити з Google" }));
    await reply({ state: "1-2-3-4-5", idToken: "id-token" });
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(2));
    await waitFor(() => expect(startSocialSignInAction).toHaveBeenCalledTimes(2));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Продовжити з Google" })).toBeEnabled()
    );
    await user.click(screen.getByRole("button", { name: "Продовжити з Google" }));
    await reply({ state: "1-2-3-4-5", idToken: "id-token" });
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(3));
  });

  it("retries the popup and goes back", async () => {
    const { user } = renderLogin(GOOGLE);
    const button = screen.getByRole("button", { name: "Продовжити з Google" });
    await waitFor(() => expect(button).toBeEnabled());

    await user.click(button);
    await user.click(screen.getByRole("button", { name: "Відкрити вікно ще раз" }));
    expect(window.open).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole("button", { name: /Увійти інакше/ }));
    expect(screen.getByText("Вхід в Ocean")).toBeInTheDocument();
  });

  it("keeps the button disabled when no nonce comes back", async () => {
    vi.mocked(startSocialSignInAction).mockRejectedValue(new Error("offline"));
    renderLogin(GOOGLE);

    await act(async () => undefined);
    expect(screen.getByRole("button", { name: "Продовжити з Google" })).toBeDisabled();
  });
});

describe("LoginView with Facebook", () => {
  const FACEBOOK: LoginSocialClientIds = { google: null, facebook: "fb-app" };

  it("logs in through the SDK once it is ready", async () => {
    const login = vi.fn((callback: (response: unknown) => void) =>
      callback({ status: "connected", authResponse: { accessToken: "fb-token" } })
    );
    const init = vi.fn();
    Object.assign(window, { FB: { init, login } });
    vi.mocked(signInWithSocialAction).mockResolvedValue(SIGNED_IN);
    const { user } = renderLogin(FACEBOOK);

    const button = await screen.findByRole("button", { name: "Продовжити з Facebook" });
    await waitFor(() => expect(button).toBeEnabled());
    expect(init).toHaveBeenCalledWith(expect.objectContaining({ appId: "fb-app" }));

    await user.click(button);

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith("/cabinet"));
    expect(signInWithSocialAction).toHaveBeenCalledWith({
      provider: "facebook",
      token: "fb-token",
    });
  });

  it("keeps the button disabled without the SDK", () => {
    renderLogin(FACEBOOK);

    expect(screen.getByRole("button", { name: "Продовжити з Facebook" })).toBeDisabled();
  });

  it("treats a login without a token as cancelled and a throwing SDK as failed", async () => {
    const controller = new AbortController();

    await expect(requestFacebookAccessTokenHelper({ signal: controller.signal })).resolves.toEqual({
      status: "failed",
    });

    Object.assign(window, {
      FB: { init: vi.fn(), login: vi.fn((callback: (r: unknown) => void) => callback({})) },
    });
    await expect(requestFacebookAccessTokenHelper({ signal: controller.signal })).resolves.toEqual({
      status: "cancelled",
    });

    Object.assign(window, {
      FB: {
        init: vi.fn(),
        login: vi.fn(() => {
          throw new Error("blocked");
        }),
      },
    });
    await expect(requestFacebookAccessTokenHelper({ signal: controller.signal })).resolves.toEqual({
      status: "failed",
    });

    Object.assign(window, { FB: { init: vi.fn(), login: vi.fn() } });
    const pending = requestFacebookAccessTokenHelper({ signal: controller.signal });
    controller.abort();
    await expect(pending).resolves.toEqual({ status: "cancelled" });
  });
});

describe("LoginGoogleCallback", () => {
  it("relays Google's reply to the login form and closes", () => {
    const close = vi.spyOn(window, "close").mockImplementation(() => undefined);
    window.history.replaceState(null, "", "/login/google#state=s-1&id_token=tok");

    render(<LoginGoogleCallback />);

    expect(FakeBroadcastChannel.instances[0].postMessage).toHaveBeenCalledWith({
      state: "s-1",
      idToken: "tok",
      error: null,
    });
    expect(close).toHaveBeenCalled();
    expect(window.location.hash).toBe("");
    expect(screen.getByRole("link", { name: "До сторінки входу" })).toBeInTheDocument();
  });

  it("does nothing without a state", () => {
    window.history.replaceState(null, "", "/login/google");

    render(<LoginGoogleCallback />);

    expect(FakeBroadcastChannel.instances).toHaveLength(0);
  });
});
