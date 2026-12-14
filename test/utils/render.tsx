import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactElement, ReactNode } from "react";
import { AuthUserProvider } from "@/app/core/providers/auth-user-provider/auth-user-provider";
import { ShopFeaturesProvider } from "@/app/core/providers/shop-features-provider/shop-features-provider";
import { SHOP_SETTINGS_FALLBACK_FEATURES } from "@/app/shared/shop-settings/constants/shop-settings.constants";
import type { AuthUser } from "@/app/shared/auth/types/auth.types";
import type { ShopFeatures } from "@/app/shared/shop-settings/types/shop-settings.types";

export const TEST_AUTH_USER: AuthUser = {
  id: "user-1",
  email: "user@example.com",
  mobileNumber: "+380501234567",
  role: "client",
};

export const ALL_SHOP_FEATURES: ShopFeatures = {
  isUkrposhtaEnabled: true,
  isPhoneLoginEnabled: true,
  isAutomaticPaymentEnabled: true,
  isOneClickPurchaseEnabled: true,
  isCouponsEnabled: true,
};

type RenderWithProvidersOptions = Omit<RenderOptions, "wrapper"> & {
  features?: Partial<ShopFeatures>;
  user?: AuthUser | null;
  queryClient?: QueryClient;
};

/** A query client that fails fast and never refetches, so tests stay deterministic. */
export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: Infinity, staleTime: Infinity },
      mutations: { retry: false },
    },
  });

/**
 * Renders `ui` inside the app's client providers (query client, shop features, auth user) and
 * returns a `user-event` instance alongside the usual render result.
 */
export const renderWithProviders = (
  ui: ReactElement,
  {
    features,
    user = TEST_AUTH_USER,
    queryClient = createTestQueryClient(),
    ...options
  }: RenderWithProvidersOptions = {}
) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <ShopFeaturesProvider features={{ ...SHOP_SETTINGS_FALLBACK_FEATURES, ...features }}>
        {user ? <AuthUserProvider user={user}>{children}</AuthUserProvider> : children}
      </ShopFeaturesProvider>
    </QueryClientProvider>
  );

  return {
    user: userEvent.setup(),
    queryClient,
    ...render(ui, { wrapper: Wrapper, ...options }),
  };
};
