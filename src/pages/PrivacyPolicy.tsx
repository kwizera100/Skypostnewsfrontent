import { Mail, Phone, MapPin } from 'lucide-react';

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm overflow-hidden">
      {/* Hero */}
      <div
        className="px-6 sm:px-10 py-10 text-white"
        style={{ background: 'linear-gradient(120deg, #38bdf8 0%, #0284c7 55%, #075985 100%)' }}
      >
        <h1 className="text-3xl sm:text-4xl font-black leading-tight">Privacy Policy</h1>
        <p className="mt-2 text-sky-100 font-semibold italic">Last updated: January 2027</p>
      </div>

      {/* Body */}
      <div className="px-6 sm:px-10 py-8 space-y-6 text-gray-700 leading-relaxed text-[15px] sm:text-base">
        <p>
          <strong>Sky Post News</strong> (www.skypostnews.com), operated by <strong>IREMEE LTD</strong>
          and based in Nyarugenge, Kigali, Rwanda, respects your privacy. This Privacy Policy explains
          what information we collect, how we use it, and the choices you have when you use our
          website and services.
        </p>

        <section>
          <h2 className="text-xl font-black text-gray-900 mb-2">1. Information We Collect</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Information you provide:</strong> when you subscribe to our newsletter, contact
              us, or sign up with Google, we collect your email address and, where provided, your name.
            </li>
            <li>
              <strong>Automatically collected information:</strong> like most websites, we may collect
              technical data such as your IP address, browser type, device information, pages visited,
              and the time and date of your visit.
            </li>
            <li>
              <strong>Cookies and similar technologies:</strong> we and our partners use cookies to
              operate the site, remember your preferences, analyze traffic, and serve advertising.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-black text-gray-900 mb-2">2. How We Use Your Information</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>To publish and deliver our news content in English, French, and Kinyarwanda.</li>
            <li>To send you email notifications about new articles when you subscribe.</li>
            <li>To respond to your questions, tips, and press inquiries.</li>
            <li>To analyze readership and improve our website and coverage.</li>
            <li>To display advertising, including personalized ads served by third parties.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-black text-gray-900 mb-2">3. Advertising and Third Parties</h2>
          <p>
            We use third-party advertising services, including <strong>Google AdSense</strong>, to
            display ads on this site. These services may use cookies and similar technologies to serve
            ads based on your prior visits to this and other websites. You can opt out of personalized
            advertising by visiting Google&rsquo;s Ads Settings. We do not sell your personal
            information to third parties.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-black text-gray-900 mb-2">4. Newsletter Subscriptions</h2>
          <p>
            If you subscribe to our newsletter, we store your email address and language preference to
            send you notifications about new articles. Every email we send is related to our news
            service, and you may ask us at any time to remove your address from our subscriber list.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-black text-gray-900 mb-2">5. Data Retention and Security</h2>
          <p>
            We keep personal information only for as long as it is needed for the purposes described
            in this policy, and we apply reasonable technical and organizational measures to protect
            it. No method of transmission over the internet is completely secure, however, so we
            cannot guarantee absolute security.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-black text-gray-900 mb-2">6. Your Rights</h2>
          <p>
            You may request access to, correction of, or deletion of the personal information we hold
            about you, and you may unsubscribe from our communications at any time, by contacting us
            using the details below.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-black text-gray-900 mb-2">7. Children</h2>
          <p>
            Our website is intended for a general audience and is not directed at children under 13.
            We do not knowingly collect personal information from children.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-black text-gray-900 mb-2">8. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Any changes will be posted on this
            page with an updated revision date.
          </p>
        </section>

        {/* Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-gray-100">
          <div className="flex items-start gap-3">
            <span className="bg-sky-600 text-white p-2 rounded-lg flex-shrink-0"><MapPin size={16} /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Office</p>
              <p className="text-sm font-semibold text-gray-800">KN 20 Ave, Gitega, Nyarugenge, Kigali</p>
            </div>
          </div>
          <a href="mailto:skypostn@gmail.com" className="flex items-start gap-3 group">
            <span className="bg-sky-600 text-white p-2 rounded-lg flex-shrink-0"><Mail size={16} /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Email</p>
              <p className="text-sm font-semibold text-gray-800 group-hover:text-sky-600">skypostn@gmail.com</p>
            </div>
          </a>
          <a href="tel:+250782768957" className="flex items-start gap-3 group">
            <span className="bg-sky-600 text-white p-2 rounded-lg flex-shrink-0"><Phone size={16} /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-gray-500">Phone</p>
              <p className="text-sm font-semibold text-gray-800 group-hover:text-sky-600">0782 768 957</p>
            </div>
          </a>
        </div>
      </div>
    </div>
  );
}
