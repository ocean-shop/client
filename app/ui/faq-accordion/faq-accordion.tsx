"use client";

import { useState } from "react";
import { FaqAccordionItem } from "./components/faq-accordion-item/faq-accordion-item";
import {
  FAQ_ACCORDION_DEFAULT_VARIANT,
  FAQ_ACCORDION_INITIAL_OPEN_INDEX,
  FAQ_ACCORDION_VARIANT_CLASS_NAMES,
} from "./constants/faq-accordion.constants";
import type { FaqAccordionProps } from "./types/faq-accordion.types";

/** Accordion of questions where one answer is open at a time. */
export const FaqAccordion = ({
  items,
  variant = FAQ_ACCORDION_DEFAULT_VARIANT,
}: FaqAccordionProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(FAQ_ACCORDION_INITIAL_OPEN_INDEX);

  return (
    <div className={FAQ_ACCORDION_VARIANT_CLASS_NAMES[variant]}>
      {items.map((item, index) => (
        <FaqAccordionItem
          key={item.question}
          entry={item}
          isOpen={openIndex === index}
          onToggle={() => setOpenIndex(openIndex === index ? null : index)}
        />
      ))}
    </div>
  );
};
