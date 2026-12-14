import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/app/core/api/api-error";
import { getShopSettings } from "@/app/shared/shop-settings/api/get-shop-settings";
import { SHOP_SETTINGS_FALLBACK } from "@/app/shared/shop-settings/constants/shop-settings.constants";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { ALL_SHOP_FEATURES } from "@/test/utils/render";
import { getDeliveryPointsAction } from "./actions/get-delivery-points";
import { searchDeliveryCitiesAction } from "./actions/search-delivery-cities";
import { DELIVERY_POPULAR_CITIES } from "./constants/delivery.constants";
import { filterUkrposhtaPostOfficesHelper } from "./helpers/filter-ukrposhta-post-offices";
import { findUkrposhtaCityHelper } from "./helpers/find-ukrposhta-city";
import { getDeliveryErrorStatusHelper } from "./helpers/get-delivery-error-status";
import { isDeliveryCarrierEnabledHelper } from "./helpers/is-delivery-carrier-enabled";
import { mapNovaPoshtaSettlementHelper } from "./helpers/map-nova-poshta-settlement";
import { mapNovaPoshtaWarehouseHelper } from "./helpers/map-nova-poshta-warehouse";
import { mapUkrposhtaPostOfficeHelper } from "./helpers/map-ukrposhta-post-office";
import { unwrapUkrposhtaEntriesHelper } from "./helpers/unwrap-ukrposhta-entries";
import type {
  DeliveryCity,
  NovaPoshtaWarehouse,
  UkrposhtaCity,
  UkrposhtaPostOffice,
} from "./types/delivery.types";

vi.mock("@/app/shared/shop-settings/api/get-shop-settings", () => ({
  getShopSettings: vi.fn(),
}));

const kyiv = DELIVERY_POPULAR_CITIES[0];

const warehouse = (overrides: Partial<NovaPoshtaWarehouse> = {}): NovaPoshtaWarehouse => ({
  Ref: "w1",
  Number: "7",
  Description: "Відділення №7 (до 10 кг): вул. Хоткевича, 8",
  ShortAddress: "Київ, Хоткевича, 8",
  CategoryOfWarehouse: "Branch",
  PlaceMaxWeightAllowed: "10",
  Schedule: { Monday: "08:00-20:00", Saturday: "-", Sunday: "10:00-16:00" },
  ...overrides,
});

const office = (overrides: Partial<UkrposhtaPostOffice> = {}): UkrposhtaPostOffice => ({
  ID: "o1",
  POSTINDEX: "01001",
  ADDRESS: "вул. Хрещатик, 22",
  TYPE_SHORT: "МВПЗ",
  LOCK_CODE: "0",
  POSTTERMINAL: "0",
  ...overrides,
});

const ukrCity = (overrides: Partial<UkrposhtaCity> = {}): UkrposhtaCity => ({
  CITY_ID: "c1",
  CITY_UA: "Київ",
  REGION_ID: "r1",
  REGION_UA: "Київ",
  DISTRICT_ID: "d1",
  DISTRICT_UA: "Київ",
  NEW_DISTRICT_UA: null,
  ...overrides,
});

const novaPoshta = (data: unknown[], success = true) => jsonResponse({ success, data, errors: [] });

beforeEach(() => {
  vi.stubEnv("NOVA_POSHTA_API_KEY", "np-key");
  vi.stubEnv("UKRPOSHTA_API_TOKEN", "up-token");
  vi.mocked(getShopSettings).mockResolvedValue({
    ...SHOP_SETTINGS_FALLBACK,
    features: ALL_SHOP_FEATURES,
  });
});

afterEach(() => {
  vi.useRealTimers();
});

describe("delivery helpers", () => {
  it("maps Nova Poshta settlements and warehouses", () => {
    expect(
      mapNovaPoshtaSettlementHelper({
        MainDescription: "Бровари",
        Area: "Київська",
        Region: "Броварський",
        DeliveryCity: "ref",
        ParentRegionCode: "обл.",
        RegionTypesCode: "р-н",
      })
    ).toEqual({
      id: "ref",
      name: "Бровари",
      area: "Київська",
      district: "Броварський",
      region: "Броварський р-н, Київська обл.",
    });

    expect(mapNovaPoshtaWarehouseHelper(warehouse())).toEqual({
      id: "w1",
      title: "Відділення №7",
      address: "вул. Хоткевича, 8",
      meta: "Пн–Пт 08:00-20:00 · Нд 10:00-16:00 · до 10 кг",
    });
    expect(
      mapNovaPoshtaWarehouseHelper(
        warehouse({
          Description: "Поштомат",
          CategoryOfWarehouse: "Unknown" as never,
          PlaceMaxWeightAllowed: "0",
          Schedule: {},
        })
      )
    ).toMatchObject({ title: "Відділення №7", address: "Київ, Хоткевича, 8", meta: "" });
  });

  it("maps, filters and unwraps Ukrposhta data", () => {
    expect(mapUkrposhtaPostOfficeHelper(office({ TYPE_SHORT: null }))).toEqual({
      id: "o1",
      title: "Відділення 01001",
      address: "вул. Хрещатик, 22",
      meta: "",
    });

    const offices = [
      office({ ID: "b", POSTINDEX: "01002" }),
      office({ ID: "a" }),
      office({ ID: "locked", LOCK_CODE: "1" }),
      office({ ID: "terminal", POSTTERMINAL: "1" }),
    ];
    expect(filterUkrposhtaPostOfficesHelper(offices, "").map(({ ID }) => ID)).toEqual(["a", "b"]);
    expect(filterUkrposhtaPostOfficesHelper(offices, " 01002 ").map(({ ID }) => ID)).toEqual(["b"]);

    expect(unwrapUkrposhtaEntriesHelper({})).toEqual([]);
    expect(unwrapUkrposhtaEntriesHelper({ Entries: { Entry: 1 } })).toEqual([1]);
    expect(unwrapUkrposhtaEntriesHelper({ Entries: { Entry: [1, 2] } })).toEqual([1, 2]);
  });

  it("matches the Ukrposhta city by region and district", () => {
    const city: DeliveryCity = {
      id: "x",
      name: "Бровари",
      area: "Київська",
      district: "Броварський",
      region: "",
    };
    const wrongRegion = ukrCity({ CITY_ID: "1", CITY_UA: "Бровари", REGION_UA: "Львівська" });
    const rightRegion = ukrCity({ CITY_ID: "2", CITY_UA: "Бровари", REGION_UA: "Київська" });
    const rightDistrict = ukrCity({
      CITY_ID: "3",
      CITY_UA: "Бровари",
      REGION_UA: "Київська",
      NEW_DISTRICT_UA: "Броварський",
    });

    expect(findUkrposhtaCityHelper([wrongRegion, rightRegion, rightDistrict], city)?.CITY_ID).toBe(
      "3"
    );
    expect(findUkrposhtaCityHelper([ukrCity()], kyiv)?.CITY_ID).toBe("c1");
    expect(findUkrposhtaCityHelper([], kyiv)).toBeUndefined();
  });

  it("maps errors to statuses and checks carriers", () => {
    const timeout = new Error("timeout");
    timeout.name = "TimeoutError";

    expect(getDeliveryErrorStatusHelper(new ApiError(429))).toBe(429);
    expect(getDeliveryErrorStatusHelper(timeout)).toBe(504);
    expect(getDeliveryErrorStatusHelper("boom")).toBe(502);

    expect(isDeliveryCarrierEnabledHelper("nova", SHOP_SETTINGS_FALLBACK.features)).toBe(true);
    expect(isDeliveryCarrierEnabledHelper("ukr", SHOP_SETTINGS_FALLBACK.features)).toBe(false);
  });
});

describe("searchDeliveryCitiesAction", () => {
  it("returns no cities for a blank term without calling the carrier", async () => {
    const fetchMock = mockFetch(novaPoshta([]));

    await expect(searchDeliveryCitiesAction("   ")).resolves.toEqual({ ok: true, cities: [] });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("searches Nova Poshta settlements", async () => {
    const fetchMock = mockFetch(
      novaPoshta([
        {
          TotalCount: 1,
          Addresses: [
            {
              MainDescription: "Київ",
              Area: "",
              Region: "",
              DeliveryCity: "ref",
              ParentRegionCode: "",
              RegionTypesCode: "",
            },
          ],
        },
      ])
    );

    await expect(searchDeliveryCitiesAction(" Київ ")).resolves.toEqual({
      ok: true,
      cities: [{ id: "ref", name: "Київ", area: "", district: "", region: "" }],
    });

    const body = JSON.parse(String(getFetchCall(fetchMock).init.body));
    expect(body).toMatchObject({
      apiKey: "np-key",
      calledMethod: "searchSettlements",
      methodProperties: { CityName: "Київ" },
    });
  });

  it("handles an empty answer and reports failures", async () => {
    mockFetch(novaPoshta([]));
    await expect(searchDeliveryCitiesAction("Х")).resolves.toEqual({ ok: true, cities: [] });

    mockFetch(emptyResponse(500));
    await expect(searchDeliveryCitiesAction("Київ")).resolves.toEqual({ ok: false, status: 500 });

    vi.stubEnv("NOVA_POSHTA_API_KEY", "");
    await expect(searchDeliveryCitiesAction("Київ")).resolves.toEqual({ ok: false, status: 503 });
  });

  it("retries a throttled call once before giving up", async () => {
    vi.useFakeTimers();
    const fetchMock = mockFetch(novaPoshta([], false));

    const result = searchDeliveryCitiesAction("Київ");
    await vi.runAllTimersAsync();

    await expect(result).resolves.toEqual({ ok: false, status: 502 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("getDeliveryPointsAction", () => {
  it("lists Nova Poshta branches without parcel lockers", async () => {
    const fetchMock = mockFetch(
      novaPoshta([warehouse(), warehouse({ Ref: "p1", CategoryOfWarehouse: "Postomat" })])
    );

    const result = await getDeliveryPointsAction({
      carrier: "nova",
      method: "branch",
      city: kyiv,
      searchTerm: " 7 ",
    });

    expect(result).toEqual({ ok: true, points: [expect.objectContaining({ id: "w1" })] });
    expect(JSON.parse(String(getFetchCall(fetchMock).init.body)).methodProperties).toEqual({
      CityRef: kyiv.id,
      FindByString: "7",
      Limit: "50",
      Page: "1",
    });
  });

  it("filters parcel lockers by their type", async () => {
    const fetchMock = mockFetch(
      novaPoshta([warehouse({ Ref: "p1", CategoryOfWarehouse: "Postomat" })])
    );

    const result = await getDeliveryPointsAction({
      carrier: "nova",
      method: "postomat",
      city: kyiv,
      searchTerm: "",
    });

    expect(result).toEqual({ ok: true, points: [expect.objectContaining({ id: "p1" })] });
    expect(
      JSON.parse(String(getFetchCall(fetchMock).init.body)).methodProperties.TypeOfWarehouseRef
    ).toBeDefined();
  });

  it("lists Ukrposhta offices of the matching city", async () => {
    const fetchMock = mockFetch(
      jsonResponse({ Entries: { Entry: ukrCity() } }),
      jsonResponse({ Entries: { Entry: [office()] } })
    );

    await expect(
      getDeliveryPointsAction({ carrier: "ukr", method: "branch", city: kyiv, searchTerm: "" })
    ).resolves.toEqual({ ok: true, points: [expect.objectContaining({ id: "o1" })] });

    const { url, init } = getFetchCall(fetchMock, 1);
    expect(url).toContain("get_postoffices_by_city_id?city_id=c1&district_id=d1&region_id=r1");
    expect(init.headers).toMatchObject({ Authorization: "Bearer up-token" });
  });

  it("returns no points for an unknown Ukrposhta city", async () => {
    const fetchMock = mockFetch(jsonResponse({ Entries: null }));

    await expect(
      getDeliveryPointsAction({ carrier: "ukr", method: "branch", city: kyiv, searchTerm: "" })
    ).resolves.toEqual({ ok: true, points: [] });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("returns no points while Ukrposhta is off, and reports failures", async () => {
    vi.mocked(getShopSettings).mockResolvedValue(SHOP_SETTINGS_FALLBACK);
    const fetchMock = mockFetch(emptyResponse(500));

    await expect(
      getDeliveryPointsAction({ carrier: "ukr", method: "branch", city: kyiv, searchTerm: "" })
    ).resolves.toEqual({ ok: true, points: [] });
    expect(fetchMock).not.toHaveBeenCalled();

    vi.stubEnv("UKRPOSHTA_API_TOKEN", "");
    vi.mocked(getShopSettings).mockResolvedValue({
      ...SHOP_SETTINGS_FALLBACK,
      features: ALL_SHOP_FEATURES,
    });
    await expect(
      getDeliveryPointsAction({ carrier: "ukr", method: "branch", city: kyiv, searchTerm: "" })
    ).resolves.toEqual({ ok: false, status: 503 });
  });
});
