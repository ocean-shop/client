export type InfoMenuItem = {
  href: string;
  icon: string;
  label: string;
  /** Fits the chip row on mobile and tablet. */
  shortLabel: string;
};

export type InfoMenuGroup = {
  title: string;
  items: InfoMenuItem[];
};

/** A numbered section of a legal document page (public offer, privacy policy). */
export type InfoDocumentSection = {
  /** Anchor for deep links to a single section. */
  id: string;
  title: string;
  text: string;
};

/** Editable copy of a legal document page. */
export type InfoDocumentContent = {
  title: string;
  edition: string;
  sections: InfoDocumentSection[];
};

/** `{ icon, title, text }` card of the editable copy: values, payment methods. */
export type InfoIconCard = {
  icon: string;
  title: string;
  text: string;
};
