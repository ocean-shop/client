import type { UserSessionDevice } from "../../../../../types/sessions.types";

export type CabinetSessionDeviceProps = {
  device: UserSessionDevice;
  /** Highlights the tile and adds the "Поточна сесія" badge. */
  isCurrent?: boolean;
  /** Lines under the device name, e.g. the user agent or the dialog's summary. */
  children?: React.ReactNode;
};
