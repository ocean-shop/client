import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { cartStore } from "@/app/shared/cart/cart-store";
import { getFavoriteProductIdsAction } from "@/app/shared/favorites/actions/get-favorite-product-ids";
import type { ProductDetails } from "@/app/shared/products/types/products.types";
import {
  buildProduct,
  buildProductDetails,
  buildVariation,
  PRODUCT_ID,
  SECOND_VARIATION_ID,
} from "@/test/fixtures/products";
import { mockRouter } from "@/test/mocks/next-navigation";
import { jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { ALL_SHOP_FEATURES, renderWithProviders } from "@/test/utils/render";
import { createProductQuickOrderAction } from "./actions/create-product-quick-order";
import { createProductReviewAction } from "./actions/create-product-review";
import { getProductReviewAuthorAction } from "./actions/get-product-review-author";
import { getProductReviewsAction } from "./actions/get-product-reviews";
import { ProductLanding } from "./components/product-landing/product-landing";
import { buildProductLandingBlocksHelper } from "./components/product-landing/helpers/build-product-landing-blocks";
import { getProductLandingSectionsHelper } from "./components/product-landing/helpers/get-product-landing-sections";
import { ProductRelated } from "./components/product-related/product-related";
import { readProductRelatedCarouselPositionHelper } from "./components/product-related/components/product-related-carousel/helpers/read-product-related-carousel-position";
import { ProductSkeleton } from "./components/product-skeleton/product-skeleton";
import { parseProductPerksContentHelper } from "./components/product-view/components/product-info/components/product-delivery/helpers/parse-product-perks-content";
import { ProductDelivery } from "./components/product-view/components/product-info/components/product-delivery/product-delivery";
import { buildProductReviewInitialsHelper } from "./components/product-view/components/product-info/components/product-reviews/components/product-reviews-list/components/product-review-card/helpers/build-product-review-initials";
import { formatProductReviewsMoreLabelHelper } from "./components/product-view/components/product-info/components/product-reviews/components/product-reviews-list/helpers/format-product-reviews-more-label";
import { ProductView } from "./components/product-view/product-view";
import type { ProductReview, ProductReviewsResponse } from "./types/product-review.types";

vi.mock("./actions/create-product-quick-order", () => ({
  createProductQuickOrderAction: vi.fn(),
}));
vi.mock("./actions/create-product-review", () => ({ createProductReviewAction: vi.fn() }));
vi.mock("./actions/get-product-review-author", () => ({
  getProductReviewAuthorAction: vi.fn(),
}));
vi.mock("./actions/get-product-reviews", () => ({ getProductReviewsAction: vi.fn() }));
vi.mock("@/app/shared/favorites/actions/get-favorite-product-ids", () => ({
  getFavoriteProductIdsAction: vi.fn(),
}));

const buildReview = (overrides: Partial<ProductReview> = {}): ProductReview => ({
  id: "r1",
  productId: PRODUCT_ID,
  name: "Олена Коваль",
  advantages: "Смак",
  drawbacks: "Ціна",
  comment: "Дуже добре",
  rating: 4,
  approvedPurchase: true,
  isUseful: 0,
  createdAt: "2026-11-02T10:00:00.000Z",
  ...overrides,
});

const NO_REVIEWS: ProductReviewsResponse = {
  items: [],
  total: 0,
  page: 1,
  limit: 5,
  totalPages: 0,
};

const IMAGES = [
  { id: "i1", url: "https://cdn.test/1.jpg", alt: "Перше" },
  { id: "i2", url: "https://cdn.test/2.jpg", alt: null },
  { id: "i3", url: "https://cdn.test/3.jpg", alt: "Третє" },
];

const renderView = (
  product: ProductDetails = buildProductDetails(),
  reviews: ProductReviewsResponse = NO_REVIEWS,
  features = {}
) =>
  renderWithProviders(
    <ProductView
      product={product}
      breadcrumbItems={[{ label: "Головна", href: "/" }, { label: product.name }]}
      reviews={reviews}
      perks={<ProductDelivery cards={parseProductPerksContentHelper(null)} />}
    />,
    { features: { ...ALL_SHOP_FEATURES, ...features } }
  );

beforeEach(() => {
  vi.mocked(createProductQuickOrderAction).mockReset();
  vi.mocked(createProductReviewAction).mockReset();
  vi.mocked(getProductReviewAuthorAction).mockReset();
  vi.mocked(getProductReviewsAction).mockReset();
  vi.mocked(getFavoriteProductIdsAction).mockResolvedValue(null);
});

afterEach(() => {
  cartStore.clear();
  cartStore.close();
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
});

describe("ProductView", () => {
  it("shows the product and adds the chosen quantity to the cart", async () => {
    const { user } = renderView();

    expect(screen.getByRole("heading", { level: 1, name: "Морська сіль" })).toBeInTheDocument();
    expect(screen.getByText("В наявності")).toBeInTheDocument();
    expect(screen.getByText("Код: SKU-1")).toBeInTheDocument();
    expect(screen.getByText("Опис товару")).toBeInTheDocument();
    expect(screen.getByText("Новинка")).toBeInTheDocument();
    expect(screen.getByText("Доставка завтра")).toBeInTheDocument();
    expect(screen.getByText(/Ще ніхто не залишив відгук/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Збільшити кількість" }));
    await user.click(screen.getByRole("button", { name: /Додати в кошик/ }));

    expect(cartStore.getItems()).toEqual([expect.objectContaining({ quantity: 2 })]);
    expect(toastStore.getSnapshot()).toHaveLength(1);
  });

  it("switches variations and disables buying an unavailable one", async () => {
    const product = buildProductDetails({
      variations: [
        buildVariation(),
        buildVariation({
          id: SECOND_VARIATION_ID,
          title: null,
          name: null,
          available: false,
          isDefault: false,
          images: [],
        }),
      ],
    });
    const { user } = renderView(product);

    expect(screen.getByRole("button", { name: /Мала/ })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: /Варіант 2/ }));

    expect(screen.getByRole("button", { name: /Варіант 2/ })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getAllByText("Немає в наявності").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Немає в наявності" })).toBeDisabled();
  });

  it("hides one-click buying when it is switched off", () => {
    renderView(buildProductDetails({ description: "", tags: [] }), NO_REVIEWS, {
      isOneClickPurchaseEnabled: false,
    });

    expect(screen.queryByRole("button", { name: "Купити в 1 клік" })).not.toBeInTheDocument();
    expect(screen.queryByText("Теги:")).not.toBeInTheDocument();
  });
});

describe("ProductGallery", () => {
  it("pages through photos and the lightbox", async () => {
    const { user } = renderView(buildProductDetails({ images: IMAGES }));

    await user.click(screen.getAllByRole("button", { name: "Морська сіль — 2" })[0]);
    expect(screen.getAllByRole("button", { name: "Морська сіль — 2" })[0]).toHaveAttribute(
      "aria-current",
      "true"
    );

    await user.click(screen.getByRole("button", { name: "Збільшити фото" }));
    const lightbox = screen.getByRole("dialog", { name: "Фото товару на весь екран" });
    expect(within(lightbox).getByText("2 / 3")).toBeInTheDocument();

    await user.click(within(lightbox).getByRole("button", { name: "Наступне фото" }));
    expect(within(lightbox).getByText("3 / 3")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "ArrowRight" });
    expect(within(lightbox).getByText("1 / 3")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "ArrowLeft" });
    await user.click(within(lightbox).getByRole("button", { name: "Попереднє фото" }));
    expect(within(lightbox).getByText("2 / 3")).toBeInTheDocument();

    await user.click(within(lightbox).getAllByRole("button", { name: "Морська сіль — 1" })[0]);
    expect(within(lightbox).getByText("1 / 3")).toBeInTheDocument();

    await user.click(within(lightbox).getByRole("button", { name: "Закрити фото" }));
    expect(screen.queryByRole("dialog", { name: /Фото товару/ })).not.toBeInTheDocument();
  });

  it("shows a placeholder without photos", () => {
    renderView(buildProductDetails({ images: [] }));

    expect(screen.getByText("image_not_supported")).toBeInTheDocument();
  });
});

describe("ProductQuickOrderModal", () => {
  it("validates, sends and confirms a one-click order", async () => {
    vi.mocked(createProductQuickOrderAction)
      .mockResolvedValueOnce({ ok: false, status: 422, message: "Номер зайнятий" })
      .mockResolvedValueOnce({ ok: true });
    const { user } = renderView();

    await user.click(screen.getByRole("button", { name: "Купити в 1 клік" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Замовити" }));

    expect(within(dialog).getByText("Вкажіть ім’я.")).toBeInTheDocument();
    expect(createProductQuickOrderAction).not.toHaveBeenCalled();

    await user.type(within(dialog).getByLabelText(/^Ім’я/), "Олена");
    await user.type(within(dialog).getByLabelText(/^Телефон/), "0991234567");
    await user.click(within(dialog).getByRole("button", { name: "Замовити" }));

    await waitFor(() =>
      expect(toastStore.getSnapshot()[0]).toMatchObject({
        title: "Не вдалося оформити замовлення",
        message: "Номер зайнятий",
      })
    );

    await user.click(within(dialog).getByRole("button", { name: "Замовити" }));
    await waitFor(() =>
      expect(toastStore.getSnapshot().at(-1)).toMatchObject({ title: "Замовлення прийнято" })
    );
    expect(createProductQuickOrderAction).toHaveBeenLastCalledWith({
      productId: PRODUCT_ID,
      name: "Олена",
      phone: "0991234567",
    });
  });

  it("reports a thrown action and closes on cancel", async () => {
    vi.mocked(createProductQuickOrderAction).mockRejectedValue(new Error("offline"));
    const { user } = renderView();

    await user.click(screen.getByRole("button", { name: "Купити в 1 клік" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText(/^Ім’я/), "Олена");
    await user.type(within(dialog).getByLabelText(/^Телефон/), "0991234567");
    await user.click(within(dialog).getByRole("button", { name: "Замовити" }));

    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(1));

    await user.click(within(dialog).getByRole("button", { name: "Скасувати" }));
    await waitFor(() => expect(dialog).toHaveAttribute("aria-hidden", "true"));
  });
});

describe("ProductReviews", () => {
  it("lists reviews and loads more", async () => {
    vi.mocked(getProductReviewsAction).mockResolvedValue({
      ok: true,
      reviews: {
        items: [buildReview(), buildReview({ id: "r2", name: "Іван", advantages: null })],
        total: 2,
        page: 2,
        limit: 1,
        totalPages: 2,
      },
    });
    const { user } = renderView(buildProductDetails(), {
      items: [buildReview()],
      total: 2,
      page: 1,
      limit: 1,
      totalPages: 2,
    });

    expect(screen.getByText("ОК")).toBeInTheDocument();
    expect(screen.getByText("Підтверджена покупка")).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Оцінка 4 з 5" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Показати ще 1 відгук" }));

    expect(await screen.findByText("Іван")).toBeInTheDocument();
    expect(getProductReviewsAction).toHaveBeenCalledWith(PRODUCT_ID, 2);
    expect(screen.queryByRole("button", { name: /Показати ще/ })).not.toBeInTheDocument();
  });

  it("sends a guest to sign in before writing a review", async () => {
    vi.mocked(getProductReviewAuthorAction).mockResolvedValue({
      isSignedIn: false,
      firstName: null,
    });
    const { user } = renderView();

    await user.click(screen.getByRole("button", { name: /Залишити відгук/ }));

    await waitFor(() =>
      expect(mockRouter.push).toHaveBeenCalledWith(expect.stringMatching(/^\/login/))
    );
  });

  it("reports a failed session check", async () => {
    vi.mocked(getProductReviewAuthorAction).mockRejectedValue(new Error("offline"));
    const { user } = renderView();

    await user.click(screen.getByRole("button", { name: /Залишити відгук/ }));

    await waitFor(() =>
      expect(toastStore.getSnapshot()[0]).toMatchObject({
        title: "Не вдалося відкрити форму відгуку",
      })
    );
  });

  it("validates and sends a review, then offers another", async () => {
    vi.mocked(getProductReviewAuthorAction).mockResolvedValue({
      isSignedIn: true,
      firstName: null,
    });
    vi.mocked(createProductReviewAction)
      .mockResolvedValueOnce({ ok: false, status: 500, message: null })
      .mockResolvedValueOnce({ ok: true });
    const { user } = renderView(buildProductDetails({ variations: [buildVariation()] }));

    await user.click(screen.getByRole("button", { name: /Залишити відгук/ }));
    expect(await screen.findByText(/Ваш відгук про/)).toBeInTheDocument();
    expect(screen.getAllByText("Мала").length).toBeGreaterThan(1);

    await user.click(screen.getByRole("button", { name: /Надіслати відгук/ }));
    expect(screen.getByText("Оберіть оцінку від 1 до 5")).toBeInTheDocument();
    expect(screen.getByText("Вкажіть ім’я")).toBeInTheDocument();

    await user.hover(screen.getByRole("button", { name: "3 з 5" }));
    expect(screen.getByText("Нормально")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "5 з 5" }));
    await user.unhover(screen.getByRole("button", { name: "5 з 5" }));
    expect(screen.getByText("Відмінно")).toBeInTheDocument();

    await user.type(screen.getByLabelText(/^Ваше ім’я/), "Олена");
    await user.type(screen.getByLabelText(/^Переваги/), "Смак");
    await user.type(screen.getByRole("textbox", { name: /Коментар/ }), "Чудово");
    expect(screen.getByText("6 / 1000")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Надіслати відгук/ }));
    await waitFor(() =>
      expect(toastStore.getSnapshot()).toContainEqual(
        expect.objectContaining({ title: "Не вдалося надіслати відгук" })
      )
    );

    await user.click(screen.getByRole("button", { name: /Надіслати відгук/ }));
    expect(await screen.findByText("Дякуємо за відгук!")).toBeInTheDocument();
    expect(createProductReviewAction).toHaveBeenLastCalledWith(
      expect.objectContaining({ rating: 5, name: "Олена", advantages: "Смак", comment: "Чудово" })
    );

    await user.click(screen.getByRole("button", { name: "Написати ще один" }));
    await user.click(screen.getAllByRole("button", { name: /До відгуків/ })[0]);
    expect(screen.getByRole("button", { name: /Залишити відгук/ })).toBeInTheDocument();
  });

  it("signs with the profile name and redirects on an expired session", async () => {
    vi.mocked(getProductReviewAuthorAction).mockResolvedValue({
      isSignedIn: true,
      firstName: "Олена",
    });
    vi.mocked(createProductReviewAction).mockResolvedValueOnce({
      ok: false,
      status: 401,
      message: null,
    });
    vi.mocked(createProductReviewAction).mockRejectedValueOnce(new Error("offline"));
    const { user } = renderView();

    await user.click(screen.getByRole("button", { name: /Залишити відгук/ }));
    await screen.findByText(/Ваш відгук про/);
    expect(screen.queryByLabelText(/^Ваше ім’я/)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "4 з 5" }));
    await user.type(screen.getByRole("textbox", { name: /Коментар/ }), "Добре");
    await user.click(screen.getByRole("button", { name: /Надіслати відгук/ }));

    await waitFor(() => expect(mockRouter.push).toHaveBeenCalled());
    expect(createProductReviewAction).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Олена" })
    );

    await user.click(screen.getByRole("button", { name: /Надіслати відгук/ }));
    await waitFor(() =>
      expect(toastStore.getSnapshot()).toContainEqual(
        expect.objectContaining({ title: "Не вдалося надіслати відгук" })
      )
    );

    await user.click(screen.getByRole("button", { name: "Скасувати" }));
    expect(screen.getByRole("button", { name: /Залишити відгук/ })).toBeInTheDocument();
  });

  it("formats initials and the show-more label", () => {
    expect(buildProductReviewInitialsHelper(" олена коваль петрівна ")).toBe("ОК");
    expect(formatProductReviewsMoreLabelHelper(3)).toBe("Показати ще 3 відгуки");
    expect(formatProductReviewsMoreLabelHelper(12)).toBe("Показати ще 12 відгуків");
  });
});

describe("ProductLanding", () => {
  const landingProduct = buildProductDetails({
    images: IMAGES,
    aiLanding: {
      generatedAt: "2026-11-01T00:00:00.000Z",
      content: {
        version: 1,
        sections: [
          {
            type: "features",
            title: "Чому вона",
            items: [
              { icon: "leaf", title: "Природна", text: "Без домішок" },
              { icon: "unknown" as "leaf", title: "Інше", text: "" },
            ],
          },
          { type: "faq", title: "Питання", items: [{ question: "Скільки?", answer: "500 г" }] },
          { type: "hero", title: "Сіль моря", subtitle: "Смак", imageIndex: 0, ctaLabel: "Купити" },
          {
            type: "highlight",
            title: "Видобуток",
            text: "Вручну",
            imageIndex: 1,
            imagePosition: "left",
          },
          { type: "specs", title: "Дані", rows: [{ label: "Вага", value: "500 г" }] },
          { type: "hero", title: "Дубль", subtitle: "", imageIndex: null, ctaLabel: "" },
          { type: "specs", title: "", rows: [] },
        ],
      },
    },
  });

  it("orders, numbers and pairs the sections", () => {
    const blocks = buildProductLandingBlocksHelper(getProductLandingSectionsHelper(landingProduct));

    expect(blocks.map((block) => [block.section.type, block.number, block.width])).toEqual([
      ["hero", "01", "full"],
      ["features", "02", "full"],
      ["highlight", "03", "full"],
      ["specs", "04", "half-start"],
      ["faq", "05", "half-end"],
    ]);
    expect(blocks.map((block) => block.mediaSide)).toEqual(["end", "start", "start", "end", "end"]);
  });

  it("drops landings it cannot draw", () => {
    expect(getProductLandingSectionsHelper(buildProductDetails())).toEqual([]);
    expect(
      getProductLandingSectionsHelper(
        buildProductDetails({
          aiLanding: { generatedAt: "", content: { version: 2, sections: [] } },
        })
      )
    ).toEqual([]);

    const { container } = render(<ProductLanding product={buildProductDetails()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("renders every section and scrolls back to the buy box", async () => {
    const buyBox = document.createElement("div");
    buyBox.id = "product-buy-box";
    buyBox.scrollIntoView = vi.fn();
    document.body.append(buyBox);
    vi.stubGlobal(
      "matchMedia",
      vi.fn(() => ({ matches: true }))
    );
    const { user } = renderWithProviders(<ProductLanding product={landingProduct} />);

    expect(screen.getByRole("heading", { name: "Про товар" })).toBeInTheDocument();
    expect(screen.getByText("Без домішок")).toBeInTheDocument();
    expect(screen.getByText("500 г", { selector: "dd" })).toBeInTheDocument();
    expect(screen.getByText("Скільки?")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Купити/ }));
    expect(buyBox.scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "center" });

    buyBox.remove();
    await user.click(screen.getByRole("button", { name: /Купити/ }));
  });
});

describe("ProductRelated", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(private readonly callback: () => void) {}
        observe() {
          this.callback();
        }
        disconnect() {}
      }
    );
  });

  it("renders nothing without related products", async () => {
    mockFetch(jsonResponse([]));

    expect(await ProductRelated({ productId: PRODUCT_ID })).toBeNull();
  });

  it("lists related products with carousel arrows", async () => {
    mockFetch(
      jsonResponse([buildProduct(), buildProduct({ id: "p2", slug: "p2", name: "Друга" })])
    );
    const element = await ProductRelated({ productId: PRODUCT_ID });
    const view = renderWithProviders(<>{element}</>);

    expect(screen.getByRole("heading", { name: "Супутні товари" })).toBeInTheDocument();
    expect(screen.getByText("Друга")).toBeInTheDocument();
    view.unmount();
  });

  it("reads the carousel position in whole cards", () => {
    const track = document.createElement("div");
    const item = document.createElement("div");
    track.append(item);
    Object.defineProperties(item, { offsetWidth: { value: 100 } });
    Object.defineProperties(track, {
      scrollWidth: { value: 500 },
      clientWidth: { value: 200 },
      scrollLeft: { value: 100, writable: true },
    });

    expect(readProductRelatedCarouselPositionHelper(track)).toEqual({
      index: 1,
      maxIndex: 3,
      step: 100,
    });

    track.scrollLeft = 300;
    expect(readProductRelatedCarouselPositionHelper(track).index).toBe(3);
    expect(readProductRelatedCarouselPositionHelper(document.createElement("div"))).toEqual({
      index: 0,
      maxIndex: 0,
      step: 0,
    });
  });
});

describe("ProductSkeleton", () => {
  it("renders the placeholder layout", () => {
    const { container } = render(<ProductSkeleton />);

    expect(container.querySelector(".animate-pulse")).not.toBeNull();
  });
});
