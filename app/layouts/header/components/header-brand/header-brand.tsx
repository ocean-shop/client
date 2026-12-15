import Image from "next/image";
import Link from "next/link";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import { HEADER_BRAND_NAME, HEADER_HOME_HREF } from "../../constants/header.constants";
import {
  HEADER_BRAND_ICON_CLASS_NAME,
  HEADER_BRAND_LINK_CLASS_NAMES,
  HEADER_BRAND_LOGO_CLASS_NAMES,
  HEADER_BRAND_LOGO_HEIGHT,
  HEADER_BRAND_LOGO_WIDTH,
  HEADER_BRAND_NAME_CLASS_NAMES,
} from "./constants/header-brand.constants";
import type { HeaderBrandProps } from "./types/header-brand.types";

/** Home link at the start of the header: the shop's uploaded logo, or the built-in Ocean brand. */
export const HeaderBrand = ({ variant, logoUrl, siteName }: HeaderBrandProps) => {
  return (
    <Link href={HEADER_HOME_HREF} className={HEADER_BRAND_LINK_CLASS_NAMES[variant]}>
      {logoUrl ? (
        // Above the fold on every page, but small: eager, without a preload competing with the LCP.
        <Image
          src={logoUrl}
          alt={siteName}
          width={HEADER_BRAND_LOGO_WIDTH}
          height={HEADER_BRAND_LOGO_HEIGHT}
          loading="eager"
          className={HEADER_BRAND_LOGO_CLASS_NAMES[variant]}
        />
      ) : (
        <>
          {variant === "desktop" && (
            <MaterialIcon name="waves" className={HEADER_BRAND_ICON_CLASS_NAME} />
          )}
          <span className={HEADER_BRAND_NAME_CLASS_NAMES[variant]}>{HEADER_BRAND_NAME}</span>
        </>
      )}
    </Link>
  );
};
