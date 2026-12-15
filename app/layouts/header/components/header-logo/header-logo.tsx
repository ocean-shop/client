import Image from "next/image";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import { HEADER_BRAND_NAME } from "../../constants/header.constants";
import {
  HEADER_LOGO_ALT,
  HEADER_LOGO_BRAND_CLASS_NAME,
  HEADER_LOGO_FALLBACK_CLASS_NAME,
  HEADER_LOGO_FALLBACK_ICON,
  HEADER_LOGO_HEIGHT_PX,
  HEADER_LOGO_IMAGE_CLASS_NAME,
  HEADER_LOGO_WIDTH_PX,
} from "./constants/header-logo.constants";
import type { HeaderLogoProps } from "./types/header-logo.types";

/**
 * The whole desktop brand mark: the shop's own logo image alone when one is set, otherwise the
 * built-in tile followed by the "Ocean" name.
 */
export const HeaderLogo = ({ logoUrl }: HeaderLogoProps) => {
  if (!logoUrl) {
    return (
      <>
        <MaterialIcon
          name={HEADER_LOGO_FALLBACK_ICON}
          className={HEADER_LOGO_FALLBACK_CLASS_NAME}
        />
        <span className={HEADER_LOGO_BRAND_CLASS_NAME}>{HEADER_BRAND_NAME}</span>
      </>
    );
  }

  return (
    <Image
      src={logoUrl}
      alt={HEADER_LOGO_ALT}
      width={HEADER_LOGO_WIDTH_PX}
      height={HEADER_LOGO_HEIGHT_PX}
      className={HEADER_LOGO_IMAGE_CLASS_NAME}
    />
  );
};
