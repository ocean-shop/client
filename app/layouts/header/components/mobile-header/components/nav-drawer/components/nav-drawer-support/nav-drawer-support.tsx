import { NAV_DRAWER_SUPPORT_LABEL } from "./constants/nav-drawer-support.constants";
import type { NavDrawerSupportProps } from "./types/nav-drawer-support.types";

export const NavDrawerSupport = ({ support }: NavDrawerSupportProps) => {
  return (
    <div className="flex shrink-0 flex-col gap-1.5 rounded-[14px] bg-accent-soft p-4">
      <div className="text-xs font-semibold uppercase tracking-[.1em] text-accent">
        {NAV_DRAWER_SUPPORT_LABEL}
      </div>
      <div className="font-heading text-[17px] font-semibold text-foreground">{support.phone}</div>
      <div className="text-sm text-muted">{support.email}</div>
      <div className="text-[13px] text-muted">{support.hours}</div>
    </div>
  );
};
