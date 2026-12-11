"use client";

import { usePathname } from "next/navigation";
import { Breadcrumb } from "@/app/ui/breadcrumb/breadcrumb";
import { INFO_HOME_LABEL, INFO_HOME_PATH } from "../../constants/info.constants";
import { findInfoMenuItemHelper } from "../../helpers/find-info-menu-item";

/** Desktop trail "Головна → page"; mobile shows the chip row instead. */
export const InfoBreadcrumb = () => {
  const item = findInfoMenuItemHelper(usePathname());

  if (!item) return null;

  return (
    <div className="hidden lg:block">
      <Breadcrumb
        items={[{ label: INFO_HOME_LABEL, href: INFO_HOME_PATH }, { label: item.label }]}
      />
    </div>
  );
};
