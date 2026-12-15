import Image from "next/image";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import {
  HEADER_LOGO_ALT,
  HEADER_LOGO_FALLBACK_CLASS_NAME,
  HEADER_LOGO_FALLBACK_ICON,
  HEADER_LOGO_IMAGE_CLASS_NAME,
  HEADER_LOGO_SIZE_PX,
} from "./constants/header-logo.constants";
import type { HeaderLogoProps } from "./types/header-logo.types";

/** The shop's own logo in the 26×26 box, or the built-in tile when the shop has none. */
export const HeaderLogo = ({ logoUrl }: HeaderLogoProps) => {
  if (!logoUrl) {
    return (
      <MaterialIcon name={HEADER_LOGO_FALLBACK_ICON} className={HEADER_LOGO_FALLBACK_CLASS_NAME} />
    );
  }

  return (
    <Image
      src={logoUrl}
      alt={HEADER_LOGO_ALT}
      width={HEADER_LOGO_SIZE_PX}
      height={HEADER_LOGO_SIZE_PX}
      priority
      className={HEADER_LOGO_IMAGE_CLASS_NAME}
    />
  );
};
