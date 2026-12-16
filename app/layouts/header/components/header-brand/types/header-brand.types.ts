/** The desktop header shows the waves mark beside the name; the mobile header shows the name only. */
export type HeaderBrandVariant = "desktop" | "mobile";

export type HeaderBrandProps = {
  variant: HeaderBrandVariant;
  /** The shop's uploaded logo; `null` renders the built-in brand. */
  logoUrl: string | null;
  /** Alt text of the logo, from the editable `site` copy. */
  siteName: string;
};
