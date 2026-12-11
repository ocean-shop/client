import { INFO_MENU_ITEMS } from "../constants/info.constants";
import type { InfoMenuItem } from "../types/info.types";

/** The menu item for the given info page, or `null` for a page that isn't in the menu. */
export const findInfoMenuItemHelper = (pathname: string): InfoMenuItem | null => {
  return INFO_MENU_ITEMS.find((menuItem) => menuItem.href === pathname) ?? null;
};
