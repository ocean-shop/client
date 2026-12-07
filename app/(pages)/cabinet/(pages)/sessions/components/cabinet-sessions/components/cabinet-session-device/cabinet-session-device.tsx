import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import {
  CABINET_SESSION_DEVICE_CURRENT_BADGE,
  CABINET_SESSION_DEVICE_TILE_CLASS_NAMES,
} from "./constants/cabinet-session-device.constants";
import type { CabinetSessionDeviceProps } from "./types/cabinet-session-device.types";

/** The device icon tile and name, with the current-session badge on the user's own one. */
export const CabinetSessionDevice = ({
  device,
  isCurrent,
  children,
}: CabinetSessionDeviceProps) => {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span
        className={`flex h-10 w-10 flex-none items-center justify-center rounded-[11px] ${
          CABINET_SESSION_DEVICE_TILE_CLASS_NAMES[isCurrent ? "current" : "idle"]
        }`}
      >
        <MaterialIcon name={device.icon} className="text-[21px]" />
      </span>

      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 pt-px">
          <span className="text-[14.5px] font-semibold text-foreground">{device.label}</span>
          {isCurrent && (
            <span className="flex h-[22px] items-center gap-1 rounded-full bg-accent-soft px-2 text-[11.5px] font-semibold text-accent-dark">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {CABINET_SESSION_DEVICE_CURRENT_BADGE}
            </span>
          )}
        </div>
        {children}
      </div>
    </div>
  );
};
