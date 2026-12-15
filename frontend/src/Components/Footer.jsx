import { Link } from 'react-router-dom';
import { ArrowUpRight, ShieldCheck, Sprout } from 'lucide-react';
import { ADMIN_PANEL_URL } from '../services/api';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-[#DCE5DB] bg-[#123D34] text-white">
      <div className="fwms-container grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-2.5 text-lg font-extrabold">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DEF68D] text-[#123D34]">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>NourishBridge FWMS</span>
          </Link>
          <p className="text-sm leading-relaxed text-[#D7E6DF]">
            Connecting surplus food from community donors with local volunteers and verified NGOs
            so nutritious meals reach people instead of landfills.
          </p>
        </div>

        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-[#DEF68D]">
            Explore
          </h2>
          <ul className="space-y-2.5 text-sm text-[#D7E6DF]">
            <li><Link to="/about" className="hover:text-white">About Us</Link></li>
            <li><Link to="/how-it-works" className="hover:text-white">How It Works</Link></li>
            <li><Link to="/impact" className="hover:text-white">Our Impact</Link></li>
            <li><Link to="/partners" className="hover:text-white">NGO Partners</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-[#DEF68D]">
            Get Involved
          </h2>
          <ul className="space-y-2.5 text-sm text-[#D7E6DF]">
            <li><Link to="/donate" className="hover:text-white">Donate Food</Link></li>
            <li><Link to="/volunteer" className="hover:text-white">Become a Volunteer</Link></li>
            <li><Link to="/faq" className="hover:text-white">Frequently Asked Questions</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact Us</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#DEF68D]">
            Operations Portal
          </h2>
          <p className="text-sm text-[#D7E6DF]">
            Authorized coordinators can sign in to the independent operations dashboard to assign
            pickups and record NGO distributions.
          </p>
          <a
            href={ADMIN_PANEL_URL}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DEF68D] px-4 py-2 text-sm font-bold text-[#123D34] transition hover:bg-[#edffb3]"
          >
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Admin Login</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="border-t border-white/15">
        <div className="fwms-container flex flex-col items-start justify-between gap-3 py-5 text-xs text-[#C6DDD3] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} NourishBridge Food Waste Management System.</p>
          <p>Public portal on port 5173 · Independent operations portal on port 5174</p>
        </div>
      </div>
    </footer>
  );
}
