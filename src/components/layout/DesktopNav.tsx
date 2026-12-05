import Link from "next/link";
import Image from "next/image";
import { NAV_ITEMS } from "@/lib/nav";

/**
 * Centered desktop category nav with full-width mega menu dropdowns.
 * Each mega menu displays category links on the left and a featured product image on the right.
 */
export default function DesktopNav() {
  return (
    <nav aria-label="Primary" className="hidden lg:block relative">
      <ul className="flex items-center justify-center gap-8 px-8 xl:gap-9">
        {NAV_ITEMS.map((item) => (
          <li key={item.label} className="group relative">
            <Link
              href={item.href}
              className={`link-underline block py-3 text-[11px] font-medium uppercase tracking-[0.14em] ${
                item.highlight ? "text-sale" : "text-ink"
              }`}
            >
              {item.label}
            </Link>

            {item.children && item.children.length > 0 && (
              <div
                className="invisible opacity-0 translate-y-1 transition-all duration-200 ease-out group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:visible group-focus-within:opacity-100 group-focus-within:translate-y-0 absolute left-1/2 -translate-x-1/2 top-full z-50 pt-2"
              >
                {/* Full-width mega menu container */}
                <div className="bg-white border-t-2 border-ink shadow-[0_18px_30px_-12px_rgba(0,0,0,0.12)] w-screen relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
                  <div className="max-w-[1200px] mx-auto px-12 py-10">
                    <div className="grid grid-cols-[300px_1fr] gap-12">
                      {/* Left side: Category links */}
                      <div>
                        <ul className="flex flex-col gap-4">
                          {item.children.map((child, idx) => (
                            <li key={`${child.href}-${idx}`}>
                              <Link
                                href={child.href}
                                className="text-[13px] text-ink hover:underline underline-offset-4 transition-colors font-light"
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Right side: Featured product image */}
                      {item.megaMenuImage && (
                        <div className="relative h-[400px] overflow-hidden bg-canvas">
                          <Image
                            src={item.megaMenuImage}
                            alt={item.label}
                            fill
                            sizes="(max-width: 1200px) 50vw, 600px"
                            className="object-cover object-center"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
