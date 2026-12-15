import { useEffect, useState } from 'react';
import { Menu, Search, User, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { FindoraLogo } from '../common/FindoraLogo';

const NAV_LINKS = [
  { label: 'Discover', to: '/explore' },
  { label: 'Categories', to: '/#categories' },
  { label: 'AI Assistant', to: '/assistant' },
  { label: 'Compare', to: '/compare' },
];

export function Navbar() {
  const { user, setCommandOpen, compareProductIds } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const handleNavClick = (to: string) => {
    if (to === '/#categories') {
      if (location.pathname === '/') {
        document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/');
        setTimeout(() => {
          document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      }
      return;
    }
    navigate(to);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#F7F5F0]/92 backdrop-blur-md border-b border-[#E8E5DE]'
          : 'bg-[#F7F5F0]/60 backdrop-blur-sm border-b border-transparent'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          aria-label="Findora AI Home"
          className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#E85D36] rounded-md"
        >
          <FindoraLogo />
        </Link>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => {
            const isCategories = item.to === '/#categories';
            const isActive =
              !isCategories && location.pathname.startsWith(item.to);
            return (
              <button
                key={item.label}
                type="button"
                onClick={() => handleNavClick(item.to)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E85D36] ${
                  isActive
                    ? 'text-[#302B28]'
                    : 'text-[#817970] hover:text-[#302B28]'
                }`}
              >
                <span>
                  {item.label}
                  {item.label === 'Compare' && compareProductIds.length > 0
                    ? ` (${compareProductIds.length})`
                    : ''}
                </span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#E85D36] rounded-full"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            aria-label="Open product search"
            className="w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#302B28] hover:bg-[#F0EDE6] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#E85D36]"
          >
            <Search className="w-4 h-4" />
          </button>

          {user ? (
            <Link
              to="/dashboard"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-[#302B28] hover:bg-[#F0EDE6] transition-colors whitespace-nowrap shrink-0"
            >
              <User className="w-4 h-4 text-[#E85D36]" />
              <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="hidden sm:inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-medium text-[#302B28] hover:bg-[#F0EDE6] transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </Link>
          )}

          <Link
            to="/assistant"
            className="hidden sm:inline-flex items-center px-4 py-2 rounded-lg text-sm font-medium bg-[#E85D36] text-white hover:bg-[#d4502b] transition-colors whitespace-nowrap shrink-0"
          >
            Get Started
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#302B28] hover:bg-[#F0EDE6] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden bg-[#F7F5F0] border-t border-[#E8E5DE] px-5 py-4 space-y-2"
          >
            {NAV_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleNavClick(item.to);
                }}
                className="block w-full text-left py-2.5 px-2 rounded-lg text-base font-medium text-[#302B28] hover:bg-[#F0EDE6]"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 border-t border-[#E8E5DE] flex items-center gap-3">
              <NavLink
                to={user ? '/dashboard' : '/auth'}
                className="flex-1 text-center py-2.5 rounded-lg border border-[#E8E5DE] bg-white text-sm font-medium text-[#302B28]"
              >
                {user ? 'Dashboard' : 'Sign In'}
              </NavLink>
              <NavLink
                to="/assistant"
                className="flex-1 text-center py-2.5 rounded-lg bg-[#E85D36] text-sm font-medium text-white"
              >
                Get Started
              </NavLink>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
