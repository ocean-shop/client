import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { navigationState } from "@/test/mocks/next-navigation";
import { emptyResponse, getFetchCall, mockFetch } from "@/test/utils/mock-fetch";
import { ALL_SHOP_FEATURES, renderWithProviders } from "@/test/utils/render";
import AboutPage, { generateMetadata as generateAboutMetadata } from "./about/page";
import { parseAboutContentHelper } from "./about/helpers/parse-about-content";
import { InfoDocumentPrintButton } from "./components/info-document-print-button/info-document-print-button";
import { escapeHtmlHelper } from "./components/info-document-print-button/helpers/escape-html";
import ContactsPage, { generateMetadata as generateContactsMetadata } from "./contacts/page";
import { parseContactsContentHelper } from "./contacts/helpers/parse-contacts-content";
import DeliveryPage, { generateMetadata as generateDeliveryMetadata } from "./delivery/page";
import { filterDeliveryItemsHelper } from "./delivery/helpers/filter-delivery-items";
import { parseDeliveryContentHelper } from "./delivery/helpers/parse-delivery-content";
import FaqPage, { generateMetadata as generateFaqMetadata } from "./faq/page";
import { parseFaqContentHelper } from "./faq/helpers/parse-faq-content";
import { findInfoMenuItemHelper } from "./helpers/find-info-menu-item";
import InfoLayout from "./layout";
import LoyaltyPage, { generateMetadata as generateLoyaltyMetadata } from "./loyalty/page";
import { parseLoyaltyContentHelper } from "./loyalty/helpers/parse-loyalty-content";
import PrivacyPage, { generateMetadata as generatePrivacyMetadata } from "./privacy/page";
import { parsePrivacyContentHelper } from "./privacy/helpers/parse-privacy-content";
import ReturnsPage, { generateMetadata as generateReturnsMetadata } from "./returns/page";
import { parseReturnsContentHelper } from "./returns/helpers/parse-returns-content";
import TermsPage, { generateMetadata as generateTermsMetadata } from "./terms/page";
import { parseTermsContentHelper } from "./terms/helpers/parse-terms-content";

afterEach(() => {
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
});

describe("info content parsers", () => {
  it("fall back to the built-in copy", () => {
    expect(parseAboutContentHelper(null).stats.length).toBeGreaterThan(0);
    expect(parseFaqContentHelper(null).items.length).toBeGreaterThan(0);
    expect(parseReturnsContentHelper(null).steps.length).toBeGreaterThan(0);
    expect(parseTermsContentHelper(null).sections.length).toBeGreaterThan(0);
    expect(parsePrivacyContentHelper(null).sections.length).toBeGreaterThan(0);
  });

  it("read edited documents and drop incomplete items", () => {
    expect(
      parseAboutContentHelper({
        title: "Про нас",
        stats: [
          { value: "10", label: "років" },
          { value: "", label: "x" },
        ],
        values: [{ title: "Якість", text: "Так", icon: "star" }, { text: "без назви" }],
      })
    ).toMatchObject({
      title: "Про нас",
      stats: [{ value: "10", label: "років" }],
      values: [{ title: "Якість", text: "Так" }],
    });

    expect(
      parseContactsContentHelper({
        channels: [
          { value: "+380", href: "tel:+380501234567", label: "Телефон" },
          { value: "bad", href: "javascript:alert(1)" },
        ],
        requisites: [{ label: "ЄДРПОУ", value: "123" }, { label: "Пусто" }],
        showroomLines: ["Київ"],
      })
    ).toMatchObject({
      channels: [{ value: "+380", href: "tel:+380501234567" }],
      requisites: [{ label: "ЄДРПОУ", value: "123" }],
      showroomLines: ["Київ"],
    });

    expect(
      parseFaqContentHelper({ items: [{ question: "Q", answer: "A" }, { question: "Q2" }] }).items
    ).toEqual([{ question: "Q", answer: "A" }]);

    expect(
      parseLoyaltyContentHelper({
        tiers: [{ name: "Gold", perks: ["5%"], isFeatured: true }, { threshold: "1" }],
        earnWays: [{ title: "Покупки", value: "1%" }],
      })
    ).toMatchObject({
      tiers: [{ name: "Gold", threshold: "", rate: "", perks: ["5%"], isFeatured: true }],
      earnWays: [{ title: "Покупки", value: "1%", caption: "" }],
    });

    expect(
      parseReturnsContentHelper({ steps: [{ title: "Заявка" }, { text: "x" }] }).steps
    ).toEqual([{ title: "Заявка", text: "" }]);

    expect(
      parseTermsContentHelper({
        sections: [
          { id: "general", title: "Загальне", text: "..." },
          { id: "Bad Id", title: "x" },
        ],
      }).sections
    ).toEqual([{ id: "general", title: "Загальне", text: "..." }]);
  });

  it("gate delivery items behind shop flags", () => {
    const content = parseDeliveryContentHelper({
      methods: [
        { title: "Укрпошта", requiresFeature: "useUkrposhta" },
        { title: "Нова Пошта" },
        { text: "без назви" },
      ],
      payments: [
        { title: "Apple Pay", requiresFeature: "useAutomaticPayment" },
        { title: "Готівка", requiresFeature: 5 },
      ],
    });

    expect(content.methods.map((method) => method.title)).toEqual(["Укрпошта", "Нова Пошта"]);
    expect(
      filterDeliveryItemsHelper(content.methods, {
        ...ALL_SHOP_FEATURES,
        isUkrposhtaEnabled: false,
      }).map((method) => method.title)
    ).toEqual(["Нова Пошта"]);
    expect(filterDeliveryItemsHelper(content.payments, ALL_SHOP_FEATURES)).toHaveLength(2);
  });

  it("find menu items and escape printed HTML", () => {
    expect(findInfoMenuItemHelper("/faq")?.shortLabel).toBe("FAQ");
    expect(findInfoMenuItemHelper("/nope")).toBeNull();
    expect(escapeHtmlHelper(`<a href="x">&</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;"
    );
  });
});

describe("info pages", () => {
  const pages: [string, () => Promise<ReactElement>][] = [
    ["about", AboutPage],
    ["contacts", ContactsPage],
    ["delivery", DeliveryPage],
    ["faq", FaqPage],
    ["loyalty", LoyaltyPage],
    ["privacy", PrivacyPage],
    ["returns", ReturnsPage],
    ["terms", TermsPage],
  ];

  it.each(pages)("renders the %s page from the built-in copy", async (_name, Page) => {
    mockFetch(emptyResponse(404));

    renderWithProviders(await Page());

    expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
  });

  it("builds metadata for every page", async () => {
    mockFetch(emptyResponse(404));

    const metadata = await Promise.all([
      generateAboutMetadata(),
      generateContactsMetadata(),
      generateDeliveryMetadata(),
      generateFaqMetadata(),
      generateLoyaltyMetadata(),
      generatePrivacyMetadata(),
      generateReturnsMetadata(),
      generateTermsMetadata(),
    ]);

    expect(metadata.every((entry) => entry.alternates?.canonical)).toBe(true);
  });

  it("frames the pages with navigation", () => {
    navigationState.pathname = "/faq";

    render(
      <InfoLayout params={Promise.resolve({})}>
        <p>Вміст</p>
      </InfoLayout>
    );

    expect(screen.getByText("Вміст")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "FAQ" })).toHaveAttribute("aria-current", "page");
    expect(screen.getAllByText("Часті запитання").length).toBeGreaterThan(0);
  });

  it("leaves the breadcrumb out on pages outside the menu", () => {
    navigationState.pathname = "/elsewhere";

    render(
      <InfoLayout params={Promise.resolve({})}>
        <p>Вміст</p>
      </InfoLayout>
    );

    expect(screen.queryByRole("navigation", { name: /breadcrumb/i })).not.toBeInTheDocument();
  });
});

describe("InfoDocumentPrintButton", () => {
  it("prints the sections through a hidden frame", () => {
    render(
      <InfoDocumentPrintButton
        sections={[{ id: "a", title: "<Розділ>", text: "Текст" }]}
        documentTitle="Оферта"
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Завантажити PDF" }));

    const iframe = document.querySelector("iframe");
    expect(iframe?.srcdoc).toContain("&lt;Розділ&gt;");
    expect(iframe?.srcdoc).toContain("<title>Оферта</title>");

    const frameWindow = iframe?.contentWindow;
    if (frameWindow) {
      frameWindow.print = vi.fn();
      iframe.onload?.(new Event("load"));
      expect(frameWindow.print).toHaveBeenCalled();
      frameWindow.dispatchEvent(new Event("afterprint"));
    }
    expect(document.querySelector("iframe")).toBeNull();
  });
});

describe("ContactsForm", () => {
  it("validates, sends and clears the message", async () => {
    mockFetch(emptyResponse(404));
    const { user } = renderWithProviders(await ContactsPage());
    mockFetch(emptyResponse(500), new Error("offline"));

    await user.click(screen.getByRole("button", { name: "Надіслати" }));
    expect(screen.getByText("Вкажіть ім’я.")).toBeInTheDocument();
    expect(screen.getByText("Напишіть повідомлення.")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^Ім’я/), "Олена");
    await user.type(screen.getByLabelText(/^Телефон або email/), "050 123 45 67");
    await user.type(screen.getByLabelText(/^Повідомлення/), "Де замовлення?");
    expect(screen.queryByText("Вкажіть ім’я.")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Надіслати" }));
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(1));

    await user.click(screen.getByRole("button", { name: "Надіслати" }));
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(2));

    const fetchMock = mockFetch(emptyResponse(201));
    await user.click(screen.getByRole("button", { name: "Надіслати" }));
    await waitFor(() =>
      expect(toastStore.getSnapshot()).toContainEqual(
        expect.objectContaining({ title: "Повідомлення надіслано" })
      )
    );
    expect(JSON.parse(String(getFetchCall(fetchMock).init?.body))).toEqual({
      username: "Олена",
      contact: "0501234567",
      message: "Де замовлення?",
      shopId: "shop-test",
    });
    expect(screen.getByLabelText(/^Ім’я/)).toHaveValue("");
  });

  it("keeps emails as typed", async () => {
    mockFetch(emptyResponse(404));
    const { user } = renderWithProviders(await ContactsPage());
    const fetchMock = mockFetch(emptyResponse(201));

    await user.type(screen.getByLabelText(/^Ім’я/), "Олена");
    await user.type(screen.getByLabelText(/^Телефон або email/), " a-b@c.ua ");
    await user.type(screen.getByLabelText(/^Повідомлення/), "Привіт");
    await user.click(screen.getByRole("button", { name: "Надіслати" }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(JSON.parse(String(getFetchCall(fetchMock).init?.body)).contact).toBe("a-b@c.ua");
  });
});
