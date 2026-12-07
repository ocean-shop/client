export type InfoMenuItem = {
  href: string;
  icon: string;
  label: string;
  /** Fits the chip row on mobile and tablet. */
  shortLabel: string;
};

export type InfoMenuGroup = {
  title: string;
  /** Where the group's breadcrumb step leads: its first page. */
  href: string;
  items: InfoMenuItem[];
};

/** A numbered section of a legal document page (public offer, privacy policy). */
export type InfoDocumentSection = {
  /** Anchor for deep links to a single section. */
  id: string;
  title: string;
  text: string;
};

export type InfoMenuEntry = {
  group: InfoMenuGroup;
  item: InfoMenuItem;
};
