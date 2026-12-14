import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { addFavoriteProductAction } from "@/app/shared/favorites/actions/add-favorite-product";
import { getFavoriteProductIdsAction } from "@/app/shared/favorites/actions/get-favorite-product-ids";
import { removeFavoriteProductAction } from "@/app/shared/favorites/actions/remove-favorite-product";
import { mapProductToCardDataHelper } from "@/app/shared/products/helpers/map-product-to-card-data";
import { buildProduct, PRODUCT_ID } from "@/test/fixtures/products";
import { mockRouter } from "@/test/mocks/next-navigation";
import { renderWithProviders } from "@/test/utils/render";
import { CabinetFavorites } from "./components/cabinet-favorites/cabinet-favorites";

vi.mock("@/app/shared/favorites/actions/get-favorite-product-ids", () => ({
  getFavoriteProductIdsAction: vi.fn(),
}));
vi.mock("@/app/shared/favorites/actions/add-favorite-product", () => ({
  addFavoriteProductAction: vi.fn(),
}));
vi.mock("@/app/shared/favorites/actions/remove-favorite-product", () => ({
  removeFavoriteProductAction: vi.fn(),
}));

beforeEach(() => {
  vi.mocked(getFavoriteProductIdsAction).mockResolvedValue([PRODUCT_ID, "p2"]);
  vi.mocked(removeFavoriteProductAction).mockResolvedValue({ ok: true });
  vi.mocked(addFavoriteProductAction).mockResolvedValue({ ok: true });
});

describe("CabinetFavorites", () => {
  it("shows an empty state on the first page", () => {
    renderWithProviders(<CabinetFavorites products={[]} total={0} page={1} totalPages={0} />);

    expect(screen.getByText("Ви ще нічого не додали в обране")).toBeInTheDocument();
  });

  it("lists favourites, leaves a cleared one out of the count and pages", async () => {
    const products = [
      mapProductToCardDataHelper(buildProduct()),
      mapProductToCardDataHelper(buildProduct({ id: "p2", slug: "p2", name: "Друга" })),
    ];
    const { user } = renderWithProviders(
      <CabinetFavorites products={products} total={2} page={1} totalPages={2} />
    );

    expect(screen.getByText("Морська сіль")).toBeInTheDocument();
    expect(await screen.findByText("2 товари")).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: /Прибрати з обраного/ })[0]);
    expect(await screen.findByText("1 товар")).toBeInTheDocument();
    expect(screen.getByText("Морська сіль")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "2" }));
    expect(mockRouter.push).toHaveBeenCalled();
  });
});
