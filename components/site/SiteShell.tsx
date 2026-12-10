'use client';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';

interface ShellCtx {
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
}
const Ctx = createContext<ShellCtx>({ menuOpen: false, setMenuOpen: () => {} });
export const useShell = () => useContext(Ctx);

/** Klasa <body> jak w oryginale: p-index, p-uslugi, … */
export function pageClass(pathname: string) {
  const seg = pathname.split('/').filter(Boolean)[0];
  return 'p-' + (seg || 'index');
}

/**
 * <body> strony firmowej: klasa strony, stan menu mobilnego (klasa menu-open)
 * i animacje "scroll reveal" dla elementów .sr / .srow / .media.
 */
export default function SiteShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
  }, [menuOpen]);

  /* scroll reveal — obserwuje także elementy dodane później (galeria, zmiana strony) */
  useEffect(() => {
    const SEL = '.sr, .srow, .media';
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' },
    );
    const seen = new WeakSet<Element>();
    const scan = (root: ParentNode) =>
      root.querySelectorAll(SEL).forEach((el) => {
        if (seen.has(el) || el.classList.contains('in')) return;
        seen.add(el);
        io.observe(el);
      });
    scan(document);
    const mo = new MutationObserver((ms) => {
      for (const m of ms)
        m.addedNodes.forEach((n) => {
          if (n instanceof Element) {
            if (n.matches(SEL) && !seen.has(n) && !n.classList.contains('in')) {
              seen.add(n);
              io.observe(n);
            }
            scan(n);
          }
        });
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      mo.disconnect();
      io.disconnect();
    };
  }, []);

  return (
    <Ctx.Provider value={{ menuOpen, setMenuOpen }}>
      <body className={pageClass(pathname) + (menuOpen ? ' menu-open' : '')}>{children}</body>
    </Ctx.Provider>
  );
}
