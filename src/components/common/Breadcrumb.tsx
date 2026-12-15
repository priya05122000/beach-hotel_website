import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  /** Omit for the current page (rendered as plain text). */
  href?: string;
}

interface Props {
  items: BreadcrumbItem[];
  className?: string;
}

/** Visible breadcrumb trail. Its items must mirror the BreadcrumbList JSON-LD. */
export default function Breadcrumb({ items, className = "" }: Props) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 lg:gap-x-2.5 gap-y-1 text-gray text-[10px] lg:text-[11px] font-arizona-sans-regular uppercase tracking-[0.15em] lg:tracking-[0.2em]">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="flex items-center gap-x-2 lg:gap-x-2.5">
              {item.href && !isLast ? (
                <Link href={item.href} className="hover:text-primary-dark transition-colors">
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={isLast ? "text-primary-dark font-bold" : undefined}
                >
                  {item.label}
                </span>
              )}
              {!isLast && <ChevronRight aria-hidden="true" className="size-3 lg:size-3.5 mb-0.5" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
