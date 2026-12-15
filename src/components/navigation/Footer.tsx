import { Link } from 'react-router-dom';
import { FindoraLogo } from '../common/FindoraLogo';

export function Footer() {
  return (
    <footer className="bg-[#F7F5F0] border-t border-[#E8E5DE]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E8E5DE]">
          <div className="md:col-span-5 space-y-4">
            <FindoraLogo />
            <p className="text-sm text-[#817970] max-w-sm leading-relaxed">
              Discover Better. Choose Smarter. Findora AI turns natural-language requirements into
              verified product matches, clear specification comparisons, and honest review
              synthesis.
            </p>
            <p className="text-xs text-[#817970]">
              Catalog pricing &amp; availability shown are curated sample data for product discovery.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#302B28]">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm text-[#817970]">
              <li>
                <Link to="/explore" className="hover:text-[#302B28] transition-colors">
                  Discover Products
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-[#302B28] transition-colors">
                  AI Assistant
                </Link>
              </li>
              <li>
                <Link to="/compare" className="hover:text-[#302B28] transition-colors">
                  Compare
                </Link>
              </li>
              <li>
                <Link to="/dashboard" className="hover:text-[#302B28] transition-colors">
                  Saved Dashboard
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#302B28]">
              Categories
            </h3>
            <ul className="space-y-2.5 text-sm text-[#817970]">
              <li>
                <Link to="/explore?category=Laptops" className="hover:text-[#302B28] transition-colors">
                  Laptops
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Smartphones" className="hover:text-[#302B28] transition-colors">
                  Smartphones
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Audio" className="hover:text-[#302B28] transition-colors">
                  Audio
                </Link>
              </li>
              <li>
                <Link to="/explore?category=Sports" className="hover:text-[#302B28] transition-colors">
                  Sports &amp; Wearables
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#302B28]">
              Company &amp; Trust
            </h3>
            <ul className="space-y-2.5 text-sm text-[#817970]">
              <li>
                <a href="#how-it-works" className="hover:text-[#302B28] transition-colors">
                  About Findora AI
                </a>
              </li>
              <li>
                <a href="mailto:hello@findora.ai" className="hover:text-[#302B28] transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <Link to="/auth" className="hover:text-[#302B28] transition-colors">
                  Privacy &amp; Preferences
                </Link>
              </li>
              <li>
                <Link to="/explore" className="hover:text-[#302B28] transition-colors">
                  Terms of Discovery
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#817970]">
          <span>&copy; {new Date().getFullYear()} Findora AI. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#302B28] transition-colors"
            >
              X / Twitter
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#302B28] transition-colors"
            >
              GitHub
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#302B28] transition-colors"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
