import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { createElement, type ImgHTMLAttributes } from "react";
import { afterEach, beforeEach, vi } from "vitest";
import { cookieStore, requestHeaders, resetNextHeadersMock } from "./mocks/next-headers";
import {
  mockRouter,
  NavigationSignal,
  navigationState,
  resetNextNavigationMock,
} from "./mocks/next-navigation";

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => cookieStore),
  headers: vi.fn(async () => requestHeaders),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => mockRouter,
  usePathname: () => navigationState.pathname,
  useSearchParams: () => navigationState.searchParams,
  redirect: (url: string) => {
    throw new NavigationSignal("redirect", url);
  },
  permanentRedirect: (url: string) => {
    throw new NavigationSignal("permanentRedirect", url);
  },
  notFound: () => {
    throw new NavigationSignal("notFound");
  },
}));

vi.mock("next/cache", () => ({
  refresh: vi.fn(),
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

// The optimizing loader needs the Next server; a plain <img> is enough to assert src and alt.
const NEXT_IMAGE_ONLY_PROPS = vi.hoisted(
  () =>
    new Set([
      "fill",
      "priority",
      "preload",
      "quality",
      "placeholder",
      "blurDataURL",
      "unoptimized",
      "loader",
    ])
);

vi.mock("next/image", () => ({
  default: (props: ImgHTMLAttributes<HTMLImageElement> & Record<string, unknown>) =>
    createElement(
      "img",
      Object.fromEntries(Object.entries(props).filter(([key]) => !NEXT_IMAGE_ONLY_PROPS.has(key)))
    ),
}));

// jsdom does no layout, so it leaves out the scrolling APIs components call after a view change.
Element.prototype.scrollIntoView = () => undefined;
Element.prototype.scrollTo = () => undefined;

beforeEach(() => {
  resetNextHeadersMock();
  resetNextNavigationMock();
  window.localStorage.clear();
});

afterEach(() => {
  cleanup();
});
