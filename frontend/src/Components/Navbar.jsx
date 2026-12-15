import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HeartHandshake, Menu, Sprout, X } from 'lucide-react';

const NAV_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About Us' },
  { path: '/how-it-works', label: 'How It Works' },
  { path: '/impact', label: 'Our Impact' },
  { path: '/partners', label: 'NGO Partners' },
  { path: '/volunteer', label: 'Volunteer' },
  { path: '/faq', label: 'FAQ' },
  { path: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const [openForPath, setOpenForPath] = useState(null);
  const menuOpen = openForPath === pathname;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpenForPath(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCE5DB] bg-white/95 backdrop-blur-md">
      <div className="fwms-container flex min-h-[72px] items-center justify-between gap-3 py-2">
        <Link
          to="/"
          className="inline-flex min-h-[44px] items-center gap-2.5 text-lg font-extrabold tracking-tight text-[#123D34]"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123D34] text-[#DEF68D]">
            <Sprout className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-base sm:text-lg">NourishBridge</span>
            <span className="block text-[11px] font-medium tracking-wide text-[#4C635A]">
              Food Waste Management
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#123D34] text-white'
                    : 'text-[#4C635A] hover:bg-[#EDF3EC] hover:text-[#123D34]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/donate"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#12674E] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#123D34]"
          >
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            <span>Donate Food</span>
          </Link>

          <button
            type="button"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[#DCE5DB] bg-white text-[#123D34] hover:bg-[#F6F7F0] lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setOpenForPath((prev) => (prev === pathname ? null : pathname))}
          >
            {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile navigation"
          className="border-t border-[#DCE5DB] bg-white px-4 py-4 lg:hidden"
        >
          <ul className="grid gap-1.5">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.path;
              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center rounded-xl px-4 text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[#123D34] text-white'
                        : 'text-[#172B24] hover:bg-[#F6F7F0]'
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="pt-2">
              <Link
                to="/donate"
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#12674E] px-4 text-sm font-semibold text-white"
              >
                <HeartHandshake className="h-4 w-4" aria-hidden="true" />
                <span>Donate Surplus Food</span>
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
