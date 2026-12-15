import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HeartHandshake, Leaf, ShieldCheck, Users } from 'lucide-react';
import PageHeader from '../Components/PageHeader';
import heroImg from '../assets/hero-food-sharing.jpg';

export default function About() {
  const pillars = [
    {
      icon: Leaf,
      title: 'Zero Edible Food Wasted',
      body: 'Surplus food from homes, events, and restaurants is routed quickly instead of ending up in municipal waste streams.',
    },
    {
      icon: Users,
      title: 'Community-Driven Logistics',
      body: 'Trained local volunteers bridge pickup points and NGO distribution centers with reliable time-bound handoffs.',
    },
    {
      icon: ShieldCheck,
      title: 'Safety & Accountability',
      body: 'Database-level validation blocks expired donations and tracks every batch through Pending, Picked, and Distributed states.',
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="About NourishBridge"
        title="Turning Surplus Into Shared Nourishment"
        description="A practical, transparent Food Waste Management System built to coordinate donors, volunteers, and community NGOs."
      />

      <section className="fwms-container grid items-center gap-10 py-14 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-6">
          <h2 className="text-3xl font-extrabold text-[#123D34]">
            Why we separate public action from private operations
          </h2>
          <p className="text-base leading-relaxed text-[#4C635A]">
            Good food rescue should be effortless for generous donors and volunteers while keeping
            personal phone numbers, pickup addresses, and internal operations strictly protected.
          </p>
          <p className="text-base leading-relaxed text-[#4C635A]">
            Our public portal makes it easy for anyone to donate safe surplus food or join the
            volunteer network without needing an account, while our isolated operations portal lets
            authorized administrators coordinate dispatches and verify real distribution outcomes.
          </p>
          <ul className="space-y-2.5 pt-2 text-sm font-medium text-[#172B24]">
            {[
              'Real-time MySQL-backed status tracking from submission to delivery',
              'Strict donor & volunteer contact privacy across all public pages',
              'Direct verification of actual people served by partner NGOs',
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#16A34A]" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-3 pt-3">
            <Link
              to="/donate"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#12674E] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#123D34]"
            >
              <HeartHandshake className="h-4 w-4" aria-hidden="true" />
              <span>Donate Food</span>
            </Link>
            <Link
              to="/how-it-works"
              className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[#DCE5DB] bg-white px-5 py-2.5 text-sm font-bold text-[#123D34] hover:bg-[#F6F7F0]"
            >
              <span>See How It Works</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="fwms-card overflow-hidden">
            <img
              src={heroImg}
              alt="Volunteers organizing fresh produce crates and meal containers"
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        </div>
      </section>

      <section className="fwms-container pb-10">
        <div className="grid gap-6 md:grid-cols-3">
          {pillars.map((p) => {
            const Icon = p.icon;
            return (
              <article key={p.title} className="fwms-card p-7">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EDF5EC] text-[#12674E]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-bold text-[#123D34]">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4C635A]">{p.body}</p>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
