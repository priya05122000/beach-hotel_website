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
      <ol className="leading-4 lg:leading-4.5 text-gray text-[10px] lg:text-[11px] font-arizona-sans-regular uppercase tracking-[0.15em] lg:tracking-[0.2em]">
        {items.map((item, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={`${item.label}-${i}`} className="inline">
              {item.href && !isLast ? (
                <Link
                  href={item.href}
                  className="hover:text-primary-dark transition-colors"
                >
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
              {!isLast && (
                <ChevronRight
                  aria-hidden="true"
                  className="inline-block align-middle size-3 lg:size-3.5 mx-2 lg:mx-2.5"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
