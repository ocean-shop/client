import { Button } from "@/app/ui/button/button";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import {
  CABINET_SESSION_REVOKE_BUTTON_BASE_CLASS_NAME,
  CABINET_SESSION_REVOKE_BUTTON_ICON,
  CABINET_SESSION_REVOKE_BUTTON_ICON_CLASS_NAMES,
  CABINET_SESSION_REVOKE_BUTTON_SIZE_CLASS_NAMES,
} from "./constants/cabinet-session-revoke-button.constants";
import type { CabinetSessionRevokeButtonProps } from "./types/cabinet-session-revoke-button.types";

/** The outlined red "Розлогінити" button used in the header, the table and the mobile cards. */
export const CabinetSessionRevokeButton = ({
  size,
  onClick,
  disabled,
  ariaLabel,
  className,
  children,
}: CabinetSessionRevokeButtonProps) => {
  return (
    <Button
      variant="unstyled"
      size="auto"
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`${CABINET_SESSION_REVOKE_BUTTON_BASE_CLASS_NAME} ${
        CABINET_SESSION_REVOKE_BUTTON_SIZE_CLASS_NAMES[size]
      } ${className ?? ""}`}
    >
      <MaterialIcon
        name={CABINET_SESSION_REVOKE_BUTTON_ICON}
        className={CABINET_SESSION_REVOKE_BUTTON_ICON_CLASS_NAMES[size]}
      />
      {children}
    </Button>
  );
};
