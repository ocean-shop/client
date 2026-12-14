import { screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { AUTH_ACCESS_TOKEN_COOKIE } from "@/app/shared/auth/constants/auth.constants";
import { cookieStore } from "@/test/mocks/next-headers";
import { buildTestAuthToken } from "@/test/utils/auth-token";
import { getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { renderWithProviders, TEST_AUTH_USER } from "@/test/utils/render";
import { updateUserProfileAction } from "./actions/update-user-profile";
import { getUserProfile } from "./api/get-user-profile";
import { CabinetProfile } from "./components/cabinet-profile/cabinet-profile";
import { buildCabinetProfileFormHelper } from "./components/cabinet-profile/components/cabinet-profile-contacts/components/cabinet-profile-edit-form/helpers/build-cabinet-profile-form";
import { buildCabinetProfileRequestHelper } from "./components/cabinet-profile/components/cabinet-profile-contacts/components/cabinet-profile-edit-form/helpers/build-cabinet-profile-request";
import { validateCabinetProfileFormHelper } from "./components/cabinet-profile/components/cabinet-profile-contacts/components/cabinet-profile-edit-form/helpers/validate-cabinet-profile-form";
import { buildCabinetProfileInfoHelper } from "./components/cabinet-profile/components/cabinet-profile-contacts/helpers/build-cabinet-profile-info";
import type { UserProfile } from "./types/profile.types";

const PROFILE_URL = "https://api.test/user/client/profile/u1";

const PROFILE: UserProfile = {
  userId: "user-1",
  fullName: "Коваль Олена Петрівна",
  phoneNumber: "+380991234567",
  birthday: "1990-05-17",
};

const signIn = () =>
  cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestAuthToken({ sub: "u1" }) });

afterEach(() => {
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
});

describe("profile form helpers", () => {
  it("split the full name and format the phone", () => {
    expect(
      buildCabinetProfileFormHelper(" Коваль  Олена Петрівна Ст ", "+380991234567", null)
    ).toEqual({
      lastName: "Коваль",
      firstName: "Олена",
      middleName: "Петрівна Ст",
      phone: "+380 99 123 45 67",
      birthday: null,
    });
    expect(buildCabinetProfileFormHelper(null, null, "2000-01-01")).toEqual({
      lastName: "",
      firstName: "",
      middleName: "",
      phone: "",
      birthday: "2000-01-01",
    });
  });

  it("join the request and normalise the phone", () => {
    expect(
      buildCabinetProfileRequestHelper({
        lastName: " Коваль ",
        firstName: "Олена",
        middleName: "",
        phone: "(099) 123-45-67",
        birthday: null,
      })
    ).toEqual({ fullName: "Коваль Олена", phoneNumber: "+380991234567", birthday: null });
    expect(
      buildCabinetProfileRequestHelper({
        lastName: "",
        firstName: "",
        middleName: "",
        phone: "",
        birthday: null,
      })
    ).toEqual({ fullName: null, phoneNumber: null, birthday: null });
  });

  it("validate the required names and an optional phone", () => {
    expect(
      validateCabinetProfileFormHelper({
        lastName: " ",
        firstName: "",
        middleName: "",
        phone: "123",
        birthday: null,
      })
    ).toEqual({
      lastName: "Вкажіть прізвище.",
      firstName: "Вкажіть ім’я.",
      phone: "Вкажіть мобільний номер у форматі +380 XX XXX XX XX.",
    });
    expect(
      validateCabinetProfileFormHelper({
        lastName: "К",
        firstName: "О",
        middleName: "",
        phone: "",
        birthday: null,
      })
    ).toBeNull();
  });

  it("build the read-only info with placeholders", () => {
    expect(buildCabinetProfileInfoHelper(null, null, null, null).map((item) => item.value)).toEqual(
      ["Не вказано", "Не вказано", "Не вказано", "Не вказано"]
    );
    expect(buildCabinetProfileInfoHelper("Коваль", "+380991234567", null, "a@b.c")[1].value).toBe(
      "+380 99 123 45 67"
    );
  });
});

describe("profile reads and actions", () => {
  it("read the profile and trim the birthday", async () => {
    const fetchMock = mockFetch(
      jsonResponse({ fullName: "К", phoneNumber: null, birthday: "1990-05-17T00:00:00.000Z" })
    );

    await expect(getUserProfile("u1")).resolves.toEqual({
      userId: "u1",
      fullName: "К",
      phoneNumber: null,
      birthday: "1990-05-17",
    });
    expect(getFetchCall(fetchMock).url).toBe(PROFILE_URL);
  });

  it("save the profile for the signed-in user only", async () => {
    await expect(
      updateUserProfileAction({ fullName: null, phoneNumber: null, birthday: null })
    ).resolves.toMatchObject({ ok: false, status: 401 });

    signIn();
    const fetchMock = mockFetch(
      jsonResponse({ fullName: "К О", phoneNumber: null, birthday: null }),
      jsonResponse({ message: "Помилка" }, { status: 400 })
    );

    await expect(
      updateUserProfileAction({ fullName: "К О", phoneNumber: null, birthday: null })
    ).resolves.toEqual({
      ok: true,
      profile: { userId: "u1", fullName: "К О", phoneNumber: null, birthday: null },
    });
    expect(getFetchCall(fetchMock).init?.method).toBe("PUT");

    await expect(
      updateUserProfileAction({ fullName: "К О", phoneNumber: null, birthday: null })
    ).resolves.toMatchObject({ ok: false, status: 400 });
  });
});

describe("CabinetProfile", () => {
  it("shows the saved details and falls back to the login phone", () => {
    renderWithProviders(<CabinetProfile profile={{ ...PROFILE, phoneNumber: null }} />);

    expect(screen.getByText("Коваль Олена Петрівна")).toBeInTheDocument();
    expect(screen.getByText("+380 50 123 45 67")).toBeInTheDocument();
    expect(screen.getByText(TEST_AUTH_USER.email as string)).toBeInTheDocument();
  });

  it("validates, saves and confirms the edit", async () => {
    signIn();
    const fetchMock = mockFetch(
      jsonResponse({ fullName: "Шевченко Олена", phoneNumber: null, birthday: null })
    );
    const { user } = renderWithProviders(<CabinetProfile profile={PROFILE} />);

    await user.click(screen.getByRole("button", { name: /Редагувати/ }));
    expect(screen.getByText(/Email використовується для входу/)).toBeInTheDocument();

    const lastName = screen.getByLabelText(/^Прізвище/);
    await user.clear(lastName);
    await user.click(screen.getByRole("button", { name: "Зберегти зміни" }));
    expect(screen.getByText("Вкажіть прізвище.")).toBeInTheDocument();

    await user.type(lastName, "Шевченко");
    expect(screen.queryByText("Вкажіть прізвище.")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Зберегти зміни" }));

    expect(await screen.findByText("Зміни збережено")).toBeInTheDocument();
    expect(JSON.parse(String(getFetchCall(fetchMock).init?.body))).toMatchObject({
      fullName: "Шевченко Олена Петрівна",
      phoneNumber: "+380991234567",
    });
  });

  it("reports a failed save and lets the edit be cancelled", async () => {
    signIn();
    mockFetch(jsonResponse({ message: "Ні" }, { status: 500 }));
    const { user } = renderWithProviders(<CabinetProfile profile={PROFILE} />, {
      user: { ...TEST_AUTH_USER, email: null },
    });

    await user.click(screen.getByRole("button", { name: /Редагувати/ }));
    expect(screen.queryByText(/Email використовується для входу/)).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Зберегти зміни" }));

    await waitFor(() =>
      expect(toastStore.getSnapshot()[0]).toMatchObject({ title: "Не вдалося зберегти зміни" })
    );

    await user.click(screen.getByRole("button", { name: "Скасувати" }));
    expect(screen.getByRole("button", { name: /Редагувати/ })).toBeInTheDocument();
  });
});
