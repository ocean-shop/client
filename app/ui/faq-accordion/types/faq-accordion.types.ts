export type FaqAccordionEntry = {
  question: string;
  answer: string;
};

/** `card` is a white panel of its own; `plain` sits inside a surface that already is one. */
export type FaqAccordionVariant = "card" | "plain";

export type FaqAccordionProps = {
  items: FaqAccordionEntry[];
  variant?: FaqAccordionVariant;
};
