import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import ThemeSwitch from "./Blog/ThemeSwitch";
import { isBlogPath } from "../blog/theme";

const NAV_ITEMS = [
  { label: "Projects", to: "/projects" },
  { label: "Behind the Build", to: "/behind-the-build" },
  { label: "Blog", to: "/blog" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const menuButton = useRef(null);
  const menu = useRef(null);

  // Covers back/forward navigation as well as taps on a link.
  useEffect(() => setOpen(false), [pathname]);

  // While the menu covers the page: no scrolling behind it, Escape closes it,
  // and Tab stays inside it.
  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    const opener = menuButton.current;
    document.body.style.overflow = "hidden";
    menu.current?.querySelector("button")?.focus();

    const onKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key !== "Tab" || !menu.current) return;
      const items = [...menu.current.querySelectorAll("a, button")];
      const edge = e.shiftKey ? items[0] : items.at(-1);
      if (document.activeElement !== edge) return;
      e.preventDefault();
      (e.shiftKey ? items.at(-1) : items[0]).focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
      opener?.focus();
    };
  }, [open]);

  // Nested routes (/blog/:slug) keep their section highlighted.
  const isActive = (to) => {
    const path = pathname.toLowerCase();
    return path === to || path.startsWith(`${to}/`);
  };
  // The light/dark switch belongs to the blog section only.
  const onBlog = isBlogPath(pathname.toLowerCase());

  return (
    <>
      <nav aria-label="Main" className="site-nav fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between px-[var(--gutter)]">
        <Link to="/" className="text-xl font-[440] tracking-[-0.03em] [font-stretch:116%]">
          Harsh Shah
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {NAV_ITEMS.map((item) => (
            <Link key={item.to} to={item.to} aria-current={isActive(item.to) ? "page" : undefined} className="nav-link">
              {item.label}
            </Link>
          ))}
          {onBlog && <ThemeSwitch />}
        </div>

        <div className="flex items-center gap-3 md:hidden">
          {onBlog && <ThemeSwitch />}
          <button
            ref={menuButton}
            type="button"
            className="-mr-2 p-2"
            aria-label="Open navigation menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={28} aria-hidden="true" />
          </button>
        </div>
      </nav>

      {open && (
        <div
          ref={menu}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="world-explore fixed inset-0 z-[60] flex animate-fadeIn flex-col justify-end bg-[var(--bg)] px-[var(--gutter)] pb-10 text-[color:var(--fg)]"
        >
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close navigation menu"
            className="absolute right-[calc(var(--gutter)-0.5rem)] top-2.5 p-2"
          >
            <X size={28} aria-hidden="true" />
          </button>
          <div className="flex animate-riseIn flex-col items-start gap-1">
            {[{ label: "Home", to: "/" }, ...NAV_ITEMS].map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                aria-current={item.to !== "/" && isActive(item.to) ? "page" : undefined}
                className="py-1.5 text-[clamp(1.875rem,9vw,3rem)] font-[340] leading-none tracking-[-0.035em] [font-stretch:112%] aria-[current]:underline aria-[current]:decoration-1 aria-[current]:underline-offset-8"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
