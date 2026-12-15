import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  HeartHandshake,
  PackageCheck,
  Scale,
  Truck,
  Users,
} from 'lucide-react';
import PageHeader from '../Components/PageHeader';
import { fetchPublicStats } from '../services/api';

export default function Impact() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    fetchPublicStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch(() => {
        if (active) setError('Unable to load live impact metrics from the backend right now.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const totalDonations = stats?.total_donations || 0;
  const distributedPercent =
    totalDonations > 0 ? Math.round((stats.distributed_donations / totalDonations) * 100) : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Live Impact Metrics"
        title="Our Impact"
        description="Every number on this page is calculated directly from live MySQL records—no estimates or fabricated figures."
      />

      <section className="fwms-container space-y-10 py-12">
        {error && (
          <div role="alert" className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
            <AlertCircle className="h-5 w-5 shrink-0 text-[#EF4444]" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              label: 'Total Food Donated',
              value: stats ? `${stats.total_food_kg.toLocaleString()} kg` : '—',
              icon: Scale,
              sub: 'Cumulative kilograms logged',
            },
            {
              label: 'Total Food Distributed',
              value: stats ? `${stats.distributed_food_kg.toLocaleString()} kg` : '—',
              icon: PackageCheck,
              sub: 'Delivered to partner NGOs',
            },
            {
              label: 'People Served',
              value: stats ? stats.people_served.toLocaleString() : '—',
              icon: Users,
              sub: 'Verified recipient headcount',
            },
            {
              label: 'Total Donations Logged',
              value: stats ? stats.total_donations.toLocaleString() : '—',
              icon: HeartHandshake,
              sub: `${distributedPercent}% completed distribution`,
            },
            {
              label: 'Partner NGOs',
              value: stats ? stats.active_ngos.toLocaleString() : '—',
              icon: Building2,
              sub: 'Organizations in distribution network',
            },
            {
              label: 'Active Volunteers',
              value: stats ? stats.active_volunteers.toLocaleString() : '—',
              icon: Truck,
              sub: 'Registered pickup helpers',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="fwms-card p-6">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#4C635A]">{item.label}</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EDF5EC] text-[#12674E]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-extrabold text-[#123D34]">
                  {loading ? <span className="inline-block h-8 w-24 animate-pulse rounded bg-[#E7EEE6]" /> : item.value}
                </p>
                <p className="mt-1 text-xs text-[#4C635A]">{item.sub}</p>
              </div>
            );
          })}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="fwms-card p-7">
            <h2 className="text-xl font-bold text-[#123D34]">Donation Lifecycle Status</h2>
            <p className="mt-1 text-sm text-[#4C635A]">Current breakdown across active and completed donations.</p>
            <div className="mt-6 space-y-4">
              {[
                {
                  label: 'Pending Pickup',
                  count: stats?.pending_donations ?? 0,
                  icon: Clock,
                  barColor: 'bg-[#F59E0B]',
                },
                {
                  label: 'Picked Up by Volunteer',
                  count: stats?.picked_donations ?? 0,
                  icon: Truck,
                  barColor: 'bg-[#12674E]',
                },
                {
                  label: 'Distributed to Community',
                  count: stats?.distributed_donations ?? 0,
                  icon: CheckCircle2,
                  barColor: 'bg-[#16A34A]',
                },
              ].map((row) => {
                const pct = totalDonations > 0 ? Math.round((row.count / totalDonations) * 100) : 0;
                const Icon = row.icon;
                return (
                  <div key={row.label} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-semibold text-[#172B24]">
                        <Icon className="h-4 w-4 text-[#12674E]" aria-hidden="true" />
                        <span>{row.label}</span>
                      </span>
                      <span className="font-bold text-[#123D34]">
                        {row.count} ({pct}%)
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#EDF3EC]">
                      <div className={`h-full rounded-full ${row.barColor}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="fwms-card p-7">
            <h2 className="text-xl font-bold text-[#123D34]">Top Food Categories Rescued</h2>
            <p className="mt-1 text-sm text-[#4C635A]">Aggregated quantities by food type from recorded donations.</p>
            {loading ? (
              <p className="mt-6 text-sm text-[#4C635A]">Loading categories...</p>
            ) : !stats?.food_categories?.length ? (
              <p className="mt-6 text-sm text-[#4C635A]">No donation categories recorded yet.</p>
            ) : (
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {stats.food_categories.map((cat) => (
                  <div key={cat.food_type} className="rounded-xl border border-[#DCE5DB] bg-[#F6F7F0] p-4">
                    <p className="text-sm font-bold text-[#123D34]">{cat.food_type}</p>
                    <p className="mt-1 text-xl font-extrabold text-[#12674E]">
                      {cat.total_kg.toLocaleString()} kg
                    </p>
                    <p className="text-xs text-[#4C635A]">
                      {cat.donation_count} donation{cat.donation_count === 1 ? '' : 's'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#DCE5DB] bg-white p-6">
          <div>
            <h3 className="text-lg font-bold text-[#123D34]">Help grow these numbers</h3>
            <p className="text-sm text-[#4C635A]">Every surplus meal donated or delivered directly improves community food security.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/donate"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#12674E] px-5 py-2 text-sm font-bold text-white hover:bg-[#123D34]"
            >
              Donate Food
            </Link>
            <Link
              to="/volunteer"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#DCE5DB] bg-[#F6F7F0] px-5 py-2 text-sm font-bold text-[#123D34]"
            >
              Become a Volunteer
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
