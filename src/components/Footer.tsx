import { Link } from 'react-router-dom';
import { Phone, Mail } from 'lucide-react';
import { FacebookIcon, InstagramIcon, TwitterIcon, YoutubeIcon } from './SocialIcons';

const CATEGORIES = [
  { label: 'Home', to: '/' },
  { label: 'Entertainment', to: '/category/entertainment' },
  { label: 'Politics', to: '/category/politics' },
  { label: 'Health', to: '/category/health' },
  { label: 'Sports', to: '/category/sports' },
  { label: 'Markets', to: '/category/markets' },
  { label: 'Opinion', to: '/category/opinion' },
];

const SOCIAL = [
  { Icon: FacebookIcon, href: 'https://www.facebook.com/skypostnews', label: 'Facebook' },
  { Icon: InstagramIcon, href: 'https://www.instagram.com/skypost01?igsh=Y2ZuZHlnbWRvd3R1&utm_source=qr', label: 'Instagram' },
  { Icon: TwitterIcon, href: 'https://x.com/skypost01?s=11', label: 'X' },
  { Icon: YoutubeIcon, href: 'https://www.youtube.com/@skypostnewz', label: 'YouTube' },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer style={{ backgroundColor: '#111111' }} className="text-gray-400 mt-6">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Brand column */}
          <div>
            <Link to="/" className="block mb-3">
              <h2
                className="font-black text-white leading-none hover:text-sky-500 transition-colors"
                style={{ fontSize: '2.5rem', letterSpacing: '-1px' }}
              >
                SKY POST NEWS
              </h2>
              <p className="text-gray-500 text-xs tracking-widest uppercase mt-1">
                News · Knowledge · Health
              </p>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed mt-3">
              Our goal is to provide accurate, unbiased news in a timely manner so that our readers can make informed decisions based on factual information.
            </p>
            {/* Social icons */}
            <div className="flex gap-2 mt-4">
              {SOCIAL.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="bg-gray-800 hover:bg-sky-700 text-gray-400 hover:text-white
                             transition-colors p-2.5"
                >
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-white font-black uppercase tracking-widest text-xs mb-4
                           border-b border-gray-800 pb-2">
              Quick Links
            </h3>
            <ul className="space-y-2">
              {CATEGORIES.map(({ label, to }) => (
                <li key={to} className="flex items-center gap-2">
                  <span className="text-sky-700 text-xs">◆</span>
                  <Link
                    to={to}
                    className="text-sm text-gray-400 hover:text-sky-400 transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-black uppercase tracking-widest text-xs mb-4
                           border-b border-gray-800 pb-2">
              Contact Us
            </h3>
            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-3">
                <span className="bg-sky-700 p-1.5 text-white flex-shrink-0"><Phone size={12} /></span>
                <span>+250 782 768 957</span>
              </p>
              <p className="flex items-center gap-3">
                <span className="bg-sky-700 p-1.5 text-white flex-shrink-0"><Mail size={12} /></span>
                <a href="mailto:skypostn@gmail.com" className="hover:text-sky-400 transition-colors">
                  skypostn@gmail.com
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div style={{ backgroundColor: '#0a0a0a' }} className="border-t border-gray-900">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-gray-600">
            © {year} <span className="text-gray-500 font-semibold">SKY POST NEWS</span>. All rights reserved.
          </p>
          <div className="flex items-center gap-4 text-xs">
            <Link to="/privacy" className="text-gray-500 hover:text-sky-400 transition-colors">Privacy Policy</Link>
            <a href="/rss.xml" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-sky-400 transition-colors">RSS Feed</a>
            <a href="/sitemap.xml" target="_blank" rel="noopener noreferrer" className="text-gray-500 hover:text-sky-400 transition-colors">Sitemap</a>
          </div>
          <p className="text-xs text-gray-700">
            Designed by <a href="https://umunsi.com" target="_blank" rel="noopener noreferrer" className="text-sky-500 hover:underline font-bold">UMUNSI SITE LTD</a>
          </p>
        </div>
      </div>
    </footer>
  );
}

