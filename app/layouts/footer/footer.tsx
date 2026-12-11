import Link from "next/link";
import { HEADER_BRAND_NAME } from "@/app/layouts/header/constants/header.constants";
import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { FOOTER_LINK_COLUMNS, FOOTER_PAYMENT_METHODS_LABELS } from "./constants/footer.constants";
import { parseFooterContentHelper } from "./helpers/parse-footer-content";
import type { FooterProps } from "./types/footer.types";

export const Footer = async ({ features }: FooterProps) => {
  const { description, copyright, support } = await getPageContent(
    PAGE_CONTENT_KEY.site,
    parseFooterContentHelper
  );

  return (
    <footer className="hidden lg:block border-t border-footer-border bg-footer">
      <div className="mx-auto grid max-w-page grid-cols-[1.6fr_1fr_1fr_1fr] gap-10 px-10 py-11">
        <div className="flex flex-col gap-2.5">
          <span className="font-heading text-lg font-semibold">{HEADER_BRAND_NAME}</span>
          <p className="max-w-[300px] text-pretty text-[13.5px] leading-[1.6] text-muted">
            {description}
          </p>
        </div>

        {FOOTER_LINK_COLUMNS.map((column) => (
          <div key={column.title} className="flex flex-col gap-[9px] text-[13.5px] text-muted">
            <h3 className="pb-0.5 font-semibold text-foreground">{column.title}</h3>
            <ul className="flex flex-col gap-[9px]">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="flex flex-col gap-[9px] text-[13.5px] text-muted">
          <h3 className="pb-0.5 font-semibold text-foreground">{support.title}</h3>
          <span className="text-[15px] font-semibold text-foreground">{support.phone}</span>
          <span>{support.email}</span>
          <span>{support.hours}</span>
        </div>
      </div>

      <div className="border-t border-footer-border">
        <div className="mx-auto flex max-w-page items-center justify-between px-10 py-4 text-[12.5px] text-muted">
          <span>{copyright}</span>
          <span>
            {features.isAutomaticPaymentEnabled
              ? FOOTER_PAYMENT_METHODS_LABELS.withWallets
              : FOOTER_PAYMENT_METHODS_LABELS.cardsOnly}
          </span>
        </div>
      </div>
    </footer>
  );
};
