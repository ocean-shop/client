"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useScrollActiveIntoView } from "@/app/core/hooks/use-scroll-active-into-view";
import { INFO_MENU_ITEMS } from "../../constants/info.constants";
import {
  INFO_MOBILE_NAV_CHIP_ACTIVE_CLASS_NAME,
  INFO_MOBILE_NAV_CHIP_CLASS_NAME,
  INFO_MOBILE_NAV_CHIP_IDLE_CLASS_NAME,
} from "./constants/info-mobile-nav.constants";

/** Mobile and tablet navigation between the info pages: a sticky row of chips. */
export const InfoMobileNav = () => {
  const pathname = usePathname();
  // The row is wider than a phone, so bring the current page's chip into view.
  const navRef = useScrollActiveIntoView<HTMLElement>(pathname);

  return (
    <nav
      ref={navRef}
      className="sticky top-[var(--mobile-header-height)] z-20 flex gap-1.5 overflow-x-auto border-y border-border-soft bg-background px-4 py-2.5 [scrollbar-width:none] lg:hidden"
    >
      {INFO_MENU_ITEMS.map((item) => {
        const isActive = item.href === pathname;

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={`${INFO_MOBILE_NAV_CHIP_CLASS_NAME} ${
              isActive
                ? INFO_MOBILE_NAV_CHIP_ACTIVE_CLASS_NAME
                : INFO_MOBILE_NAV_CHIP_IDLE_CLASS_NAME
            }`}
          >
            {item.shortLabel}
          </Link>
        );
      })}
    </nav>
  );
};
