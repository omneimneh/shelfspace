import { ark } from '@ark-ui/react/factory';
import { type ReactElement, useEffect, useRef, useState } from 'react';
import { IconButton } from '../../controls/button/button.tsx';
import { Dialog } from '../../overlays/dialog/dialog.tsx';
import { Menu } from '../../foundations/icons.ts';

export type TopBarProps = {
  /** The link around the logo. */
  home: ReactElement;
  links: ReactElement[];
  search?: ReactElement;
  /** One link that stays visible at every width. */
  action: ReactElement;
  /** The address of the page. The menu closes when it changes. */
  page?: string;
};

/** Stays at the top. It is clear at the top of the page, and solid after scrolling. */
export function TopBar({ home, links, search, action, page }: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPage, setLastPage] = useState(page);
  if (page !== lastPage) {
    setLastPage(page);
    setMenuOpen(false);
  }
  const [scrolled, setScrolled] = useState(false);
  const marker = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!marker.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setScrolled(entry ? !entry.isIntersecting : false),
    );
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        ref={marker}
        aria-hidden="true"
        className="absolute top-0 h-6 w-px"
      />
      <header
        data-scrolled={scrolled || undefined}
        className="group/bar sticky top-0 z-30 h-16 border-b-2 border-transparent transition-colors duration-300 data-scrolled:border-accent/60 data-scrolled:bg-background/95"
      >
        <div className="flex h-full items-center gap-2 gutter md:gap-5 lg:gap-8">
          <ark.span asChild className="flex min-h-11 items-center">
            {home}
          </ark.span>
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex gap-5 lg:gap-7">
              {links.map((link) => (
                <li key={link.key}>
                  <ark.span
                    asChild
                    className="relative inline-flex min-h-11 items-center font-semibold whitespace-nowrap no-underline after:absolute after:inset-x-0 after:bottom-1 after:h-0.75 after:origin-left after:scale-x-0 after:bg-accent after:transition-transform hover:after:scale-x-100 aria-[current=page]:text-accent aria-[current=page]:after:scale-x-100"
                  >
                    {link}
                  </ark.span>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto flex items-center gap-2 md:gap-4">
            {search ? (
              <div className="hidden w-56 lg:block">{search}</div>
            ) : null}
            <ark.span
              asChild
              className="inline-flex min-h-11 items-center rounded-control px-3 font-semibold whitespace-nowrap no-underline hover:text-accent md:bg-foreground/15 md:px-4 md:hover:bg-foreground/25 md:hover:text-foreground"
            >
              {action}
            </ark.span>
            <IconButton
              label="Open menu"
              aria-haspopup="dialog"
              onClick={() => setMenuOpen(true)}
              className="md:hidden"
            >
              <Menu aria-hidden="true" />
            </IconButton>
          </div>
        </div>
      </header>
      <Dialog
        title="Menu"
        variant="fullscreen"
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
      >
        {search}
        <nav aria-label="Menu" className="mt-4">
          <ul>
            {links.map((link) => (
              <li
                key={link.key}
                className="border-b-4 border-accent bg-linear-to-t from-accent/20 to-transparent to-60%"
              >
                <ark.span
                  asChild
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-20 items-end pt-6 pb-2 title text-5xl no-underline aria-[current=page]:text-accent"
                >
                  {link}
                </ark.span>
              </li>
            ))}
          </ul>
        </nav>
      </Dialog>
    </>
  );
}
