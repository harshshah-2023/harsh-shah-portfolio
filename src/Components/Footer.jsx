import { Link, useLocation } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Stretch from "./common/Stretch";
import { CONTACT_EMAIL, SOCIAL } from "../lib/profile";

const PAGES = [
  { name: "Projects", href: "/projects" },
  { name: "Behind the Build", href: "/behind-the-build" },
  { name: "Blog", href: "/blog" },
  { name: "About", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Footer() {
  const { pathname } = useLocation();
  // The contact page is already the invitation.
  const invite = pathname.toLowerCase() !== "/contact";

  return (
    <footer className="border-t border-edge/[0.1] bg-ink-950 text-mist-300">
      <div className="wrap pb-10 pt-[clamp(4rem,9vw,8rem)]">
        {invite && (
          <div className="mb-[clamp(4rem,9vw,8rem)]">
            <Stretch className="text-page">
              Got a vague <br />request?
            </Stretch>
            <div className="mt-10 flex flex-wrap items-center gap-x-10 gap-y-6">
              <p className="text-lead max-w-[34ch]">
                That&apos;s the best time to talk. I&apos;m open to roles, collaborations and freelance builds.
              </p>
              <Link to="/contact" className="btn btn-solid">
                Tell me about it <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}

        <div className="flex flex-wrap justify-between gap-x-16 gap-y-8 border-t border-edge/20 pt-8">
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
            {PAGES.map((page) => (
              <li key={page.href}>
                <Link to={page.href} className="nav-link inline-block text-mist-100">
                  {page.name}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="flex flex-wrap gap-x-7 gap-y-1">
            {SOCIAL.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noopener noreferrer" className="nav-link inline-block text-mist-100">
                  {item.label}
                </a>
              </li>
            ))}
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className="nav-link inline-block text-mist-100">
                {CONTACT_EMAIL}
              </a>
            </li>
          </ul>
        </div>
        <p className="mt-6 text-sm text-mist-500">© {new Date().getFullYear()} Harsh Shah</p>
      </div>
    </footer>
  );
}
