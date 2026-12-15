export type HeaderProps = {
  /** From the shop settings the root layout reads; `null` renders the built-in brand. */
  logoUrl: string | null;
  /** From the editable `site` copy; the logo's alt text. */
  siteName: string;
};
