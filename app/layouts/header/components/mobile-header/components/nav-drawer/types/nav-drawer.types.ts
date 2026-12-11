import type { SupportContacts } from "@/app/shared/support/types/support.types";

export type NavDrawerLink = {
  label: string;
  href: string;
};

export type NavDrawerGroup = {
  title: string;
  items: NavDrawerLink[];
};

export type NavDrawerProps = {
  isOpen: boolean;
  onClose: () => void;
  support: SupportContacts;
};
