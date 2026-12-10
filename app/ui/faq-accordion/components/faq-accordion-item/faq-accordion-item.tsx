import { useId } from "react";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import {
  FAQ_ACCORDION_ITEM_CLOSED_ICON,
  FAQ_ACCORDION_ITEM_ICON_CLOSED_CLASS_NAME,
  FAQ_ACCORDION_ITEM_ICON_OPEN_CLASS_NAME,
  FAQ_ACCORDION_ITEM_OPEN_ICON,
} from "./constants/faq-accordion-item.constants";
import type { FaqAccordionItemProps } from "./types/faq-accordion-item.types";

export const FaqAccordionItem = ({ entry, isOpen, onToggle }: FaqAccordionItemProps) => {
  const answerId = useId();

  return (
    <div className="flex flex-col border-b border-surface last:border-b-0">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        aria-controls={answerId}
        className="flex items-center gap-3.5 py-4 text-left lg:py-[18px]"
      >
        <span className="flex-1 text-[14.5px] font-semibold leading-[1.4] text-foreground lg:text-[15.5px]">
          {entry.question}
        </span>
        <MaterialIcon
          name={isOpen ? FAQ_ACCORDION_ITEM_OPEN_ICON : FAQ_ACCORDION_ITEM_CLOSED_ICON}
          className={`flex h-8 w-8 flex-none items-center justify-center rounded-[9px] text-xl transition-colors ${
            isOpen
              ? FAQ_ACCORDION_ITEM_ICON_OPEN_CLASS_NAME
              : FAQ_ACCORDION_ITEM_ICON_CLOSED_CLASS_NAME
          }`}
        />
      </button>

      {isOpen && (
        <p
          id={answerId}
          className="text-pretty pb-[18px] pr-[46px] text-sm leading-[1.65] text-muted"
        >
          {entry.answer}
        </p>
      )}
    </div>
  );
};
