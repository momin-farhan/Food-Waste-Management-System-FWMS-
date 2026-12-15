import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  ChevronDown,
  Clock,
  HeartHandshake,
  Leaf,
  MapPin,
  PackageCheck,
  Scale,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
  Utensils,
} from 'lucide-react';
import heroImg from '../assets/hero-food-sharing.jpg';
import pickupImg from '../assets/volunteer-pickup.jpg';
import distributionImg from '../assets/ngo-distribution.jpg';
import { FAQ_ITEMS } from '../data/faqData';
import { fetchPublicNgos, fetchPublicStats } from '../services/api';

const DEFAULT_CATEGORIES = [
  'Cooked Meals & Thalis',
  'Rice, Grains & Pulses',
  'Fresh Fruits & Produce',
  'Bakery & Breads',
  'Packaged Dry Goods',
  'Event & Catering Surplus',
];

export default function Home() {
  const [stats, setStats] = useState(null);
  const [ngos, setNgos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicStats(), fetchPublicNgos()])
      .then(([statsData, ngoData]) => {
        if (!active) return;
        setStats(statsData);
        setNgos(ngoData);
      })
      .catch(() => {
        // Keep graceful fallback UI if API is temporarily unreachable
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const statCards = [
    {
      label: 'Food Rescued',
      value: stats ? `${stats.total_food_kg.toLocaleString()} kg` : '—',
      icon: Scale,
      note: 'Total surplus recorded',
    },
    {
      label: 'Food Distributed',
      value: stats ? `${stats.distributed_food_kg.toLocaleString()} kg` : '—',
      icon: PackageCheck,
      note: 'Delivered to communities',
    },
    {
      label: 'People Served',
      value: stats ? stats.people_served.toLocaleString() : '—',
      icon: Users,
      note: 'Reported by partner NGOs',
    },
    {
      label: 'Partner NGOs & Volunteers',
      value: stats ? `${stats.active_ngos} / ${stats.active_volunteers}` : '—',
      icon: Building2,
      note: 'Active network partners',
    },
  ];

  const categories =
    stats?.food_categories?.length > 0
      ? stats.food_categories.map((c) => ({
          name: c.food_type,
          detail: `${c.total_kg.toLocaleString()} kg across ${c.donation_count} donation${c.donation_count === 1 ? '' : 's'}`,
        }))
      : DEFAULT_CATEGORIES.map((name) => ({
          name,
          detail: 'Accepted when safely packed and within expiry',
        }));

  return (
    <div>
      {/* Editorial Hero Section */}
      <section className="relative overflow-hidden bg-[#123D34] text-white">
        <div className="fwms-container grid items-center gap-10 py-14 lg:grid-cols-12 lg:py-20">
          <div className="space-y-6 lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-[#DEF68D]">
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Community Surplus Rescue</span>
            </span>

            <h1 className="text-4xl font-extrabold leading-[1.06] sm:text-5xl lg:text-6xl">
              Share fresh food. <span className="text-[#DEF68D]">Prevent waste.</span>
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#DFECE6] sm:text-lg">
              NourishBridge connects households, restaurants, and event hosts with local volunteers
              and verified NGOs so safe surplus food reaches neighbors in need before it spoils.
            </p>

            <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
              <Link
                to="/donate"
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full bg-[#DEF68D] px-6 py-3 text-base font-bold text-[#123D34] shadow-md transition hover:bg-[#edffb3]"
              >
                <HeartHandshake className="h-5 w-5" aria-hidden="true" />
                <span>Donate Food</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to="/volunteer"
                className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/20"
              >
                <Truck className="h-5 w-5" aria-hidden="true" />
                <span>Become a Volunteer</span>
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-white/15 pt-6 text-sm">
              <div>
                <p className="font-bold text-[#DEF68D]">No login needed</p>
                <p className="text-xs text-[#CFE1D9]">Submit surplus in under 2 minutes</p>
              </div>
              <div>
                <p className="font-bold text-[#DEF68D]">Expiry protected</p>
                <p className="text-xs text-[#CFE1D9]">Only fresh future-dated food accepted</p>
              </div>
              <div>
                <p className="font-bold text-[#DEF68D]">Tracked end-to-end</p>
                <p className="text-xs text-[#CFE1D9]">Pending → Picked → Distributed</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0e3129] shadow-2xl">
              <img
                src={heroImg}
                alt="Community volunteers packing crates of fresh surplus produce and meal containers in a sunlit kitchen"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0D3028]/95 px-5 py-4 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-[#DEF68D]">
                  <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="font-semibold">Live database-backed rescue metrics</span>
                </div>
                <span className="text-[#D4E6DE]">
                  {stats ? `${stats.total_donations} donations logged` : 'Connecting to live metrics...'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Impact Statistics */}
      <section className="fwms-container -mt-8 relative z-10" aria-labelledby="impact-stats-heading">
        <h2 id="impact-stats-heading" className="visually-hidden">
          Live community impact statistics
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.label} className="fwms-card p-6 transition hover:-translate-y-0.5">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm font-semibold text-[#4C635A]">{card.label}</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF5EC] text-[#12674E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#123D34]">
                  {loading ? <span className="inline-block h-8 w-24 animate-pulse rounded bg-[#E7EEE6]" /> : card.value}
                </p>
                <p className="mt-1 text-xs text-[#4C635A]">{card.note}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section className="fwms-container py-16 sm:py-20" aria-labelledby="how-heading">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#12674E]">
              Simple three-stage workflow
            </p>
            <h2 id="how-heading" className="text-3xl font-extrabold text-[#123D34] sm:text-4xl">
              From surplus kitchen to community table
            </h2>
          </div>
          <Link
            to="/how-it-works"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#12674E] hover:text-[#123D34]"
          >
            <span>Explore full workflow</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <article className="fwms-card flex flex-col justify-between p-7">
            <div>
              <div className="mb-5 flex items-center justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#DEF68D] text-[#123D34]">
                  <Utensils className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-[#F6F7F0] px-3 py-1 text-xs font-bold text-[#12674E]">
                  Step 01 · Pending
                </span>
              </div>
              <h3 className="text-xl font-bold text-[#123D34]">1. Donor Submits Surplus</h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#4C635A]">
                Individuals, restaurants, or event organizers submit food type, weight in kg,
                pickup address, and expiry time. Expired entries are automatically blocked.
              </p>
            </div>
            <Link
              to="/donate"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#12674E] hover:text-[#123D34]"
            >
              <span>Submit a donation</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          <article className="fwms-card overflow-hidden">
            <img
              src={pickupImg}
              alt="Volunteer loading sealed food boxes into a clean delivery vehicle"
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-7">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-800">
                  Step 02 · Picked
                </span>
                <Truck className="h-5 w-5 text-[#12674E]" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-[#123D34]">2. Volunteer Picks Up</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4C635A]">
                Our coordinator dispatches a registered volunteer to collect the food safely and
                promptly, automatically transitioning the donation status to Picked.
              </p>
            </div>
          </article>

          <article className="fwms-card overflow-hidden">
            <img
              src={distributionImg}
              alt="NGO volunteers serving packaged nutritious meals at a community table"
              className="aspect-[16/9] w-full object-cover"
            />
            <div className="p-7">
              <div className="mb-3 flex items-center justify-between">
                <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                  Step 03 · Distributed
                </span>
                <HeartHandshake className="h-5 w-5 text-[#12674E]" aria-hidden="true" />
              </div>
              <h3 className="text-xl font-bold text-[#123D34]">3. NGOs Serve Meals</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4C635A]">
                Verified NGOs receive the food, serve meals to community members, and record the
                exact headcount served so our impact stays transparent.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Food Donation Categories */}
      <section className="border-y border-[#DCE5DB] bg-white py-16" aria-labelledby="categories-heading">
        <div className="fwms-container">
          <div className="mb-8 max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#12674E]">
              What we rescue
            </p>
            <h2 id="categories-heading" className="text-3xl font-extrabold text-[#123D34]">
              Food donation categories
            </h2>
            <p className="text-sm text-[#4C635A]">
              Categories below reflect live logged food types from our database alongside standard
              accepted surplus categories.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => (
              <div
                key={cat.name}
                className="flex items-start gap-4 rounded-2xl border border-[#DCE5DB] bg-[#F6F7F0] p-5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#123D34] text-[#DEF68D]">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-bold text-[#123D34]">{cat.name}</h3>
                  <p className="mt-1 text-sm text-[#4C635A]">{cat.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* NGO Partners */}
      <section className="fwms-container py-16" aria-labelledby="partners-heading">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#12674E]">
              Verified distribution network
            </p>
            <h2 id="partners-heading" className="text-3xl font-extrabold text-[#123D34]">
              NGO Partners
            </h2>
            <p className="text-sm text-[#4C635A]">
              Registered community organizations actively receiving and distributing rescued meals.
              Private contact details are protected.
            </p>
          </div>
          <Link
            to="/partners"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#12674E] hover:text-[#123D34]"
          >
            <span>View all NGO partners</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {ngos.length === 0 ? (
          <div className="fwms-card p-8 text-center text-sm text-[#4C635A]">
            {loading ? 'Loading NGO partners...' : 'Partner organizations will appear here once registered.'}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ngos.slice(0, 6).map((ngo) => (
              <div key={ngo.ngo_id} className="fwms-card flex items-start gap-4 p-6">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EDF5EC] text-[#12674E]">
                  <Building2 className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="truncate font-bold text-[#123D34]">{ngo.ngo_name}</h3>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#4C635A]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#12674E]" aria-hidden="true" />
                    <span className="truncate">{ngo.location}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Environmental & Social Impact */}
      <section className="fwms-container pb-16" aria-labelledby="env-impact-heading">
        <div className="rounded-3xl bg-[#123D34] p-8 text-white sm:p-12">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#DEF68D]">
                Why food rescue matters
              </p>
              <h2 id="env-impact-heading" className="text-3xl font-extrabold sm:text-4xl">
                Environmental &amp; social impact in every kilogram saved
              </h2>
              <p className="text-sm leading-relaxed text-[#DDEAE4] sm:text-base">
                When edible food is discarded in landfills, it wastes the water, energy, and labor
                used to grow and cook it while generating methane emissions. Coordinating rapid
                volunteer pickups turns potential waste into dignified nutrition for local families.
              </p>
              <div className="pt-2">
                <Link
                  to="/impact"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#DEF68D] px-5 py-2.5 text-sm font-bold text-[#123D34] hover:bg-[#edffb3]"
                >
                  <span>View live impact report</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
                <Clock className="h-6 w-6 text-[#DEF68D]" aria-hidden="true" />
                <h3 className="mt-3 font-bold">Time-Critical Dispatch</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#D7E6DF]">
                  Database expiry checks keep perishable donations prioritized before spoilage.
                </p>
              </div>
              <div className="rounded-2xl border border-white/15 bg-white/5 p-5">
                <Leaf className="h-6 w-6 text-[#DEF68D]" aria-hidden="true" />
                <h3 className="mt-3 font-bold">Lower Landfill Burden</h3>
                <p className="mt-1 text-xs leading-relaxed text-[#D7E6DF]">
                  Every completed distribution diverts organic food waste away from disposal sites.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Preview */}
      <section className="fwms-container pb-6" aria-labelledby="faq-preview-heading">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#12674E]">
              Common questions
            </p>
            <h2 id="faq-preview-heading" className="text-3xl font-extrabold text-[#123D34]">
              Frequently asked questions
            </h2>
          </div>
          <Link
            to="/faq"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-[#12674E] hover:text-[#123D34]"
          >
            <span>All FAQs</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-3">
          {FAQ_ITEMS.slice(0, 4).map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.question} className="fwms-card overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="flex min-h-[56px] w-full items-center justify-between gap-4 px-6 py-4 text-left font-bold text-[#123D34]"
                >
                  <span>{item.question}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[#12674E] transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#DCE5DB] px-6 py-4 text-sm leading-relaxed text-[#4C635A]">
                    {item.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
