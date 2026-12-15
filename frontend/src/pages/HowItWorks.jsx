import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  HeartHandshake,
  ShieldAlert,
  Truck,
  Utensils,
} from 'lucide-react';
import PageHeader from '../Components/PageHeader';
import pickupImg from '../assets/volunteer-pickup.jpg';
import distributionImg from '../assets/ngo-distribution.jpg';

export default function HowItWorks() {
  const stages = [
    {
      step: 'Stage 01',
      status: 'Pending',
      icon: Utensils,
      title: 'Donor Submits Surplus Food',
      summary:
        'A donor fills out the Donate Food form with contact info, pickup address, food type, weight in kg, and expiry timestamp.',
      checks: [
        'Positive quantity check (> 0 kg)',
        'Future expiry check enforced by server & MySQL trigger',
        'Existing donor phone numbers matched safely inside a DB transaction',
      ],
    },
    {
      step: 'Stage 02',
      status: 'Picked',
      icon: Truck,
      title: 'Volunteer Assigned & Dispatched',
      summary:
        'Our coordinator reviews Pending donations, assigns a registered volunteer, and logs the pickup assignment.',
      checks: [
        'MySQL trigger trg_after_pickup automatically sets status to Picked',
        'Pickup timestamp and volunteer assignment recorded for traceability',
        'High-priority expiring batches are handled first',
      ],
    },
    {
      step: 'Stage 03',
      status: 'Distributed',
      icon: ClipboardCheck,
      title: 'Partner NGO Distributes Meals',
      summary:
        'The receiving NGO serves meals to community members and records the actual headcount served.',
      checks: [
        'MySQL trigger trg_after_distribution sets status to Distributed',
        'Status downgrade guard prevents reversing completed distributions',
        'Actual people-served figures update live public impact totals',
      ],
    },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="End-to-End Lifecycle"
        title="How It Works"
        description="Every donation moves cleanly through three verified stages—Pending, Picked, and Distributed—enforced by application and database safeguards."
      />

      <section className="fwms-container space-y-8 py-14">
        <div className="grid gap-6 lg:grid-cols-3">
          {stages.map((s) => {
            const Icon = s.icon;
            return (
              <article key={s.step} className="fwms-card flex flex-col justify-between p-7">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#123D34] text-[#DEF68D]">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-[#EDF5EC] px-3 py-1 text-xs font-bold text-[#12674E]">
                      {s.step} · {s.status}
                    </span>
                  </div>
                  <h2 className="mt-5 text-xl font-bold text-[#123D34]">{s.title}</h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4C635A]">{s.summary}</p>
                  <ul className="mt-5 space-y-2 border-t border-[#DCE5DB] pt-4 text-xs text-[#172B24]">
                    {s.checks.map((c) => (
                      <li key={c} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16A34A]" aria-hidden="true" />
                        <span>{c}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="fwms-card overflow-hidden">
            <img
              src={pickupImg}
              alt="Volunteer loading surplus food crates into transport van"
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-6">
              <h3 className="text-lg font-bold text-[#123D34]">Rapid Volunteer Collection</h3>
              <p className="mt-1.5 text-sm text-[#4C635A]">
                Volunteers follow food-handling precautions and pick up sealed containers directly
                from donor addresses.
              </p>
            </div>
          </div>

          <div className="fwms-card overflow-hidden">
            <img
              src={distributionImg}
              alt="Partner NGO serving nutritious meals to community guests"
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-6">
              <h3 className="text-lg font-bold text-[#123D34]">Dignified Community Distribution</h3>
              <p className="mt-1.5 text-sm text-[#4C635A]">
                Partner NGOs serve meals locally and report exact recipient counts rather than
                estimates.
              </p>
            </div>
          </div>
        </div>

        <div className="fwms-card flex flex-col items-start justify-between gap-6 bg-[#123D34] p-8 text-white sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <ShieldAlert className="mt-1 h-7 w-7 shrink-0 text-[#DEF68D]" aria-hidden="true" />
            <div>
              <h3 className="text-xl font-bold">Ready to contribute surplus food?</h3>
              <p className="mt-1 text-sm text-[#DCEAE3]">
                Submit your donation details now and our team will coordinate volunteer pickup.
              </p>
            </div>
          </div>
          <Link
            to="/donate"
            className="inline-flex min-h-[48px] shrink-0 items-center gap-2 rounded-full bg-[#DEF68D] px-6 py-2.5 text-sm font-bold text-[#123D34] hover:bg-[#edffb3]"
          >
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            <span>Donate Food</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </div>
  );
}
